from django.contrib import admin

from .models import BodyRegion, PainLocation


@admin.register(BodyRegion)
class BodyRegionAdmin(admin.ModelAdmin):
    list_display = ("key", "name")


@admin.register(PainLocation)
class PainLocationAdmin(admin.ModelAdmin):
    list_display = ("key", "label", "region")
    list_filter = ("region",)
