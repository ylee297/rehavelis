from django.contrib import admin

from core.versioning import VersionedAdminMixin

from .models import (
    AssessmentDefinition,
    AssessmentQuestion,
    AssessmentStep,
    AssessmentVersion,
    ResultText,
    SafetyRule,
)


@admin.register(AssessmentDefinition)
class AssessmentDefinitionAdmin(admin.ModelAdmin):
    list_display = ("key", "region")


class StepInline(admin.TabularInline):
    model = AssessmentStep
    extra = 0


class ResultTextInline(admin.StackedInline):
    model = ResultText
    extra = 0


@admin.register(AssessmentVersion)
class AssessmentVersionAdmin(VersionedAdminMixin, admin.ModelAdmin):
    filter_horizontal = (
        "pain_locations",
        "conditions",
        "tests",
        "rules",
        "location_links",
        "alternative_links",
        "exercises",
    )
    # Contraindications are excluded from the MVP (D-76); the table stays.
    exclude = ("contraindications",)
    inlines = [StepInline, ResultTextInline]


@admin.register(AssessmentQuestion)
class AssessmentQuestionAdmin(admin.ModelAdmin):
    list_display = ("key", "assessment_version", "purpose")
    list_filter = ("purpose",)


@admin.register(SafetyRule)
class SafetyRuleAdmin(admin.ModelAdmin):
    list_display = ("assessment_version", "rule_type", "question")
