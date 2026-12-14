"""Assessment progression API (D-70). Stateless: nothing a user sends is stored (D-40)."""

from typing import Literal

from ninja import Field, Router, Schema

from core.i18n import request_language

from . import engine, services

router = Router(tags=["assessment"])


class OptionOut(Schema):
    key: str
    label: str


class RegionOut(Schema):
    key: str
    name: str


class CurrentOut(Schema):
    version: str
    # The language of the whole assessment: English when a translation is missing (D-98).
    language: Literal["en", "ko"]
    painLocations: list[OptionOut]


class ResponseIn(Schema):
    itemKey: str = Field(max_length=100)
    answer: str = Field(max_length=100)
    attributes: dict[str, str] | None = None


class NextIn(Schema):
    painLocation: str = Field(max_length=100)
    responses: list[ResponseIn] = Field(max_length=200)


class QuestionOut(Schema):
    type: Literal["question"]
    key: str
    text: str
    options: list[OptionOut]


class TestOut(Schema):
    type: Literal["test"]
    key: str
    title: str
    instructions: str
    videoUrl: str | None
    imageUrl: str | None
    options: list[OptionOut]
    hardToDoAlone: bool


class ExerciseOut(Schema):
    key: str
    title: str
    instructions: str
    imageUrl: str | None
    videoUrl: str | None
    sets: int | None
    repetitions: str | None
    frequency: str | None
    holdSeconds: int | None


class ResultOut(Schema):
    type: Literal["result"]
    outcome: Literal["condition", "multiple", "elsewhere", "inconclusive"]
    title: str
    summary: str
    limitations: list[str]
    rehabilitationAvailable: bool
    # Only for a single supported condition (D-39).
    exercises: list[ExerciseOut]


class SafetyStopOut(Schema):
    type: Literal["safety_stop"]
    message: str
    guidance: str


@router.get("/regions", response=list[RegionOut])
def regions(request):
    """Body regions that can be assessed now. The body map shows only these."""
    return services.assessable_regions(request_language())


@router.get("/assessments/{region}/current", response=CurrentOut)
def current(request, region: str):
    """The published assessment version and its selectable pain locations."""
    version = services.current_version(region)
    snapshot = services.build_snapshot(version, request_language())
    return {
        "version": version.version,
        "language": snapshot.language,
        "painLocations": [_option(o) for o in snapshot.pain_locations],
    }


def _option(option: engine.Option) -> dict[str, str]:
    return {"key": option.key, "label": option.label}


@router.post(
    "/assessments/{region}/versions/{version}/next",
    response=QuestionOut | TestOut | ResultOut | SafetyStopOut,
)
def next_step(request, region: str, version: str, payload: NextIn):
    """Exactly one next step for the responses so far, from the pinned version."""
    snapshot = services.build_snapshot(services.pinned_version(region, version), request_language())
    responses = [
        engine.Response(r.itemKey, r.answer, r.attributes or {}) for r in payload.responses
    ]
    return engine.next_step(snapshot, payload.painLocation, responses)
