"""Load a region's content from JSON files into the database (D-91).

Files live in `content_files/`: `sources.json`, `observations.json`, and one
`regions/<key>.json` per region. Loading is all or nothing and safe to repeat:

- An item version that already exists with the same content is reused.
- An item version that exists with different content is refused: published
  content never changes (D-49). Raise the version number in the file instead.
- New knowledge, page, and assessment versions are published; the assessment
  goes through the normal publication checks (`publication.publish`).

Sources are metadata only (D-84) and are updated in place.

Korean text sits beside the English with the suffix `Ko` (`title`, `titleKo`)
and is optional (D-98). In versioned items it is part of the version. On
unversioned labels (regions, pain locations, observations, media) it may be
added or corrected in place, because it changes no behavior.
"""

from __future__ import annotations

import datetime
import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from django.conf import settings
from django.db import transaction

from anatomy.models import BodyRegion, PainLocation
from clinical_knowledge.models import (
    AlternativeSourceLink,
    AlternativeSourceLinkVersion,
    Condition,
    ConditionVersion,
    EvidenceSource,
    Exercise,
    ExerciseVersion,
    InterpretationRule,
    InterpretationRuleVersion,
    MovementTest,
    MovementTestVersion,
    ObservationType,
    PainLocationLink,
    PainLocationLinkVersion,
)
from content.models import EducationPage, EducationPageVersion, MediaAsset, validate_sections
from core.versioning import VersionStatus

from . import publication
from .models import (
    AssessmentDefinition,
    AssessmentQuestion,
    AssessmentStep,
    AssessmentVersion,
    ResultText,
    SafetyRule,
)
from .services import VERSION_PATTERN

CONTENT_DIR = settings.BASE_DIR / "content_files"


class ContentFileError(Exception):
    """The files cannot be loaded. Nothing was changed."""

    def __init__(self, problems: list[str]):
        super().__init__("; ".join(problems))
        self.problems = problems


@dataclass
class Report:
    created: list[str] = field(default_factory=list)
    reused: int = 0
    updated: list[str] = field(default_factory=list)


