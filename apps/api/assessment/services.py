"""Assessment services: find assessment versions and build engine snapshots.

The snapshot holds only what the assessment version pinned (D-48, D-49), so
later changes to shared knowledge never change a published assessment.
"""

from __future__ import annotations

import re

from clinical_knowledge.models import ConditionVersion, ObservationType
from core.i18n import DEFAULT, Localizer, text
from core.versioning import VersionStatus

from . import engine
from .models import AssessmentStep, AssessmentVersion, SafetyRule

VERSION_PATTERN = re.compile(r"^(\d+)\.(\d+)\.(\d+)$")

# Relations through which an assessment version pins knowledge versions (D-49).
PINNED_RELATIONS = (
    "conditions",
    "tests",
    "rules",
    "location_links",
    "alternative_links",
    "exercises",
    "contraindications",
)


class AssessmentNotFound(Exception):
    pass


class VersionDisabled(Exception):
    pass


class ContentError(Exception):
    """Pinned content is incomplete or invalid. A content problem, not a user error."""


class NotSaveable(Exception):
    """The responses do not end in a completed result, for example a safety stop (D-83)."""


def current_version(region_key: str) -> AssessmentVersion:
    """The highest published version that uses no knowledge disabled for safety."""
    published = AssessmentVersion.objects.filter(
        item__region__key=region_key, status=VersionStatus.PUBLISHED
    ).order_by("-major", "-minor", "-patch")
    for version in published:
        if not disabled_knowledge(version):
            return version
    raise AssessmentNotFound


def assessable_regions(language: str = DEFAULT) -> list[dict[str, str]]:
    """Regions that have a current assessment, in name order (body map, D-63).

    Each name falls back to English on its own (D-98).
    """
    found = {
        version.item.region
        for version in AssessmentVersion.objects.filter(
            status=VersionStatus.PUBLISHED
        ).select_related("item__region")
    }
    regions = []
    for region in found:
        try:
            current_version(region.key)
        except AssessmentNotFound:
            continue
        regions.append({"key": region.key, "name": text(region, "name", language)})
    return sorted(regions, key=lambda r: r["name"])


def pinned_version(region_key: str, version: str) -> AssessmentVersion:
    """The version the user started with. Archived versions continue (D-70)."""
    match = VERSION_PATTERN.match(version)
    if match is None:
        raise AssessmentNotFound
    major, minor, patch = (int(part) for part in match.groups())
    found = AssessmentVersion.objects.filter(
        item__region__key=region_key, major=major, minor=minor, patch=patch
    ).first()
    if found is None or found.status == VersionStatus.DRAFT:
        raise AssessmentNotFound
    if found.status == VersionStatus.DISABLED or disabled_knowledge(found):
        raise VersionDisabled
    return found


def disabled_knowledge(version: AssessmentVersion) -> list[str]:
    """Pinned knowledge versions disabled for safety. Any of them blocks the version (D-49)."""
    return [
        f"{relation}: {pinned.item.key} {pinned.version}"
        for relation in PINNED_RELATIONS
        for pinned in getattr(version, relation)
        .filter(status=VersionStatus.DISABLED)
        .select_related("item")
    ]


def pain_location_options(
    version: AssessmentVersion, localizer: Localizer | None = None
) -> list[dict[str, str]]:
    loc = localizer or Localizer(DEFAULT)
    return [
        {"key": p.key, "label": loc.text(p, "label")} for p in version.pain_locations.order_by("id")
    ]


def build_snapshot(version: AssessmentVersion, language: str = DEFAULT) -> engine.Snapshot:
    """The engine's input in one language (D-98).

    The whole assessment is in the requested language only when every text it
    uses is translated; otherwise it is built again in English.
    """
    localizer = Localizer(language)
    snapshot = _build_snapshot(version, localizer)
    if localizer.language != DEFAULT and not localizer.complete:
        return _build_snapshot(version, Localizer(DEFAULT))
    return snapshot


