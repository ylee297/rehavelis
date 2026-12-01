"""Saved results for logged-in users (D-52, D-53, D-83).

Only structured references to a completed result are stored: the assessment
version, the pain location, the outcome kind, and the conditions shown. The
answers are never stored; the result is shown again from the pinned version.
"""

import uuid

from django.conf import settings
from django.db import models

from anatomy.models import PainLocation
from assessment.models import AssessmentVersion
from clinical_knowledge.models import Condition

# Saved results are kept for one year (D-52).
RETENTION_DAYS = 365


class ResultConsent(models.Model):
    """The user agreed to saving results (D-53). One record per user."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="result_consent"
    )
    given_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Result consent {self.pk}"


class SavedResult(models.Model):
    class Outcome(models.TextChoices):
        CONDITION = "condition", "One possible condition"
        MULTIPLE = "multiple", "Several possible conditions"
        ELSEWHERE = "elsewhere", "Possible pain from elsewhere"
        INCONCLUSIVE = "inconclusive", "Inconclusive"

    # Random and not guessable (D-52).
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_results"
    )
    assessment_version = models.ForeignKey(
        AssessmentVersion, on_delete=models.PROTECT, related_name="+"
    )
    pain_location = models.ForeignKey(PainLocation, on_delete=models.PROTECT, related_name="+")
    outcome = models.CharField(max_length=16, choices=Outcome.choices)
    conditions = models.ManyToManyField(Condition, blank=True, related_name="+")
    saved_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-saved_at"]

    def __str__(self) -> str:
        return str(self.id)
