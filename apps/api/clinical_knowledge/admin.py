from django.contrib import admin

from core.versioning import VersionedAdminMixin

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


class VersionAdmin(VersionedAdminMixin, admin.ModelAdmin):
    pass


for model in IDENTITIES:
    admin.site.register(model, IdentityAdmin)
for model in VERSIONS:
    admin.site.register(model, VersionAdmin)


@admin.register(models.ObservationType)
class ObservationTypeAdmin(admin.ModelAdmin):
    list_display = ("key", "label")
