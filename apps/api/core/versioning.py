"""Shared versioning for content that moves Draft -> Published -> Archived (D-21, D-49, D-74).

Each versioned table has an identity (a stable key) and versions with
MAJOR.MINOR.PATCH numbers and a status. Only drafts can be edited. Published,
archived, and disabled versions can change their status only.
"""

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone


class VersionStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PUBLISHED = "published", "Published"
    ARCHIVED = "archived", "Archived (replaced)"
    DISABLED = "disabled", "Disabled for safety"


# Fields that may change after a version leaves the draft state.
STATUS_FIELDS = {"status", "published_at", "disabled_at", "disabled_reason"}


class VersionedContent(models.Model):
    major = models.PositiveIntegerField(default=0)
    minor = models.PositiveIntegerField(default=1)
    patch = models.PositiveIntegerField(default=0)
    status = models.CharField(
        max_length=16, choices=VersionStatus.choices, default=VersionStatus.DRAFT
    )
    created_at = models.DateTimeField(auto_now_add=True)
    published_at = models.DateTimeField(null=True, blank=True)
    disabled_at = models.DateTimeField(null=True, blank=True)
    disabled_reason = models.TextField(blank=True)

    class Meta:
        abstract = True
        ordering = ["major", "minor", "patch"]

    def __str__(self) -> str:
        return f"{self.version} ({self.status})"

    def save(self, *args, **kwargs):
        changed = self._locked_changes()
        if changed:
            raise ValidationError(f"Only draft versions can be edited (changed: {changed}).")
        if self._returns_to_draft():
            raise ValidationError("A released version cannot return to draft.")
        if self.status == VersionStatus.PUBLISHED and self.published_at is None:
            self.published_at = timezone.now()
        if self.status == VersionStatus.DISABLED and self.disabled_at is None:
            self.disabled_at = timezone.now()
        super().save(*args, **kwargs)

    @property
    def version(self) -> str:
        return f"{self.major}.{self.minor}.{self.patch}"

    def _locked_changes(self) -> list[str]:
        """Content fields changed on a version that is no longer a draft."""
        if self._state.adding or self.pk is None:
            return []
        stored = type(self).objects.filter(pk=self.pk).first()
        if stored is None or stored.status == VersionStatus.DRAFT:
            return []
        return [
            field.attname
            for field in self._meta.concrete_fields
            if field.attname not in STATUS_FIELDS
            and getattr(stored, field.attname) != getattr(self, field.attname)
        ]

    def _returns_to_draft(self) -> bool:
        if self._state.adding or self.pk is None or self.status != VersionStatus.DRAFT:
            return False
        stored = type(self).objects.filter(pk=self.pk).values_list("status", flat=True).first()
        return stored not in (None, VersionStatus.DRAFT)

    def clean(self):
        super().clean()
        if self._returns_to_draft():
            raise ValidationError("A released version cannot return to draft.")
        changed = self._locked_changes()
        if changed:
            raise ValidationError(
                "Only draft versions can be edited. Create a new version instead "
                f"(changed: {', '.join(changed)})."
            )


def version_unique_constraint(model_name: str) -> models.UniqueConstraint:
    return models.UniqueConstraint(
        fields=["item", "major", "minor", "patch"], name=f"{model_name}_unique_version"
    )


class VersionedAdminMixin:
    """Django Admin helper: content fields become read-only once a version leaves draft."""

    list_display = ("__str__", "item", "status", "published_at")
    list_filter = ("status",)

    def get_readonly_fields(self, request, obj=None):
        readonly = list(super().get_readonly_fields(request, obj))
        if obj is not None and obj.status != VersionStatus.DRAFT:
            fields = [*obj._meta.concrete_fields, *obj._meta.many_to_many]
            hidden = set(self.exclude or ())
            readonly += [
                f.name
                for f in fields
                if f.editable and f.attname not in STATUS_FIELDS and f.name not in hidden
            ]
        return readonly
