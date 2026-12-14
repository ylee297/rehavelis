"""Saved results and account deletion (D-83). Every endpoint needs the login
session and, for changes, the CSRF token (D-79). Answers are never stored."""

from datetime import datetime
from typing import Literal
from uuid import UUID

from django.contrib.auth import logout
from ninja import Field, Router, Schema, Status
from ninja.security import SessionAuth

from assessment import engine
from assessment.api import ExerciseOut, ResponseIn
from core.i18n import request_language, text

from . import services
from .models import SavedResult

router = Router(tags=["accounts"], auth=SessionAuth())

Outcome = Literal["condition", "multiple", "elsewhere", "inconclusive"]


class SaveIn(Schema):
    region: str = Field(max_length=50)
    version: str = Field(max_length=20)
    painLocation: str = Field(max_length=100)
    responses: list[ResponseIn] = Field(max_length=200)
    consent: bool = False


class SavedSummaryOut(Schema):
    id: UUID
    regionName: str
    version: str
    savedAt: datetime
    outcome: Outcome
    title: str


class SavedResultOut(SavedSummaryOut):
    summary: str
    rehabilitationAvailable: bool
    exercises: list[ExerciseOut]
    versionDisabled: bool


class DeleteAccountIn(Schema):
    confirmation: Literal["delete"]


def _summary(saved: SavedResult, shown: dict) -> dict:
    version = saved.assessment_version
    return {
        "id": saved.id,
        "regionName": text(version.item.region, "name", request_language()),
        "version": version.version,
        "savedAt": saved.saved_at,
        "outcome": saved.outcome,
        "title": shown["title"],
    }


def _detail(saved: SavedResult) -> dict:
    shown = services.show_result(saved)
    return {
        **_summary(saved, shown),
        "summary": shown["summary"],
        "rehabilitationAvailable": shown["rehabilitationAvailable"],
        "exercises": shown["exercises"],
        "versionDisabled": services.assessment.is_disabled(saved.assessment_version),
    }


@router.post("/results", response={201: SavedResultOut})
def save_result(request, payload: SaveIn):
    """Save a completed result. The server recomputes it; the answers are discarded."""
    responses = [
        engine.Response(r.itemKey, r.answer, r.attributes or {}) for r in payload.responses
    ]
    saved = services.save_result(
        request.user,
        payload.region,
        payload.version,
        payload.painLocation,
        responses,
        payload.consent,
    )
    return Status(201, _detail(saved))


@router.get("/results", response=list[SavedSummaryOut])
def list_results(request):
    return [
        _summary(saved, services.show_result(saved))
        for saved in services.visible_results(request.user)
    ]


@router.get("/results/{result_id}", response=SavedResultOut)
def get_result(request, result_id: UUID):
    return _detail(services.get_result(request.user, result_id))


@router.delete("/results/{result_id}", response={204: None})
def delete_result(request, result_id: UUID):
    services.delete_result(request.user, result_id)
    return Status(204, None)


@router.delete("/account", response={204: None})
def delete_account(request, payload: DeleteAccountIn):
    """Delete the account and every saved result, then end the session."""
    services.delete_account(request.user)
    logout(request)
    return Status(204, None)
