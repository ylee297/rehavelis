"""Content Management domain (D-27). Media used by tests and exercises."""

from django.db import models


class MediaAsset(models.Model):
    class Kind(models.TextChoices):
        VIDEO = "video", "Video"
        IMAGE = "image", "Image"

    key = models.SlugField(unique=True)
    kind = models.CharField(max_length=8, choices=Kind.choices)
    url = models.URLField(max_length=500)
    alt_text = models.CharField(max_length=300, blank=True)

    def __str__(self) -> str:
        return self.key
