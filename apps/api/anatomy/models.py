"""Anatomy domain (D-27, D-74). No versions: keys are stable."""

from django.db import models


class BodyRegion(models.Model):
    key = models.SlugField(unique=True)
    name = models.CharField(max_length=100)
    name_ko = models.CharField(max_length=100, blank=True)

    def __str__(self) -> str:
        return self.name


class PainLocation(models.Model):
    """A user-selectable pain location. A starting point, not a diagnosis (FR-PL-1)."""

    key = models.SlugField(unique=True)
    label = models.CharField(max_length=200)
    label_ko = models.CharField(max_length=200, blank=True)
    region = models.ForeignKey(BodyRegion, on_delete=models.PROTECT, related_name="pain_locations")

    def __str__(self) -> str:
        return self.label
