from django.contrib import admin, messages

from clinical_knowledge.admin import EvidenceInline
from core.versioning import VersionedAdminMixin, VersionStatus

from . import publication
from .models import (
    AssessmentDefinition,
    AssessmentQuestion,
    AssessmentQuestionEvidence,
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
    actions = ["collect_knowledge", "publish"]

    def get_readonly_fields(self, request, obj=None):
        readonly = list(super().get_readonly_fields(request, obj))
        if obj is None or obj.status == VersionStatus.DRAFT:
            # A draft is published only through the "Publish" action, which checks it (D-77).
            readonly.append("status")
        return readonly

    @admin.action(description="Collect knowledge for the selected drafts")
    def collect_knowledge(self, request, queryset):
        for version in queryset:
            try:
                counts = publication.collect_knowledge(version)
            except publication.PublicationError as error:
                self.message_user(request, f"{version}: {error}", messages.ERROR)
                continue
            summary = ", ".join(f"{name} {count}" for name, count in counts.items())
            self.message_user(
                request, f"{version}: collected ({summary}). Review the lists before publishing."
            )

    @admin.action(description="Publish the selected drafts")
    def publish(self, request, queryset):
        for version in queryset:
            try:
                published = publication.publish(version)
            except publication.PublicationError as error:
                for problem in error.problems:
                    self.message_user(request, f"{version}: {problem}", messages.ERROR)
                continue
            self.message_user(request, f"Published {published.item} {published.version}.")


class QuestionEvidenceInline(EvidenceInline):
    model = AssessmentQuestionEvidence

    def owner_is_draft(self, obj) -> bool:
        return obj is None or obj.assessment_version.status == VersionStatus.DRAFT


@admin.register(AssessmentQuestion)
class AssessmentQuestionAdmin(admin.ModelAdmin):
    list_display = ("key", "assessment_version", "purpose")
    list_filter = ("purpose",)
    inlines = [QuestionEvidenceInline]


@admin.register(SafetyRule)
class SafetyRuleAdmin(admin.ModelAdmin):
    list_display = ("assessment_version", "rule_type", "question")
