"""Clinical Knowledge domain (D-34, D-35, D-42 to D-47, D-74).

Every knowledge item has an identity (stable key, region tags) and versions.
Rules and links point to identities; assessment versions pin the exact
versions they use (D-48, D-49). This module stores structure only. Clinical
content is added after professional review (DF-01).
"""

from django.db import models

from anatomy.models import BodyRegion, PainLocation
from content.models import MediaAsset
from core.versioning import VersionedContent, version_unique_constraint


class KnowledgeIdentity(models.Model):
    key = models.SlugField(unique=True)
    # Body regions are tags, not partitions (D-46).
    regions = models.ManyToManyField(BodyRegion, blank=True, related_name="+")

    class Meta:
        abstract = True

    def __str__(self) -> str:
        return self.key


# --- Conditions (D-45) ---------------------------------------------------------


class Condition(KnowledgeIdentity):
    pass


class ConditionVersion(VersionedContent):
    class CriteriaType(models.TextChoices):
        # The engine safeguard still applies: two different tests at minimum (D-54).
        MIN_SUPPORTING_TESTS = "min_supporting_tests", "Supporting findings from N different tests"

    item = models.ForeignKey(Condition, on_delete=models.PROTECT, related_name="versions")
    display_name = models.CharField(max_length=200, help_text="Plain-language name shown to users.")
    clinical_name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    criteria_type = models.CharField(
        max_length=32, choices=CriteriaType.choices, default=CriteriaType.MIN_SUPPORTING_TESTS
    )
    criteria_params = models.JSONField(default=dict, blank=True)

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("conditionversion")]


# --- Movement tests and observations (D-42, D-43) ------------------------------


class MovementTest(KnowledgeIdentity):
    pass


class MovementTestVersion(VersionedContent):
    item = models.ForeignKey(MovementTest, on_delete=models.PROTECT, related_name="versions")
    title = models.CharField(max_length=200)
    instructions = models.TextField()
    video = models.ForeignKey(
        MediaAsset, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    hard_to_do_alone = models.BooleanField(
        default=False, help_text="If set, users are pointed to a professional instead (D-43)."
    )

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("movementtestversion")]


class ObservationType(models.Model):
    """Shared answer vocabulary, for example pain, no pain, not sure (D-42). No versions."""

    key = models.SlugField(unique=True)
    label = models.CharField(max_length=100)

    def __str__(self) -> str:
        return self.label


# --- Interpretation rules (D-35, D-47) -----------------------------------------


class InterpretationRule(KnowledgeIdentity):
    pass


class InterpretationRuleVersion(VersionedContent):
    """One finding (test + observation) supports, weakens, or leaves one condition inconclusive."""

    class Direction(models.TextChoices):
        SUPPORTS = "supports", "Supports"
        WEAKENS = "weakens", "Weakens"
        INCONCLUSIVE = "inconclusive", "Inconclusive"

    item = models.ForeignKey(InterpretationRule, on_delete=models.PROTECT, related_name="versions")
    test = models.ForeignKey(MovementTest, on_delete=models.PROTECT, related_name="+")
    observation = models.ForeignKey(ObservationType, on_delete=models.PROTECT, related_name="+")
    condition = models.ForeignKey(Condition, on_delete=models.PROTECT, related_name="+")
    direction = models.CharField(max_length=16, choices=Direction.choices)
    # Applicable context uses fixed fields (D-46).
    context_region = models.ForeignKey(BodyRegion, on_delete=models.PROTECT, related_name="+")
    context_pain_location = models.ForeignKey(
        PainLocation, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("interpretationruleversion")]


# --- Pain patterns and alternative sources (D-44) ------------------------------


class PainLocationLink(KnowledgeIdentity):
    pass


class PainLocationLinkVersion(VersionedContent):
    """A plain link from a pain location to a candidate condition. No likelihood labels."""

    item = models.ForeignKey(PainLocationLink, on_delete=models.PROTECT, related_name="versions")
    pain_location = models.ForeignKey(PainLocation, on_delete=models.PROTECT, related_name="+")
    condition = models.ForeignKey(Condition, on_delete=models.PROTECT, related_name="+")

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("painlocationlinkversion")]


class AlternativeSourceLink(KnowledgeIdentity):
    pass


class AlternativeSourceLinkVersion(VersionedContent):
    """Pain at a location may come from another region or cause."""

    item = models.ForeignKey(
        AlternativeSourceLink, on_delete=models.PROTECT, related_name="versions"
    )
    pain_location = models.ForeignKey(PainLocation, on_delete=models.PROTECT, related_name="+")
    target_region = models.ForeignKey(
        BodyRegion, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    target_condition = models.ForeignKey(
        Condition, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    note = models.TextField(blank=True)

    class Meta(VersionedContent.Meta):
        constraints = [
            version_unique_constraint("alternativesourcelinkversion"),
            models.CheckConstraint(
                condition=models.Q(target_region__isnull=False)
                | models.Q(target_condition__isnull=False),
                name="alternativesourcelinkversion_has_target",
            ),
        ]


# --- Rehabilitation exercises and contraindications (D-39, D-47) ---------------


class Exercise(KnowledgeIdentity):
    pass


class ExerciseVersion(VersionedContent):
    item = models.ForeignKey(Exercise, on_delete=models.PROTECT, related_name="versions")
    title = models.CharField(max_length=200)
    instructions = models.TextField()
    video = models.ForeignKey(
        MediaAsset, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    conditions = models.ManyToManyField(Condition, related_name="+")

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("exerciseversion")]


class Contraindication(KnowledgeIdentity):
    pass


class ContraindicationVersion(VersionedContent):
    item = models.ForeignKey(Contraindication, on_delete=models.PROTECT, related_name="versions")
    description = models.TextField()
    tests = models.ManyToManyField(MovementTest, blank=True, related_name="+")
    exercises = models.ManyToManyField(Exercise, blank=True, related_name="+")

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("contraindicationversion")]