def _read(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as error:
        raise ContentFileError([f"{path.name}: file not found"]) from error
    except json.JSONDecodeError as error:
        raise ContentFileError([f"{path.name}: not valid JSON ({error})"]) from error


def _version(text: str, where: str) -> dict[str, int]:
    match = VERSION_PATTERN.match(text or "")
    if match is None:
        raise ContentFileError([f"{where}: version must look like 1.2.3"])
    major, minor, patch = (int(part) for part in match.groups())
    return {"major": major, "minor": minor, "patch": patch}


# --- Validation ------------------------------------------------------------------

REQUIRED = {
    "region": dict,
    "otherRegions": list,
    "assessmentVersion": str,
    "knowledgeVersion": str,
    "maxTests": int,
    "painLocations": list,
    "media": list,
    "safetyQuestions": list,
    "conditions": list,
    "tests": list,
    "rules": list,
    "locationLinks": list,
    "alternativeLinks": list,
    "exercises": list,
    "resultTexts": dict,
    "pages": list,
}


def validate(data: Any, region_key: str, observations: set[str]) -> list[str]:
    """Structure and references. The publication checks cover the rest."""
    if not isinstance(data, dict):
        return ["the file must hold one JSON object"]
    problems = [
        f"{name}: missing or not a {kind.__name__}"
        for name, kind in REQUIRED.items()
        if not isinstance(data.get(name), kind)
    ]
    if problems:
        return problems
    if data["region"].get("key") != region_key:
        problems.append(f"region.key must be {region_key!r}, like the file name")

    def keys(section: str) -> set[str]:
        found = [item.get("key") for item in data[section] if isinstance(item, dict)]
        if len(found) != len(data[section]) or not all(isinstance(k, str) for k in found):
            problems.append(f"{section}: every item needs a key")
        if len(set(found)) != len(found):
            problems.append(f"{section}: keys must be unique")
        return {k for k in found if isinstance(k, str)}

    locations = keys("painLocations")
    media = keys("media")
    conditions = keys("conditions")
    tests = keys("tests")
    regions = {region_key} | keys("otherRegions")
    for section in ("safetyQuestions", "rules", "locationLinks", "alternativeLinks"):
        keys(section)
    keys("exercises")
    keys("pages")

    def check(where: str, value: Any, allowed: set[str], optional: bool = False) -> None:
        if optional and value is None:
            return
        if value not in allowed:
            problems.append(f"{where}: unknown {value!r}")

    for item in data["tests"] + data["exercises"]:
        check(f"{item.get('key')}: media", item.get("media"), media, optional=True)
    for rule in data["rules"]:
        where = f"rule {rule.get('key')}"
        check(f"{where}: test", rule.get("test"), tests)
        check(f"{where}: observation", rule.get("observation"), observations)
        check(f"{where}: condition", rule.get("condition"), conditions)
        check(f"{where}: painLocation", rule.get("painLocation"), locations, optional=True)
    for link in data["locationLinks"]:
        check(f"link {link.get('key')}: location", link.get("location"), locations)
        check(f"link {link.get('key')}: condition", link.get("condition"), conditions)
    for link in data["alternativeLinks"]:
        check(f"link {link.get('key')}: location", link.get("location"), locations)
        check(f"link {link.get('key')}: targetRegion", link.get("targetRegion"), regions)
    for exercise in data["exercises"]:
        named = exercise.get("conditions")
        if not isinstance(named, list) or not named:
            problems.append(f"exercise {exercise.get('key')}: needs at least one condition")
        for key in named or []:
            check(f"exercise {exercise.get('key')}: condition", key, conditions)
    for page in data["pages"]:
        check(f"page {page.get('key')}: condition", page.get("condition"), conditions, True)
        for name in ("sections", "sectionsKo"):
            if name == "sectionsKo" and not page.get(name):
                continue
            try:
                validate_sections(page.get(name))
            except Exception as error:  # Django ValidationError
                detail = getattr(error, "messages", error)
                problems.append(f"page {page.get('key')} {name}: {detail}")
    for question in data["safetyQuestions"]:
        options = {o.get("key") for o in question.get("options", []) if isinstance(o, dict)}
        for option in question.get("options", []):
            if isinstance(option, dict) and not isinstance(option.get("labelKo", ""), str):
                problems.append(f"safety question {question.get('key')}: labelKo must be text")
        if question.get("stopOn") not in options:
            problems.append(f"safety question {question.get('key')}: stopOn must be an option")
    missing = {o.value for o in ResultText.Outcome} - set(data["resultTexts"])
    if missing:
        problems.append(f"resultTexts: missing {sorted(missing)}")
    return problems


# --- Loading ---------------------------------------------------------------------


class _Loader:
    def __init__(self, report: Report):
        self.report = report
        self.problems: list[str] = []

    def same_or_create(self, model, lookup: dict, fields: dict, label: str, korean=None):
        """Unversioned rows (regions, locations, media, observations): never changed.

        Only their Korean text (`korean`) may be added or corrected in place (D-98).
        """
        korean = korean or {}
        found = model.objects.filter(**lookup).first()
        if found is None:
            self.report.created.append(label)
            return model.objects.create(**lookup, **fields, **korean)
        differs = [name for name, value in fields.items() if getattr(found, name) != value]
        if differs:
            self.problems.append(f"{label}: exists with different {', '.join(differs)}")
            return found
        translated = {
            name: value for name, value in korean.items() if getattr(found, name) != value
        }
        if translated:
            for name, value in translated.items():
                setattr(found, name, value)
            found.save(update_fields=list(translated))
            self.report.updated.append(f"{label} (Korean)")
        else:
            self.report.reused += 1
        return found

    def versioned(self, identity_model, version_model, key, number, region, fields, m2m=None):
        """A knowledge or page version: reused when identical, refused when different."""
        identity, created = identity_model.objects.get_or_create(key=key)
        if hasattr(identity, "regions"):
            identity.regions.add(region)
        label = f"{identity_model.__name__} {key} {'.'.join(map(str, number.values()))}"
        found = version_model.objects.filter(item=identity, **number).first()
        if found is None:
            version = version_model.objects.create(
                item=identity, status=VersionStatus.PUBLISHED, **number, **fields
            )
            for name, values in (m2m or {}).items():
                getattr(version, name).set(values)
            self.report.created.append(label)
            return identity, version
        differs = [name for name, value in fields.items() if getattr(found, name) != value]
        differs += [
            name
            for name, values in (m2m or {}).items()
            if set(getattr(found, name).all()) != set(values)
        ]
        if differs:
            self.problems.append(
                f"{label}: exists with different {', '.join(differs)}. Raise its version."
            )
        else:
            self.report.reused += 1
        return identity, found


def load_sources(report: Report) -> None:
    for item in _read(CONTENT_DIR / "sources.json"):
        fields = {
            "citation": item["citation"],
            "source_type": item["sourceType"],
            "year": item["year"],
            "edition": item.get("edition", ""),
            "doi": item.get("doi", ""),
            "pmid": item.get("pmid", ""),
            "pmcid": item.get("pmcid", ""),
            "isbn": item.get("isbn", ""),
            "url": item.get("url", ""),
            "reuse": item["reuse"],
            "license_note": item.get("licenseNote", ""),
            "accessed_on": datetime.date.fromisoformat(item["accessedOn"]),
        }
        source, created = EvidenceSource.objects.get_or_create(key=item["key"], defaults=fields)
        if created:
            report.created.append(f"EvidenceSource {source.key}")
        elif any(getattr(source, name) != value for name, value in fields.items()):
            for name, value in fields.items():
                setattr(source, name, value)
            source.save()
            report.updated.append(f"EvidenceSource {source.key}")
        else:
            report.reused += 1


def _ko(item: dict, name: str) -> str:
    """Optional Korean text beside an English field (D-98)."""
    return item.get(f"{name}Ko", "")


def _options(options: list[dict]) -> list[dict]:
    """File options use `labelKo`; stored options use `label_ko` (D-98)."""
    stored = []
    for option in options:
        converted = {k: v for k, v in option.items() if k != "labelKo"}
        if option.get("labelKo"):
            converted["label_ko"] = option["labelKo"]
        stored.append(converted)
    return stored


def load_region(region_key: str) -> Report:
    """Load one region file. Raises ContentFileError and changes nothing on any problem."""
    observations_data = _read(CONTENT_DIR / "observations.json")
    data = _read(CONTENT_DIR / "regions" / f"{region_key}.json")
    problems = validate(data, region_key, {o["key"] for o in observations_data})
    if problems:
        raise ContentFileError(problems)
    knowledge = _version(data["knowledgeVersion"], "knowledgeVersion")
    assessment_number = _version(data["assessmentVersion"], "assessmentVersion")

    report = Report()
    with transaction.atomic():
        load = _Loader(report)
        load_sources(report)
        observations = {
            o["key"]: load.same_or_create(
                ObservationType,
                {"key": o["key"]},
                {"label": o["label"]},
                f"observation {o['key']}",
                {"label_ko": _ko(o, "label")},
            )
            for o in observations_data
        }
        region = load.same_or_create(
            BodyRegion,
            {"key": region_key},
            {"name": data["region"]["name"]},
            "region",
            {"name_ko": _ko(data["region"], "name")},
        )
        regions = {region_key: region} | {
            r["key"]: load.same_or_create(
                BodyRegion,
                {"key": r["key"]},
                {"name": r["name"]},
                f"region {r['key']}",
                {"name_ko": _ko(r, "name")},
            )
            for r in data["otherRegions"]
        }
        locations = {
            p["key"]: load.same_or_create(
                PainLocation,
                {"key": p["key"]},
                {"label": p["label"], "region": region},
                f"pain location {p['key']}",
                {"label_ko": _ko(p, "label")},
            )
            for p in data["painLocations"]
        }
        media = {
            m["key"]: load.same_or_create(
                MediaAsset,
                {"key": m["key"]},
                {"kind": m["kind"], "url": m["url"], "alt_text": m.get("altText", "")},
                f"media {m['key']}",
                {"alt_text_ko": _ko(m, "altText")},
            )
            for m in data["media"]
        }

        def number(item):
            return _version(item["version"], item["key"]) if "version" in item else knowledge

        conditions, condition_versions = {}, []
        for c in data["conditions"]:
            conditions[c["key"]], version = load.versioned(
                Condition,
                ConditionVersion,
                c["key"],
                number(c),
                region,
                {
                    "display_name": c["displayName"],
                    "clinical_name": c["clinicalName"],
                    "description": c["description"],
                    "display_name_ko": _ko(c, "displayName"),
                    "description_ko": _ko(c, "description"),
                    "criteria_params": {"min_tests": c["minTests"]},
                },
            )
            condition_versions.append(version)

        tests, test_versions = {}, []
        for t in data["tests"]:
            tests[t["key"]], version = load.versioned(
                MovementTest,
                MovementTestVersion,
                t["key"],
                number(t),
                region,
                {
                    "title": t["title"],
                    "instructions": t["instructions"],
                    "title_ko": _ko(t, "title"),
                    "instructions_ko": _ko(t, "instructions"),
                    "video": media.get(t.get("media")),
                    "hard_to_do_alone": t.get("hardToDoAlone", False),
                },
            )
            test_versions.append(version)

        rule_versions = [
            load.versioned(
                InterpretationRule,
                InterpretationRuleVersion,
                r["key"],
                number(r),
                region,
                {
                    "test": tests[r["test"]],
                    "observation": observations[r["observation"]],
                    "condition": conditions[r["condition"]],
                    "direction": r["direction"],
                    "context_region": region,
                    "context_pain_location": locations.get(r.get("painLocation")),
                },
            )[1]
            for r in data["rules"]
        ]
        link_versions = [
            load.versioned(
                PainLocationLink,
                PainLocationLinkVersion,
                link["key"],
                number(link),
                region,
                {
                    "pain_location": locations[link["location"]],
                    "condition": conditions[link["condition"]],
                },
            )[1]
            for link in data["locationLinks"]
        ]
        alternative_versions = [
            load.versioned(
                AlternativeSourceLink,
                AlternativeSourceLinkVersion,
                link["key"],
                number(link),
                region,
                {
                    "pain_location": locations[link["location"]],
                    "target_region": regions[link["targetRegion"]],
                    "note": link["note"],
                    "note_ko": _ko(link, "note"),
                },
            )[1]
            for link in data["alternativeLinks"]
        ]
        exercise_versions = [
            load.versioned(
                Exercise,
                ExerciseVersion,
                e["key"],
                number(e),
                region,
                {
                    "title": e["title"],
                    "instructions": e["instructions"],
                    "title_ko": _ko(e, "title"),
                    "instructions_ko": _ko(e, "instructions"),
                    "repetitions_ko": _ko(e, "repetitions"),
                    "frequency_ko": _ko(e, "frequency"),
                    "video": media.get(e.get("media")),
                    "sequence": e.get("sequence", 0),
                    "sets": e.get("sets"),
                    "repetitions": e.get("repetitions", ""),
                    "frequency": e.get("frequency", ""),
                    "hold_seconds": e.get("holdSeconds"),
                },
                {"conditions": [conditions[key] for key in e["conditions"]]},
            )[1]
            for e in data["exercises"]
        ]

        if load.problems:
            raise ContentFileError(load.problems)

        definition, _ = AssessmentDefinition.objects.get_or_create(
            region=region, defaults={"key": region_key}
        )
        pinned = {
            "conditions": condition_versions,
            "tests": test_versions,
            "rules": rule_versions,
            "location_links": link_versions,
            "alternative_links": alternative_versions,
            "exercises": exercise_versions,
        }
        existing = AssessmentVersion.objects.filter(item=definition, **assessment_number).first()
        if existing is None:
            _create_assessment(definition, assessment_number, data, locations, tests, pinned)
            report.created.append(f"assessment {region_key} {data['assessmentVersion']}")
        elif _assessment_shape(existing) != _wanted_shape(data, locations, pinned):
            raise ContentFileError(
                [
                    f"assessment {region_key} {data['assessmentVersion']} exists with different "
                    "content. Raise assessmentVersion."
                ]
            )
        else:
            report.reused += 1

        for page in data["pages"]:
            identity = load.same_or_create(
                EducationPage,
                {"key": page["key"]},
                {"region": region, "condition": conditions.get(page.get("condition"))},
                f"page {page['key']}",
            )
            found = identity.versions.filter(**number(page)).first()
            fields = {
                "title": page["title"],
                "summary": page["summary"],
                "sections": page["sections"],
                "title_ko": _ko(page, "title"),
                "summary_ko": _ko(page, "summary"),
                "sections_ko": page.get("sectionsKo", []),
            }
            if found is None:
                EducationPageVersion.objects.create(
                    item=identity, status=VersionStatus.PUBLISHED, **number(page), **fields
                )
                report.created.append(f"page {page['key']}")
            elif any(getattr(found, name) != value for name, value in fields.items()):
                load.problems.append(f"page {page['key']}: exists with different text.")
            else:
                report.reused += 1

        if load.problems:
            raise ContentFileError(load.problems)
    return report


def _create_assessment(definition, number, data, locations, tests, pinned) -> None:
    version = AssessmentVersion.objects.create(
        item=definition, max_tests=data["maxTests"], **number
    )
    version.pain_locations.set(locations.values())
    for name, values in pinned.items():
        getattr(version, name).set(values)
    order = 0
    for q in data["safetyQuestions"]:
        question = AssessmentQuestion.objects.create(
            assessment_version=version,
            key=q["key"],
            text=q["text"],
            text_ko=_ko(q, "text"),
            purpose=AssessmentQuestion.Purpose.SAFETY,
            options=_options(q["options"]),
        )
        order += 1
        AssessmentStep.objects.create(
            assessment_version=version,
            order=order,
            stage=AssessmentStep.Stage.SAFETY,
            question=question,
        )
        SafetyRule.objects.create(
            assessment_version=version,
            rule_type=SafetyRule.RuleType.ANSWER_EQUALS,
            question=question,
            params={"answer": q["stopOn"]},
        )
    for t in data["tests"]:
        order += 1
        AssessmentStep.objects.create(
            assessment_version=version,
            order=order,
            stage=AssessmentStep.Stage.TEST,
            test=tests[t["key"]],
        )
    for outcome, text in data["resultTexts"].items():
        ResultText.objects.create(
            assessment_version=version,
            outcome=outcome,
            title=text["title"],
            text=text["text"],
            title_ko=_ko(text, "title"),
            text_ko=_ko(text, "text"),
        )
    publication.publish(version)


def _wanted_shape(data, locations, pinned) -> dict:
    return {
        "max_tests": data["maxTests"],
        "pain_locations": sorted(p.pk for p in locations.values()),
        "pinned": {name: sorted(v.pk for v in values) for name, values in pinned.items()},
        "questions": [
            (q["key"], q["text"], _ko(q, "text"), _options(q["options"]), q["stopOn"])
            for q in data["safetyQuestions"]
        ],
        "steps": [q["key"] for q in data["safetyQuestions"]] + [t["key"] for t in data["tests"]],
        "result_texts": {
            k: (v["title"], v["text"], _ko(v, "title"), _ko(v, "text"))
            for k, v in data["resultTexts"].items()
        },
    }


def _assessment_shape(version: AssessmentVersion) -> dict:
    stops = {r.question_id: r.params.get("answer") for r in version.safety_rules.all()}
    return {
        "max_tests": version.max_tests,
        "pain_locations": sorted(version.pain_locations.values_list("pk", flat=True)),
        "pinned": {
            name: sorted(getattr(version, name).values_list("pk", flat=True))
            for name in ("conditions", "tests", "rules", "location_links")
            + ("alternative_links", "exercises")
        },
        "questions": [
            (q.key, q.text, q.text_ko, q.options, stops.get(q.pk))
            for q in version.questions.order_by("id")
        ],
        "steps": [
            s.question.key if s.question_id else s.test.key
            for s in version.steps.select_related("question", "test").order_by("order")
        ],
        "result_texts": {
            t.outcome: (t.title, t.text, t.title_ko, t.text_ko) for t in version.result_texts.all()
        },
    }
