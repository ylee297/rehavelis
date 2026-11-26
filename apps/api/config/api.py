"""Root of the REST API (Django Ninja, D-72). Mounted at /api/v1/."""

import logging

from ninja import NinjaAPI
from ninja.errors import ValidationError

from assessment import engine, services
from assessment.api import router as assessment_router
from core.api import router as core_router
from core.problems import problem

logger = logging.getLogger(__name__)

api = NinjaAPI(title="Rehavelis API", version="0.1.0")

api.add_router("/", core_router)
api.add_router("/", assessment_router)


# Errors follow D-70. Bodies and logs never include user answers.


@api.exception_handler(services.AssessmentNotFound)
def assessment_not_found(request, exc):
    return problem(404, "assessment_not_found", "Assessment not found.")


@api.exception_handler(services.VersionDisabled)
def version_disabled(request, exc):
    return problem(410, "version_disabled", "This assessment version is no longer available.")


@api.exception_handler(engine.InvalidResponses)
def invalid_responses(request, exc):
    return problem(422, "invalid_responses", "The responses do not match this assessment.")


@api.exception_handler(ValidationError)
def invalid_request(request, exc):
    return problem(422, "invalid_responses", "The request is not valid.")


@api.exception_handler(services.ContentError)
def content_error(request, exc):
    # Message names content items only, never user input.
    logger.error("Assessment content error: %s", exc)
    return problem(500, "server_error", "The assessment content is not available.")
