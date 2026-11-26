"""Development-only PLACEHOLDER content so the engine and API can run end to end.

Nothing here is clinical content. Every condition, test, rule, and text is a
clearly marked placeholder with no medical meaning (CLAUDE.md, DF-01). Real
content is added only after professional review.
"""

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from anatomy.models import BodyRegion, PainLocation
from assessment.models import (
    AssessmentDefinition,
    AssessmentQuestion,
    AssessmentStep,
    AssessmentVersion,
    ResultText,
    SafetyRule,
)
from clinical_knowledge.models import (
    Condition,
    ConditionVersion,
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
from core.versioning import VersionStatus

# Keys match the drawing shapes in apps/web (D-69).
PAIN_LOCATIONS = [
    ("shoulder-front", "Front of the shoulder"),
    ("shoulder-outer", "Outer shoulder"),
    ("shoulder-back", "Back of the shoulder"),
    ("shoulder-blade", "Shoulder blade"),
    ("shoulder-top", "Top of the shoulder, toward the neck"),
]

# Shared answer vocabulary (D-42). "Not sure" and "cannot perform" are always offered.
OBSERVATIONS = [
    ("no_pain", "No pain"),
    ("pain", "Pain"),
    ("cannot_move_fully", "I can't move it fully"),
    ("cannot_perform", "I can't do this movement"),
    ("not_sure", "Not sure"),
]

YES_NO = [
    {"key": "yes", "label": "Yes"},
    {"key": "no", "label": "No"},
    {"key": "not_sure", "label": "Not sure"},
]

PUBLISHED = {"status": VersionStatus.PUBLISHED, "major": 0, "minor": 1, "patch": 0}

# Placeholder rules: (test, condition). Each says "pain on this test supports the condition".
PLACEHOLDER_RULES = [("a", "a"), ("b", "a"), ("b", "b"), ("c", "b"), ("d", "a")]


class Command(BaseCommand):
    help = "Create PLACEHOLDER shoulder content for local development. Not clinical content."

    @transaction.atomic
    def handle(self, *args, **options):
        if BodyRegion.objects.filter(key="shoulder").exists():
            raise CommandError("Shoulder content already exists. Nothing was changed.")

        now = timezone.now()
        published = {**PUBLISHED, "published_at": now}

        region = BodyRegion.objects.create(key="shoulder", name="Shoulder")
        locations = [
            PainLocation.objects.create(key=key, label=label, region=region)
            for key, label in PAIN_LOCATIONS
        ]
        observations = {
            key: ObservationType.objects.get_or_create(key=key, defaults={"label": label})[0]
            for key, label in OBSERVATIONS
        }

        conditions, condition_versions = {}, []
        for suffix in ("a", "b"):
            item = Condition.objects.create(key=f"placeholder-condition-{suffix}")
            item.regions.add(region)
            conditions[suffix] = item
            condition_versions.append(
                ConditionVersion.objects.create(
                    item=item,
                    display_name=f"Placeholder condition {suffix.upper()}",
                    clinical_name=f"Placeholder condition {suffix.upper()}",
                    description="Placeholder description. Real conditions come from clinical "
                    "review.",
                    criteria_params={"min_tests": 2},
                    **published,
                )
            )

        tests, test_versions = {}, []
        for suffix in ("a", "b", "c", "d"):
            item = MovementTest.objects.create(key=f"placeholder-test-{suffix}")
            item.regions.add(region)
            tests[suffix] = item
            test_versions.append(
                MovementTestVersion.objects.create(
                    item=item,
                    title=f"Movement test {suffix.upper()} (placeholder)",
                    instructions="Placeholder instructions. Real movement tests and videos "
                    "come later.",
                    hard_to_do_alone=suffix == "d",
                    **published,
                )
            )

        rule_versions = []
        for test, condition in PLACEHOLDER_RULES:
            item = InterpretationRule.objects.create(key=f"placeholder-rule-{test}-{condition}")
            rule_versions.append(
                InterpretationRuleVersion.objects.create(
                    item=item,
                    test=tests[test],
                    observation=observations["pain"],
                    condition=conditions[condition],
                    direction=InterpretationRuleVersion.Direction.SUPPORTS,
                    context_region=region,
                    **published,
                )
            )

        link_versions = []
        for location in locations[:4]:  # shoulder-top has no links: shows "inconclusive".
            for suffix, condition in conditions.items():
                item = PainLocationLink.objects.create(
                    key=f"placeholder-link-{location.key}-{suffix}"
                )
                link_versions.append(
                    PainLocationLinkVersion.objects.create(
                        item=item, pain_location=location, condition=condition, **published
                    )
                )

        exercise = Exercise.objects.create(key="placeholder-exercise-a")
        exercise_version = ExerciseVersion.objects.create(
            item=exercise,
            title="Placeholder exercise",
            instructions="Placeholder. Real exercises come from clinical review.",
            **published,
        )
        exercise_version.conditions.add(conditions["a"])

        definition = AssessmentDefinition.objects.create(key="shoulder", region=region)
        version = AssessmentVersion.objects.create(item=definition, max_tests=10)
        version.pain_locations.set(locations)
        version.conditions.set(condition_versions)
        version.tests.set(test_versions)
        version.rules.set(rule_versions)
        version.location_links.set(link_versions)
        version.exercises.set([exercise_version])

        order = 0
        for index in (1, 2):
            question = AssessmentQuestion.objects.create(
                assessment_version=version,
                key=f"placeholder-safety-{index}",
                text=f"Placeholder safety question {index}. Real safety questions come from "
                "clinical review."
                + (" Answering “Yes” shows the safety stop screen." if index == 2 else ""),
                purpose=AssessmentQuestion.Purpose.SAFETY,
                options=YES_NO,
            )
            order += 1
            AssessmentStep.objects.create(
                assessment_version=version,
                order=order,
                stage=AssessmentStep.Stage.SAFETY,
                question=question,
            )
            if index == 2:
                SafetyRule.objects.create(
                    assessment_version=version,
                    rule_type=SafetyRule.RuleType.ANSWER_EQUALS,
                    question=question,
                    params={"answer": "yes"},
                )
        for suffix in ("a", "b", "c", "d"):
            order += 1
            AssessmentStep.objects.create(
                assessment_version=version,
                order=order,
                stage=AssessmentStep.Stage.TEST,
                test=tests[suffix],
            )

        for outcome in ResultText.Outcome:
            ResultText.objects.create(
                assessment_version=version,
                outcome=outcome,
                title=f"Placeholder: {outcome.label}",
                text="Placeholder text. Real result texts come from clinical review.",
            )

        version.status = VersionStatus.PUBLISHED
        version.published_at = now
        version.save()

        self.stdout.write(self.style.SUCCESS(f"Placeholder shoulder assessment {version.version}"))
