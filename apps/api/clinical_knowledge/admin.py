from django.contrib import admin

from core.versioning import VersionedAdminMixin, VersionStatus

from . import models

IDENTITIES = [
    models.Condition,
    models.MovementTest,
    models.InterpretationRule,
    models.PainLocationLink,
    models.AlternativeSourceLink,
    models.Exercise,
]
VERSIONS = [
    models.ConditionVersion,
    models.MovementTestVersion,
    models.InterpretationRuleVersion,
    models.PainLocationLinkVersion,
    models.AlternativeSourceLinkVersion,
    models.ExerciseVersion,
]
# Contraindication tables stay but are not shown: excluded from the MVP (D-76).


class IdentityAdmin(admin.ModelAdmin):
    list_display = ("key",)
    filter_horizontal = ("regions",)


class EvidenceInline(admin.TabularInline):
    """Evidence on a draft (D-84). Released versions show it read-only."""

    extra = 0
    autocomplete_fields = ("source",)

    def owner_is_draft(self, obj) -> bool:
        return obj is None or obj.status == VersionStatus.DRAFT

    def has_add_permission(self, request, obj=None):
        return self.owner_is_draft(obj) and super().has_add_permission(request, obj)

    def has_change_permission(self, request, obj=None):
        return self.owner_is_draft(obj) and super().has_change_permission(request, obj)

    def has_delete_permission(self, request, obj=None):
        return self.owner_is_draft(obj) and super().has_delete_permission(request, obj)


EVIDENCE_INLINES = {
    version: type(f"{link.__name__}Inline", (EvidenceInline,), {"model": link})
    for version, link in {
        models.ConditionVersion: models.ConditionEvidence,
        models.MovementTestVersion: models.MovementTestEvidence,
        models.InterpretationRuleVersion: models.InterpretationRuleEvidence,
        models.PainLocationLinkVersion: models.PainLocationLinkEvidence,
        models.AlternativeSourceLinkVersion: models.AlternativeSourceLinkEvidence,
        models.ExerciseVersion: models.ExerciseEvidence,
    }.items()
}


class VersionAdmin(VersionedAdminMixin, admin.ModelAdmin):
    readonly_fields = ("used_by",)

    def get_inlines(self, request, obj):
        return [EVIDENCE_INLINES[self.model]]

    @admin.display(description="Used by assessment versions")
    def used_by(self, obj):
        """Impact lookup: which assessment versions pin this version (D-49)."""
        if obj is None or obj.pk is None:
            return "-"
        used = obj.assessments.select_related("item").order_by("item__key", "-major", "-minor")
        return ", ".join(f"{v.item} {v.version} ({v.get_status_display()})" for v in used) or (
            "Not used"
        )


for model in IDENTITIES:
    admin.site.register(model, IdentityAdmin)
for model in VERSIONS:
    admin.site.register(model, VersionAdmin)


@admin.register(models.EvidenceSource)
class EvidenceSourceAdmin(admin.ModelAdmin):
    list_display = ("key", "year", "source_type", "reuse")
    list_filter = ("source_type", "reuse")
    search_fields = ("key", "citation", "doi", "pmid", "pmcid", "isbn")


@admin.register(models.ObservationType)
class ObservationTypeAdmin(admin.ModelAdmin):
    list_display = ("key", "label")
