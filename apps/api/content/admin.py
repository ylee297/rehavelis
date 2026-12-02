from django.contrib import admin

from core.versioning import VersionedAdminMixin

from .models import EducationPage, EducationPageVersion, MediaAsset


@admin.register(MediaAsset)
class MediaAssetAdmin(admin.ModelAdmin):
    list_display = ("key", "kind", "url")
    list_filter = ("kind",)


@admin.register(EducationPage)
class EducationPageAdmin(admin.ModelAdmin):
    list_display = ("key", "region", "condition")
    list_filter = ("region",)


@admin.register(EducationPageVersion)
class EducationPageVersionAdmin(VersionedAdminMixin, admin.ModelAdmin):
    """Publishing a version puts it on the site at the next web build (D-90)."""

    list_display = ("__str__", "item", "title", "status", "published_at")
