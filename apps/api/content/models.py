"""Content Management domain (D-27): media and public educational pages."""

from django.core.exceptions import ValidationError
from django.db import models

from core.versioning import VersionedContent, version_unique_constraint


class MediaAsset(models.Model):
    class Kind(models.TextChoices):
        VIDEO = "video", "Video"
        IMAGE = "image", "Image"

    key = models.SlugField(unique=True)
    kind = models.CharField(max_length=8, choices=Kind.choices)
    url = models.URLField(max_length=500)
    alt_text = models.CharField(max_length=300, blank=True)
    alt_text_ko = models.CharField(max_length=300, blank=True)

    def __str__(self) -> str:
        return self.key


# --- Public educational pages (D-41, D-90) -------------------------------------


def validate_sections(value) -> None:
    """Body of a page: a list of {"heading": str, "paragraphs": [str, ...]} (D-90).

    Plain text only, so the web app needs no Markdown or HTML renderer.
    """
    if not isinstance(value, list) or not value:
        raise ValidationError("Sections must be a non-empty list.")
    for index, section in enumerate(value, start=1):
        if not isinstance(section, dict) or set(section) != {"heading", "paragraphs"}:
            raise ValidationError(f"Section {index}: needs exactly a heading and paragraphs.")
        heading, paragraphs = section["heading"], section["paragraphs"]
        if not isinstance(heading, str) or not heading.strip():
            raise ValidationError(f"Section {index}: the heading must be text.")
        if (
            not isinstance(paragraphs, list)
            or not paragraphs
            or not all(isinstance(p, str) and p.strip() for p in paragraphs)
        ):
            raise ValidationError(f"Section {index}: paragraphs must be a list of text.")


class EducationPage(models.Model):
    """Identity of a public page. Without a condition it is the region's overview page."""

    key = models.SlugField(unique=True, help_text="Part of the page address, /learn/<key>/.")
    region = models.ForeignKey("anatomy.BodyRegion", on_delete=models.PROTECT, related_name="+")
    condition = models.ForeignKey(
        "clinical_knowledge.Condition",
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="+",
        help_text="Leave empty for the region's overview page.",
    )

    class Meta:
        ordering = ["key"]

    def __str__(self) -> str:
        return self.key


class EducationPageVersion(VersionedContent):
    """The text of a public page. The newest published version is built into the site."""

    item = models.ForeignKey(EducationPage, on_delete=models.PROTECT, related_name="versions")
    title = models.CharField(max_length=200)
    summary = models.TextField(help_text="One or two sentences, also used as the search snippet.")
    sections = models.JSONField(validators=[validate_sections])
    # Korean text (D-98). Blank until translated; a page is shown in one language.
    title_ko = models.CharField(max_length=200, blank=True)
    summary_ko = models.TextField(blank=True)
    sections_ko = models.JSONField(default=list, blank=True)

    class Meta(VersionedContent.Meta):
        constraints = [version_unique_constraint("educationpageversion")]

    def save(self, *args, **kwargs):
        validate_sections(self.sections)
        if self.sections_ko:
            validate_sections(self.sections_ko)
        super().save(*args, **kwargs)
