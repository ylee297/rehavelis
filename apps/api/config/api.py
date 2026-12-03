"""Root of the REST API (Django Ninja, D-72). Mounted at /api/v1/."""

import logging

from django.conf import settings
from ninja import NinjaAPI
from ninja.errors import AuthenticationError, HttpError, ValidationError

from accounts import services as accounts
from accounts.api import router as accounts_router
from assessment import engine, services
from assessment.api import router as assessment_router
from content import services as content
from content.api import router as content_router
from core.api import router as core_router
from core.problems import problem

logger = logging.getLogger(__name__)

api = NinjaAPI(title="Rehavelis API", version="0.1.0")

api.add_router("/", core_router)
api.add_router("/", assessment_router)
if settings.ACCOUNTS_ENABLED:
    # Saved results need login, which can be switched off per environment (D-95).
    api.add_router("/", accounts_router)
api.add_router("/", content_router)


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


@api.exception_handler(AuthenticationError)
def not_authenticated(request, exc):
    return problem(401, "not_authenticated", "Log in to continue.")


@api.exception_handler(HttpError)
def http_error(request, exc):
    # Raised by session auth when the CSRF token is missing or wrong.
    if exc.status_code == 403:
        return problem(403, "forbidden", "The request was refused.")
    return problem(exc.status_code, "error", "The request could not be completed.")


@api.exception_handler(services.NotSaveable)
def not_saveable(request, exc):
    return problem(422, "not_saveable", "Only a completed assessment result can be saved.")


@api.exception_handler(accounts.ConsentRequired)
def consent_required(request, exc):
    return problem(409, "consent_required", "Agree to saving results first.")


@api.exception_handler(accounts.ResultNotFound)
def result_not_found(request, exc):
    return problem(404, "result_not_found", "Result not found.")


@api.exception_handler(accounts.StaffAccount)
def staff_account(request, exc):
    return problem(403, "staff_account", "Staff accounts are managed by an administrator.")


@api.exception_handler(content.PageNotFound)
def page_not_found(request, exc):
    return problem(404, "page_not_found", "Page not found.")