def _build_snapshot(version: AssessmentVersion, loc: Localizer) -> engine.Snapshot:
    region_id = version.item.region_id

    tests = {
        v.item.key: engine.Test(
            key=v.item.key,
            title=loc.text(v, "title"),
            instructions=loc.text(v, "instructions"),
            video_url=v.video.url if v.video and v.video.kind == "video" else None,
            hard_to_do_alone=v.hard_to_do_alone,
            image_url=v.video.url if v.video and v.video.kind == "image" else None,
        )
        for v in version.tests.select_related("item", "video")
    }
    conditions = {
        v.item.key: engine.Condition(
            key=v.item.key,
            display_name=loc.text(v, "display_name"),
            description=loc.text(v, "description"),
            min_tests=_min_tests(v),
        )
        for v in version.conditions.select_related("item")
    }
    questions = {
        q.key: engine.Question(
            key=q.key, text=loc.text(q, "text"), options=_options(q.options, q.key, loc)
        )
        for q in version.questions.all()
    }

    steps = []
    for step in version.steps.select_related("question", "test"):
        if step.question_id:
            if step.question.assessment_version_id != version.id:
                raise ContentError(f"step {step.order}: question belongs to another version")
            steps.append(engine.Step(step.question.key, "question", step.stage))
        else:
            if step.test.key not in tests:
                raise ContentError(f"step {step.order}: test version is not pinned")
            steps.append(engine.Step(step.test.key, "test", step.stage))
    if len({step.key for step in steps}) != len(steps):
        raise ContentError("each question or test may appear only once")
    for step in steps:
        if step.stage == AssessmentStep.Stage.SAFETY and step.kind != "question":
            raise ContentError("the safety stage holds questions only")

    rules = tuple(
        engine.Rule(
            test=r.test.key,
            observation=r.observation.key,
            condition=r.condition.key,
            direction=r.direction,
            pain_location=r.context_pain_location.key if r.context_pain_location else None,
        )
        for r in version.rules.select_related(
            "test", "observation", "condition", "context_pain_location"
        )
        if r.context_region_id == region_id
    )

    location_links: dict[str, list[str]] = {}
    for link in version.location_links.select_related("pain_location", "condition"):
        location_links.setdefault(link.pain_location.key, []).append(link.condition.key)

    alternative_links: dict[str, list[str]] = {}
    for link in version.alternative_links.select_related("pain_location"):
        alternative_links.setdefault(link.pain_location.key, []).append(loc.text(link, "note"))

    # Ordered by the exercise's sequence, then its key (T-58).
    exercises: dict[str, list[engine.Exercise]] = {}
    for exercise in (
        version.exercises.select_related("item", "video")
        .prefetch_related("conditions")
        .order_by("sequence", "item__key")
    ):
        shown = engine.Exercise(
            key=exercise.item.key,
            title=loc.text(exercise, "title"),
            instructions=loc.text(exercise, "instructions"),
            media_url=exercise.video.url if exercise.video else None,
            media_kind=exercise.video.kind if exercise.video else None,
            sets=exercise.sets,
            repetitions=loc.text(exercise, "repetitions"),
            frequency=loc.text(exercise, "frequency"),
            hold_seconds=exercise.hold_seconds,
        )
        for condition in exercise.conditions.all():
            exercises.setdefault(condition.key, []).append(shown)

    for key in {r.condition for r in rules} | {
        c for linked in location_links.values() for c in linked
    }:
        if key not in conditions:
            raise ContentError(f"condition {key}: version is not pinned")

    result_texts = {
        t.outcome: (loc.text(t, "title"), loc.text(t, "text")) for t in version.result_texts.all()
    }
    missing = {o.value for o in version.result_texts.model.Outcome} - result_texts.keys()
    if missing:
        raise ContentError(f"missing result texts: {sorted(missing)}")

    return engine.Snapshot(
        version=version.version,
        pain_locations=tuple(
            engine.Option(o["key"], o["label"]) for o in pain_location_options(version, loc)
        ),
        questions=questions,
        tests=tests,
        test_options=tuple(
            engine.Option(o.key, loc.text(o, "label"))
            for o in ObservationType.objects.order_by("id")
        ),
        steps=tuple(steps),
        rules=rules,
        conditions=conditions,
        location_links={k: tuple(v) for k, v in location_links.items()},
        alternative_links={k: tuple(v) for k, v in alternative_links.items()},
        exercises={key: tuple(items) for key, items in exercises.items()},
        safety_rules=tuple(
            _safety_rule(rule, version, questions)
            for rule in version.safety_rules.select_related("question")
        ),
        result_texts=result_texts,
        max_tests=version.max_tests,
        language=loc.language,
    )


def _options(raw, question_key: str, loc: Localizer) -> tuple[engine.Option, ...]:
    if not isinstance(raw, list) or not raw:
        raise ContentError(f"question {question_key}: options must be a non-empty list")
    options = []
    for item in raw:
        if not (
            isinstance(item, dict)
            and isinstance(item.get("key"), str)
            and isinstance(item.get("label"), str)
        ):
            raise ContentError(f"question {question_key}: each option needs a key and a label")
        options.append(engine.Option(item["key"], loc.option(item, f"question {question_key}")))
    return tuple(options)


def _min_tests(version: ConditionVersion) -> int:
    if version.criteria_type != ConditionVersion.CriteriaType.MIN_SUPPORTING_TESTS:
        raise ContentError(f"condition {version.item.key}: unknown criteria type")
    value = (version.criteria_params or {}).get("min_tests", engine.MIN_SUPPORTING_TESTS)
    if not isinstance(value, int) or value < 1:
        raise ContentError(f"condition {version.item.key}: min_tests must be a positive integer")
    return value


def _safety_rule(
    rule: SafetyRule, version: AssessmentVersion, questions: dict[str, engine.Question]
) -> engine.SafetyRule:
    question = questions.get(rule.question.key)
    answer = (rule.params or {}).get("answer")
    if (
        rule.rule_type != SafetyRule.RuleType.ANSWER_EQUALS
        or rule.question.assessment_version_id != version.id
        or question is None
    ):
        raise ContentError(f"safety rule {rule.pk}: invalid rule")
    if answer not in {option.key for option in question.options}:
        raise ContentError(f"safety rule {rule.pk}: answer is not an option of the question")
    return engine.SafetyRule(question=question.key, answer=answer)


def completed_result(
    region_key: str, version: str, pain_location: str, responses: list[engine.Response]
) -> tuple[AssessmentVersion, str, list[str]]:
    """Recompute a finished assessment so a saved result never trusts the browser (D-83).

    Returns the version, the outcome kind, and the supported condition keys.
    The responses themselves are not kept.
    """
    found = pinned_version(region_key, version)
    snapshot = build_snapshot(found)
    step = engine.next_step(snapshot, pain_location, responses)
    if step["type"] != "result":
        raise NotSaveable
    return found, step["outcome"], engine.supported_conditions(snapshot, pain_location, responses)


def show_saved_result(
    version: AssessmentVersion,
    pain_location: str,
    condition_keys: set[str],
    language: str = DEFAULT,
) -> dict:
    """The result again, from the version it was made with (D-52)."""
    try:
        return engine.saved_result(build_snapshot(version, language), pain_location, condition_keys)
    except ValueError as error:
        raise ContentError(f"saved result does not match version {version.version}") from error


def is_disabled(version: AssessmentVersion) -> bool:
    return version.status == VersionStatus.DISABLED or bool(disabled_knowledge(version))
