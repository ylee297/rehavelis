"""Saved results and account deletion for logged-in users (D-52, D-53, D-83)."""

from __future__ import annotations

from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from assessment import engine
from assessment import services as assessment
from clinical_knowledge.models import Condition
from core.i18n import request_language

from .models import RETENTION_DAYS, ResultConsent, SavedResult


class ConsentRequired(Exception):
    pass


class ResultNotFound(Exception):
    pass


class StaffAccount(Exception):
    """Staff accounts are managed in Django Admin, not through the app (D-81)."""


def _cutoff():
    return timezone.now() - timedelta(days=RETENTION_DAYS)


def visible_results(user):
    """The user's results that are still within the retention period."""
    return SavedResult.objects.filter(user=user, saved_at__gt=_cutoff()).select_related(
        "assessment_version__item__region", "pain_location"
    )


@transaction.atomic
def save_result(
    user,
    region: str,
    version: str,
    pain_location: str,
    responses: list[engine.Response],
    consent: bool,
) -> SavedResult:
    """Recompute the result on the server and store only references to it (D-83)."""
    found, outcome, supported = assessment.completed_result(
        region, version, pain_location, responses
    )
    if not ResultConsent.objects.filter(user=user).exists():
        if not consent:
            raise ConsentRequired
        ResultConsent.objects.create(user=user)

    saved = SavedResult.objects.create(
        user=user,
        assessment_version=found,
        pain_location=found.pain_locations.get(key=pain_location),
        outcome=outcome,
    )
    saved.conditions.set(Condition.objects.filter(key__in=supported))
    return saved


def get_result(user, result_id) -> SavedResult:
    found = visible_results(user).filter(pk=result_id).first()
    if found is None:
        raise ResultNotFound
    return found


def show_result(saved: SavedResult) -> dict:
    """The saved result in the request's language (D-98)."""
    return assessment.show_saved_result(
        saved.assessment_version,
        saved.pain_location.key,
        set(saved.conditions.values_list("key", flat=True)),
        request_language(),
    )


def delete_result(user, result_id) -> None:
    deleted, _ = visible_results(user).filter(pk=result_id).delete()
    if not deleted:
        raise ResultNotFound


def delete_account(user) -> None:
    """Delete the user and, through the database, every saved result and consent record."""
    if user.is_staff or user.is_superuser:
        raise StaffAccount
    user.delete()


def purge_expired() -> int:
    deleted, _ = SavedResult.objects.filter(saved_at__lte=_cutoff()).delete()
    return deleted
