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
    models.Contraindication,
]
VERSIONS = [
    models.ConditionVersion,
    models.MovementTestVersion,
    models.InterpretationRuleVersion,
    models.PainLocationLinkVersion,
    models.AlternativeSourceLinkVersion,
    models.ExerciseVersion,
    models.ContraindicationVersion,
]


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
