"""Assessment domain (D-27, D-48, D-55, D-56, D-57, D-74).

An assessment version holds the progression (ordered steps, safety stop rules,
special outcome texts) and pins the exact clinical knowledge versions it uses.
Clinical interpretation lives in clinical_knowledge and is only referenced here.
"""

from django.db import models

from anatomy.models import BodyRegion, PainLocation
from clinical_knowledge.models import (
    AlternativeSourceLinkVersion,
    ConditionVersion,
    ContraindicationVersion,
    EvidenceLink,
    ExerciseVersion,
    InterpretationRuleVersion,
    MovementTest,
    MovementTestVersion,
    PainLocationLinkVersion,
)
from core.versioning import VersionedContent


class AssessmentDefinition(models.Model):
    key = models.SlugField(unique=True)
    # One assessment per region in the MVP (D-48).
    region = models.OneToOneField(BodyRegion, on_delete=models.PROTECT, related_name="assessment")

    def __str__(self) -> str:
        return self.key


class AssessmentVersion(VersionedContent):
    item = models.ForeignKey(
        AssessmentDefinition, on_delete=models.PROTECT, related_name="versions"
    )
    max_tests = models.PositiveSmallIntegerField(default=10, help_text="Product setting (D-55).")
    pain_locations = models.ManyToManyField(
        PainLocation, related_name="+", help_text="Locations offered in the closer view."
    )

    # Pinned knowledge versions, frozen at publication (D-49).
    conditions = models.ManyToManyField(ConditionVersion, blank=True, related_name="assessments")
    tests = models.ManyToManyField(MovementTestVersion, blank=True, related_name="assessments")
    rules = models.ManyToManyField(
        InterpretationRuleVersion, blank=True, related_name="assessments"
    )
    location_links = models.ManyToManyField(
        PainLocationLinkVersion, blank=True, related_name="assessments"
    )
    alternative_links = models.ManyToManyField(
        AlternativeSourceLinkVersion, blank=True, related_name="assessments"
    )
    exercises = models.ManyToManyField(ExerciseVersion, blank=True, related_name="assessments")
    contraindications = models.ManyToManyField(
        ContraindicationVersion, blank=True, related_name="assessments"
    )

    class Meta(VersionedContent.Meta):
        constraints = [
            models.UniqueConstraint(
                fields=["item", "major", "minor", "patch"],
                name="assessmentversion_unique_version",
            )
        ]


class AssessmentQuestion(models.Model):
    class Purpose(models.TextChoices):
        SAFETY = "safety", "Safety screening"
        EXTRA = "extra", "Additional question"

    assessment_version = models.ForeignKey(
        AssessmentVersion, on_delete=models.CASCADE, related_name="questions"
    )
    key = models.SlugField()
    text = models.TextField()
    text_ko = models.TextField(blank=True)
    purpose = models.CharField(max_length=8, choices=Purpose.choices)
    # Small list of {"key", "label"} answer options, validated by the backend (D-57).
    # Each option may also hold "label_ko" (D-98).
    options = models.JSONField(default=list)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["assessment_version", "key"], name="assessmentquestion_unique_key"
            )
        ]

    def __str__(self) -> str:
        return self.key


class AssessmentStep(models.Model):
    """Reviewed, data-defined order of questions and tests (D-55, D-57 MVP form)."""

    class Stage(models.TextChoices):
        SAFETY = "safety", "Safety screening"
        TEST = "test", "Movement tests"

    assessment_version = models.ForeignKey(
        AssessmentVersion, on_delete=models.CASCADE, related_name="steps"
    )
    order = models.PositiveSmallIntegerField()
    stage = models.CharField(max_length=8, choices=Stage.choices)
    question = models.ForeignKey(
        AssessmentQuestion, on_delete=models.CASCADE, null=True, blank=True, related_name="+"
    )
    test = models.ForeignKey(
        MovementTest, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta:
        ordering = ["order"]
        constraints = [
            models.UniqueConstraint(
                fields=["assessment_version", "order"], name="assessmentstep_unique_order"
            ),
            models.CheckConstraint(
                condition=(
                    models.Q(question__isnull=False, test__isnull=True)
                    | models.Q(question__isnull=True, test__isnull=False)
                ),
                name="assessmentstep_question_xor_test",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.order}. {self.question or self.test}"


class SafetyRule(models.Model):
    """Stops the assessment for safety (D-56). An engine-known rule type with values (D-57)."""

    class RuleType(models.TextChoices):
        ANSWER_EQUALS = "answer_equals", "Stop when the answer equals a value"

    assessment_version = models.ForeignKey(
        AssessmentVersion, on_delete=models.CASCADE, related_name="safety_rules"
    )
    rule_type = models.CharField(max_length=32, choices=RuleType.choices)
    question = models.ForeignKey(AssessmentQuestion, on_delete=models.CASCADE, related_name="+")
    params = models.JSONField(default=dict, help_text='For answer_equals: {"answer": "yes"}.')

    def __str__(self) -> str:
        return f"{self.rule_type} on {self.question}"


class ResultText(models.Model):
    """Texts for special outcomes (D-45, D-48). Condition results reuse condition texts."""

    class Outcome(models.TextChoices):
        INCONCLUSIVE = "inconclusive", "Inconclusive"
        MULTIPLE = "multiple", "Several possible conditions"
        ELSEWHERE = "elsewhere", "Possible pain from elsewhere"
        SAFETY_STOP = "safety_stop", "Stopped for safety"

    assessment_version = models.ForeignKey(
        AssessmentVersion, on_delete=models.CASCADE, related_name="result_texts"
    )
    outcome = models.CharField(max_length=16, choices=Outcome.choices)
    title = models.CharField(max_length=200)
    text = models.TextField()
    title_ko = models.CharField(max_length=200, blank=True)
    text_ko = models.TextField(blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["assessment_version", "outcome"], name="resulttext_unique_outcome"
            )
        ]

    def __str__(self) -> str:
        return self.title


class AssessmentQuestionEvidence(EvidenceLink):
    """Evidence for a question, for example a safety screening question (D-84)."""

    question = models.ForeignKey(
        AssessmentQuestion, on_delete=models.CASCADE, related_name="evidence"
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["question", "source", "locator"],
                name="assessmentquestionevidence_unique_source_locator",
            )
        ]

    def owner_status(self) -> str:
        return self.question.assessment_version.status
