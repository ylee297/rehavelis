"""Clinical Knowledge domain (D-34, D-35, D-42 to D-47, D-74).

Every knowledge item has an identity (stable key, region tags) and versions.
Rules and links point to identities; assessment versions pin the exact
versions they use (D-48, D-49). This module stores structure only. Clinical
content is added after professional review (DF-01).
"""

from django.core.exceptions import ValidationError
from django.db import models

from anatomy.models import BodyRegion, PainLocation
from content.models import MediaAsset
from core.versioning import VersionedContent, VersionStatus, version_unique_constraint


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
    display_name_ko = models.CharField(max_length=200, blank=True)
    description_ko = models.TextField(blank=True)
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
    title_ko = models.CharField(max_length=200, blank=True)
    instructions_ko = models.TextField(blank=True)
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
    label_ko = models.CharField(max_length=100, blank=True)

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
    note_ko = models.TextField(blank=True)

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
    title_ko = models.CharField(max_length=200, blank=True)
    instructions_ko = models.TextField(blank=True)
    video = models.ForeignKey(
        MediaAsset, on_delete=models.PROTECT, null=True, blank=True, related_name="+"
    )
    conditions = models.ManyToManyField(Condition, related_name="+")
    # Order within a result's exercise list, lowest first (D-85, T-58).
    sequence = models.PositiveSmallIntegerField(default=0)
    # Structured dose (T-58). All optional; shown next to the instructions.
    sets = models.PositiveSmallIntegerField(null=True, blank=True)
    repetitions = models.CharField(
        max_length=60, blank=True, help_text='For example "10-15" or "Until tired (about 15-20)".'
    )
    frequency = models.CharField(max_length=60, blank=True, help_text='For example "Every day".')
    repetitions_ko = models.CharField(max_length=60, blank=True)
    frequency_ko = models.CharField(max_length=60, blank=True)
    hold_seconds = models.PositiveSmallIntegerField(
        null=True, blank=True, help_text="Seconds to hold the end position; the app offers a timer."
    )

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("exerciseversion")]


class Contraindication(KnowledgeIdentity):
    pass


class ContraindicationVersion(VersionedContent):
    item = models.ForeignKey(Contraindication, on_delete=models.PROTECT, related_name="versions")
    description = models.TextField()
    description_ko = models.TextField(blank=True)
    tests = models.ManyToManyField(MovementTest, blank=True, related_name="+")
    exercises = models.ManyToManyField(Exercise, blank=True, related_name="+")

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("contraindicationversion")]


# --- Evidence (D-82, D-84) ------------------------------------------------------


class EvidenceSource(models.Model):
    """A published source that knowledge is based on. A new edition is a new source.

    Only metadata is stored: never copied text and never the file itself (D-84).
    """

    class SourceType(models.TextChoices):
        GUIDELINE = "guideline", "Clinical practice guideline or care pathway"
        SYSTEMATIC_REVIEW = "systematic_review", "Systematic review or meta-analysis"
        STUDY = "study", "Individual study"
        REFERENCE = "reference", "Reference book or textbook"

    class Reuse(models.TextChoices):
        ATTRIBUTION = "attribution", "Reuse allowed with attribution, including commercial use"
        FACTS_ONLY = "facts_only", "Facts only, in our own words"

    key = models.SlugField(unique=True, help_text="For example rees-2021-shoulder-pain.")
    citation = models.TextField(help_text="Authors, title, journal or publisher, year.")
    source_type = models.CharField(max_length=20, choices=SourceType.choices)
    year = models.PositiveSmallIntegerField()
    edition = models.CharField(max_length=50, blank=True, help_text="Edition or revision.")
    doi = models.CharField("DOI", max_length=200, blank=True)
    pmid = models.CharField("PMID", max_length=20, blank=True)
    pmcid = models.CharField("PMCID", max_length=20, blank=True)
    isbn = models.CharField("ISBN", max_length=20, blank=True)
    url = models.URLField("URL", blank=True)
    reuse = models.CharField(max_length=16, choices=Reuse.choices)
    license_note = models.CharField(
        max_length=200, blank=True, help_text='As stated by the source, for example "CC BY 4.0".'
    )
    accessed_on = models.DateField()

    class Meta:
        ordering = ["key"]
        constraints = [
            models.CheckConstraint(
                condition=~models.Q(doi="", pmid="", pmcid="", isbn="", url=""),
                name="evidencesource_has_identifier",
            )
        ]

    def __str__(self) -> str:
        return self.key


class EvidenceLink(models.Model):
    """Links one reviewed item to one source, with where in the source to look (D-84).

    Links belong to a version: once the version leaves draft they cannot change,
    so adding evidence means a new version (D-49 MINOR).
    """

    source = models.ForeignKey(EvidenceSource, on_delete=models.PROTECT, related_name="+")
    locator = models.CharField(max_length=200, help_text="Page, section, or table.")
    note = models.TextField(blank=True, help_text="What this source supports, in our own words.")

    class Meta:
        abstract = True

    def __str__(self) -> str:
        return f"{self.source} ({self.locator})"

    def save(self, *args, **kwargs):
        self._check_editable()
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        self._check_editable()
        return super().delete(*args, **kwargs)

    def owner_status(self) -> str:
        raise NotImplementedError

    def _check_editable(self):
        if self.owner_status() != VersionStatus.DRAFT:
            raise ValidationError("Evidence can only change on a draft. Create a new version.")


class KnowledgeEvidence(EvidenceLink):
    """Base for links from a knowledge version. Subclasses set `version`."""

    class Meta:
        abstract = True

    def owner_status(self) -> str:
        return self.version.status


def _evidence_constraint(name: str, owner: str = "version") -> models.UniqueConstraint:
    return models.UniqueConstraint(
        fields=[owner, "source", "locator"], name=f"{name}_unique_source_locator"
    )


class ConditionEvidence(KnowledgeEvidence):
    version = models.ForeignKey(ConditionVersion, on_delete=models.CASCADE, related_name="evidence")

    class Meta:
        constraints = [_evidence_constraint("conditionevidence")]


class MovementTestEvidence(KnowledgeEvidence):
    version = models.ForeignKey(
        MovementTestVersion, on_delete=models.CASCADE, related_name="evidence"
    )

    class Meta:
        constraints = [_evidence_constraint("movementtestevidence")]


class InterpretationRuleEvidence(KnowledgeEvidence):
    version = models.ForeignKey(
        InterpretationRuleVersion, on_delete=models.CASCADE, related_name="evidence"
    )

    class Meta:
        constraints = [_evidence_constraint("interpretationruleevidence")]


class PainLocationLinkEvidence(KnowledgeEvidence):
    version = models.ForeignKey(
        PainLocationLinkVersion, on_delete=models.CASCADE, related_name="evidence"
    )

    class Meta:
        constraints = [_evidence_constraint("painlocationlinkevidence")]


class AlternativeSourceLinkEvidence(KnowledgeEvidence):
    version = models.ForeignKey(
        AlternativeSourceLinkVersion, on_delete=models.CASCADE, related_name="evidence"
    )

    class Meta:
        constraints = [_evidence_constraint("alternativesourcelinkevidence")]


class ExerciseEvidence(KnowledgeEvidence):
    version = models.ForeignKey(ExerciseVersion, on_delete=models.CASCADE, related_name="evidence")

    class Meta:
        constraints = [_evidence_constraint("exerciseevidence")]
