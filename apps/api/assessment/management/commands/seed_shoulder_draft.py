"""Development only: load the DRAFT shoulder content from content/shoulder/ (D-82).

The content is a draft compiled from published sources by Claude Code and
chosen by the owner. It is NOT reviewed by a professional (T-06) and must
never be published outside development. Every user-facing text says so.

The command reuses the shoulder region and assessment from `seed_placeholder`,
adds the draft knowledge items, and publishes assessment version 0.2.0 with
only the draft items pinned, so the app can be tried end to end.
"""

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from anatomy.models import BodyRegion, PainLocation
from assessment.models import (
    AssessmentDefinition,
    AssessmentQuestion,
    AssessmentStep,
    AssessmentVersion,
    ResultText,
    SafetyRule,
)
from assessment.publication import publish
from clinical_knowledge.models import (
    AlternativeSourceLink,
    AlternativeSourceLinkVersion,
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
from content.models import MediaAsset
from core.versioning import VersionStatus

DRAFT = "Draft, not reviewed by a professional."
VERSION = {"major": 0, "minor": 2, "patch": 0}
KNOWLEDGE = {"status": VersionStatus.PUBLISHED, "major": 0, "minor": 1, "patch": 0}

YES_NO = [
    {"key": "yes", "label": "Yes"},
    {"key": "no", "label": "No"},
    {"key": "not_sure", "label": "Not sure"},
]

# content/shoulder/safety/ (chest-or-body-symptoms has no wording yet, so it is left out).
SAFETY_QUESTIONS = [
    (
        "recent-injury",
        "Did your shoulder pain start with an injury, such as a fall, a blow, or an accident?",
    ),
    (
        "sudden-weakness-after-injury",
        "After an injury, did you suddenly become unable to lift or use your arm with your "
        "usual strength?",
    ),
    (
        "dislocation",
        "Has your shoulder come out of its joint, or does it feel like it is out of place now?",
    ),
    (
        "infection-signs",
        "Is the skin over your shoulder red, or do you have a fever or chills, or feel "
        "generally unwell?",
    ),
    (
        "lump-or-swelling",
        "Have you noticed a new lump, swelling, or change in shape around your shoulder or "
        "upper arm?",
    ),
    ("cancer-history", "Have you ever been diagnosed with cancer?"),
    ("multiple-joints", "Do you also have pain or swelling in several other joints?"),
    ("age-under-18", "Are you under 18?"),
]

# content/shoulder/conditions/
CONDITIONS = {
    "rotator-cuff-related-pain": (
        "Rotator cuff related shoulder pain",
        "Rotator cuff tendinopathy / subacromial pain",
        "Your answers fit a common kind of shoulder pain that comes from the tendons around the "
        "shoulder. It often gets better with the right exercises. If it does not improve within "
        "about 12 weeks, see a professional. This is not a diagnosis.",
    ),
    "stiff-painful-shoulder": (
        "Stiff, painful shoulder",
        "Frozen shoulder (adhesive capsulitis) or glenohumeral osteoarthritis",
        "Your shoulder seems to be both painful and stiff. This can happen with a frozen shoulder "
        "or with wear of the joint. A professional can tell them apart, usually with an X-ray. "
        "This is not a diagnosis.",
    ),
}

STOP = "Stop if the pain becomes strong."

# content/shoulder/tests/, in the proposed order (rules README).
TESTS = [
    (
        "outward-turn-range",
        "Outward turn",
        "1. Stand with both elbows bent to a right angle, held against your sides, forearms "
        "pointing forward.\n2. Keeping the elbows at your sides, turn both forearms outward as far "
        f"as you comfortably can.\n3. {STOP}\n\nCompared with the other arm, how did the painful "
        "side move?",
    ),
    (
        "painful-arc",
        "Lifting the arm out to the side",
        "1. Stand with your arms by your sides.\n2. Slowly lift the painful arm out to the side, "
        "as high as you comfortably can, then lower it slowly.\n"
        f"3. {STOP}\n\nDid you feel pain in the middle part of the movement?",
    ),
    (
        "resisted-outward-turn",
        "Pushing outward against a wall",
        "1. Stand next to a wall or door frame with the painful side towards it.\n2. Bend the "
        "elbow to a right angle and keep it against your side.\n3. Press the back of your hand "
        f"outward into the wall for a few seconds, without moving the arm.\n4. {STOP}\n\n"
        "Did pushing cause pain in the shoulder?",
    ),
    (
        "overhead-lift-range",
        "Lifting the arms forward and up",
        "1. Stand with your arms by your sides, thumbs pointing forward.\n2. Lift both arms "
        f"forward and up as high as you comfortably can.\n3. {STOP}\n\nCompared with the other "
        "arm, how did the painful side move?",
    ),
    (
        "hand-behind-back-range",
        "Reaching behind the back",
        "1. Stand up straight.\n2. Put the back of one hand on your lower back and slide it up "
        "your spine as far as you comfortably can. Then do the same with the other hand.\n"
        f"3. {STOP}\n\nCompared with the other arm, how far did the painful side reach?",
    ),
]

# content/shoulder/rules/README.md: (test, observation, condition, direction)
RULES = [
    ("painful-arc", "pain", "rotator-cuff-related-pain", "supports"),
    ("resisted-outward-turn", "pain", "rotator-cuff-related-pain", "supports"),
    ("outward-turn-range", "cannot_move_fully", "stiff-painful-shoulder", "supports"),
    ("overhead-lift-range", "cannot_move_fully", "stiff-painful-shoulder", "supports"),
    ("hand-behind-back-range", "cannot_move_fully", "stiff-painful-shoulder", "supports"),
    ("outward-turn-range", "no_pain", "stiff-painful-shoulder", "weakens"),  # inferred (R6)
    ("outward-turn-range", "pain", "stiff-painful-shoulder", "weakens"),  # inferred (R7)
]

NECK_LOCATIONS = ("shoulder-top", "shoulder-blade")
NECK_NOTE = (
    "Pain here can also come from the neck, especially if moving the neck sets it off, or if it "
    "spreads below the elbow, with or without tingling. A professional can check this."
)

BAND_PAIN = (
    "Some pain during the exercise is fine if it is bearable. If your shoulder is worse for more "
    "than 24 hours afterwards, use less resistance next time."
)

# content/shoulder/exercises/: (key, condition, title, instructions, dose). Listed in sequence.
EXERCISES = [
    (
        "rc-isometric-side-press",
        "rotator-cuff-related-pain",
        "Pressing the arm out against a wall",
        "1. Stand with the painful side next to a wall, arm by your side.\n2. Press the arm "
        "outward into the wall, without moving it, for a few seconds. Relax.\n\nPain during the "
        "exercise is fine if it is no worse once you stop.",
        {"sets": 3, "repetitions": "10-15", "frequency": "Twice a day"},
    ),
    (
        "rc-supported-outward-rotation",
        "rotator-cuff-related-pain",
        "Supported outward rotation with a band",
        "1. Sit with the painful side next to a table, back straight, shoulders back.\n2. Rest the "
        "elbow on the table, bent to a right angle, forearm across your body.\n3. Hold one end of "
        "an elastic band; keep the other end under the opposite foot.\n4. Turn the forearm "
        "outward, keeping the elbow on the table (2 seconds), hold, then lower slowly "
        "(2 seconds).\n\n" + BAND_PAIN,
        {
            "sets": 3,
            "repetitions": "Until tired (about 15-20)",
            "frequency": "Every day",
            "hold_seconds": 5,
        },
    ),
    (
        "rc-standing-elevation",
        "rotator-cuff-related-pain",
        "Standing arm lift with a band",
        "1. Stand with feet shoulder-width apart, back straight.\n2. Hold one end of an elastic "
        "band in the hand of the painful side, the other end under the opposite foot.\n3. Lift "
        "the arm out to the side, slightly forward, to about halfway to shoulder height "
        "(2 seconds), hold, then lower slowly (2 seconds).\n\n" + BAND_PAIN,
        {
            "sets": 2,
            "repetitions": "Until tired (about 10-15)",
            "frequency": "Every other day, from week 6",
            "hold_seconds": 5,
        },
    ),
    (
        "rc-unsupported-outward-rotation",
        "rotator-cuff-related-pain",
        "Standing outward rotation with a band",
        "1. Stand straight, the painful arm a little away from the body, elbow bent to a right "
        "angle, forearm across the body.\n2. Hold one end of an elastic band, the other end under "
        "the opposite foot.\n3. Turn the forearm outward (2 seconds), hold, then return "
        "slowly (2 seconds).\n\n" + BAND_PAIN,
        {
            "sets": 2,
            "repetitions": "Until tired (about 8-10)",
            "frequency": "Every other day, from week 11",
            "hold_seconds": 5,
        },
    ),
    (
        "sps-pendulum",
        "stiff-painful-shoulder",
        "Pendulum swing",
        "1. Lean forward and support yourself with the other hand on a table.\n2. Let the painful "
        "arm hang down loosely.\n3. Gently sway your body so the arm swings in small circles or "
        "back and forth. Do not use the shoulder muscles.\n4. Stop if it hurts.",
        {},
    ),
    (
        "sps-finger-walk",
        "stiff-painful-shoulder",
        "Finger walk up the wall",
        "1. Stand facing a wall, an arm's length away.\n2. Put the fingertips of the painful arm "
        "on the wall at waist height.\n3. Walk the fingers slowly up the wall, only as far as it "
        "stays pain-free.\n4. Walk them back down.",
        {"frequency": "Three times a day"},
    ),
]

# Relative to the web app (apps/web/public/media/placeholders/). Dev only.
PLACEHOLDER_MEDIA = "/media/placeholders"

RESULT_TEXTS = {
    ResultText.Outcome.INCONCLUSIVE: (
        "No clear pattern",
        "Your answers do not clearly match the shoulder problems this assessment covers. A "
        "professional can examine your shoulder.",
    ),
    ResultText.Outcome.MULTIPLE: (
        "More than one possibility",
        "Your answers fit more than one kind of shoulder problem. A professional can tell them "
        "apart.",
    ),
    ResultText.Outcome.ELSEWHERE: (
        "The pain may come from somewhere else",
        "Your answers do not clearly match a shoulder problem.",
    ),
    ResultText.Outcome.SAFETY_STOP: (
        "Please see a professional first",
        "One of your answers needs a professional's attention before any movement test. Please "
        "contact a doctor. If your symptoms are severe or getting worse quickly, get urgent care.",
    ),
}


def placeholder_drawing(key: str, title: str) -> MediaAsset:
    """Start and end position drawing served by the web app (T-34), until the videos."""
    return MediaAsset.objects.create(
        key=f"placeholder-{key}",
        kind=MediaAsset.Kind.IMAGE,
        url=f"{PLACEHOLDER_MEDIA}/{key}.svg",
        alt_text=f"{title}: start and end position (placeholder drawing)",
    )


class Command(BaseCommand):
    help = "Development only: load the DRAFT shoulder content (not reviewed)."

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("Draft content is for development only (DEBUG must be on).")
        if not BodyRegion.objects.filter(key="shoulder").exists():
            raise CommandError("Run seed_placeholder first: it creates the shoulder region.")
        if Condition.objects.filter(key__in=CONDITIONS).exists():
            raise CommandError("Draft content already exists. Nothing was changed.")

        region = BodyRegion.objects.get(key="shoulder")
        locations = {p.key: p for p in PainLocation.objects.filter(region=region)}
        observations = {o.key: o for o in ObservationType.objects.all()}

        def identity(model, key):
            item = model.objects.create(key=key)
            item.regions.add(region)
            return item

        conditions, condition_versions = {}, []
        for key, (display, clinical, description) in CONDITIONS.items():
            conditions[key] = identity(Condition, key)
            condition_versions.append(
                ConditionVersion.objects.create(
                    item=conditions[key],
                    display_name=display,
                    clinical_name=clinical,
                    description=f"{description} ({DRAFT})",
                    criteria_params={"min_tests": 2},
                    **KNOWLEDGE,
                )
            )

        tests, test_versions = {}, []
        for key, title, instructions in TESTS:
            tests[key] = identity(MovementTest, key)
            test_versions.append(
                MovementTestVersion.objects.create(
                    item=tests[key],
                    title=title,
                    instructions=f"{instructions}\n\n({DRAFT})",
                    video=placeholder_drawing(key, title),
                    **KNOWLEDGE,
                )
            )

        rule_versions = []
        # Keys follow the numbering in content/shoulder/rules/README.md (R1 to R7).
        for number, (test, observation, condition, direction) in enumerate(RULES, start=1):
            item = identity(InterpretationRule, f"shoulder-rule-r{number}")
            rule_versions.append(
                InterpretationRuleVersion.objects.create(
                    item=item,
                    test=tests[test],
                    observation=observations[observation],
                    condition=conditions[condition],
                    direction=direction,
                    context_region=region,
                    **KNOWLEDGE,
                )
            )

        link_versions = []
        for location in locations.values():
            for key, condition in conditions.items():
                item = identity(PainLocationLink, f"{location.key}-{key}")
                link_versions.append(
                    PainLocationLinkVersion.objects.create(
                        item=item, pain_location=location, condition=condition, **KNOWLEDGE
                    )
                )

        # The neck has no assessment of its own; it is only a target for "pain from elsewhere".
        neck, _ = BodyRegion.objects.get_or_create(key="neck", defaults={"name": "Neck"})
        alternative_versions = []
        for location_key in NECK_LOCATIONS:
            item = identity(AlternativeSourceLink, f"{location_key}-neck")
            alternative_versions.append(
                AlternativeSourceLinkVersion.objects.create(
                    item=item,
                    pain_location=locations[location_key],
                    target_region=neck,
                    note=f"{NECK_NOTE} ({DRAFT})",
                    **KNOWLEDGE,
                )
            )

        exercise_versions = []
        for sequence, (key, condition, title, instructions, dose) in enumerate(EXERCISES, 1):
            drawing = placeholder_drawing(key, title)
            version = ExerciseVersion.objects.create(
                item=identity(Exercise, key),
                title=title,
                instructions=f"{instructions}\n\n({DRAFT})",
                video=drawing,
                sequence=sequence,
                **dose,
                **KNOWLEDGE,
            )
            version.conditions.add(conditions[condition])
            exercise_versions.append(version)

        definition = AssessmentDefinition.objects.get(region=region)
        version = AssessmentVersion.objects.create(item=definition, max_tests=10, **VERSION)
        version.pain_locations.set(locations.values())
        # Only the draft items are pinned, never the placeholders.
        version.conditions.set(condition_versions)
        version.tests.set(test_versions)
        version.rules.set(rule_versions)
        version.location_links.set(link_versions)
        version.alternative_links.set(alternative_versions)
        version.exercises.set(exercise_versions)

        order = 0
        for key, text in SAFETY_QUESTIONS:
            question = AssessmentQuestion.objects.create(
                assessment_version=version,
                key=key,
                text=text,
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
            SafetyRule.objects.create(
                assessment_version=version,
                rule_type=SafetyRule.RuleType.ANSWER_EQUALS,
                question=question,
                params={"answer": "yes"},
            )
        for key, _, _ in TESTS:
            order += 1
            AssessmentStep.objects.create(
                assessment_version=version,
                order=order,
                stage=AssessmentStep.Stage.TEST,
                test=tests[key],
            )

        for outcome, (title, text) in RESULT_TEXTS.items():
            ResultText.objects.create(
                assessment_version=version,
                outcome=outcome,
                title=title,
                text=f"{text} ({DRAFT})",
            )

        version = publish(version)
        message = f"DRAFT shoulder assessment {version.version} published (dev only)."
        self.stdout.write(self.style.WARNING(message))
