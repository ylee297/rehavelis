"""Saved results and account deletion (D-52, D-53, D-83) against the PLACEHOLDER seed."""

from datetime import timedelta

import pytest
from django.contrib.auth.models import User
from django.core.management import call_command
from django.test import Client
from django.utils import timezone

from accounts.models import ResultConsent, SavedResult
from assessment.models import AssessmentVersion
from core.versioning import VersionStatus

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/shoulder/versions/0.1.0/next"
RESULTS = "/api/v1/results"


@pytest.fixture(autouse=True)
def seed():
    call_command("seed_placeholder", stdout=None)


def walk(painful: set[str], location: str = "shoulder-front") -> list[dict]:
    """Responses that finish the placeholder assessment with pain on the given tests."""
    client = Client()
    responses: list[dict] = []
    while True:
        step = client.post(
            NEXT, {"painLocation": location, "responses": responses}, "application/json"
        ).json()
        if step["type"] not in ("question", "test"):
            return responses
        if step["type"] == "question":
            answer = "no"
        elif step["hardToDoAlone"]:
            answer = "not_performed"
        else:
            answer = "pain" if step["key"] in painful else "no_pain"
        responses.append({"itemKey": step["key"], "answer": answer})


def body(responses, consent=False, location="shoulder-front"):
    return {
        "region": "shoulder",
        "version": "0.1.0",
        "painLocation": location,
        "responses": responses,
        "consent": consent,
    }


def login(email="user@example.org", **extra) -> tuple[Client, dict, User]:
    """A logged-in browser that enforces CSRF, plus the CSRF header."""
    user = User.objects.create_user(email, email, "a-long-password", **extra)
    client = Client(enforce_csrf_checks=True)
    client.force_login(user)
    client.get("/api/auth/browser/v1/config")
    return client, {"HTTP_X_CSRFTOKEN": client.cookies["csrftoken"].value}, user


def save(client, csrf, data):
    return client.post(RESULTS, data, "application/json", **csrf)


@pytest.fixture
def condition_a():
    return walk({"placeholder-test-a", "placeholder-test-b"})


def test_login_is_required():
    response = Client().get(RESULTS)
    assert response.status_code == 401
    assert response.json()["code"] == "not_authenticated"


def test_csrf_token_is_required(condition_a):
    client, _, _ = login()
    assert client.post(RESULTS, body(condition_a, True), "application/json").status_code == 403
    assert not SavedResult.objects.exists()


def test_first_save_asks_for_consent(condition_a):
    client, csrf, user = login()
    response = save(client, csrf, body(condition_a))
    assert response.status_code == 409
    assert response.json()["code"] == "consent_required"
    assert not SavedResult.objects.exists()

    assert save(client, csrf, body(condition_a, consent=True)).status_code == 201
    assert ResultConsent.objects.filter(user=user).exists()
    # Consent is asked once.
    assert save(client, csrf, body(condition_a)).status_code == 201
    assert SavedResult.objects.filter(user=user).count() == 2


def test_saved_result_keeps_references_only(condition_a):
    client, csrf, _ = login()
    response = save(client, csrf, body(condition_a, consent=True))
    data = response.json()
    assert data["outcome"] == "condition"
    assert data["title"] == "Placeholder condition A"
    assert data["regionName"] == "Shoulder"
    assert data["version"] == "0.1.0"
    assert data["rehabilitationAvailable"] is True
    assert data["versionDisabled"] is False
    # Answers are not stored, so limitations are not shown again (D-83).
    assert "limitations" not in data

    saved = SavedResult.objects.get()
    assert saved.pain_location.key == "shoulder-front"
    assert list(saved.conditions.values_list("key", flat=True)) == ["placeholder-condition-a"]
    field_names = {f.name for f in SavedResult._meta.get_fields()}
    assert not field_names & {"responses", "answers"}


def test_multiple_outcome_is_shown_again():
    responses = walk({"placeholder-test-a", "placeholder-test-b", "placeholder-test-c"})
    client, csrf, _ = login()
    saved = save(client, csrf, body(responses, consent=True)).json()
    assert saved["outcome"] == "multiple"
    detail = client.get(f"{RESULTS}/{saved['id']}").json()
    assert "Placeholder condition A, Placeholder condition B" in detail["summary"]


@pytest.mark.parametrize(
    "responses",
    [
        # Unfinished assessment.
        [{"itemKey": "placeholder-safety-1", "answer": "no"}],
        # Safety stop (D-83: not saveable).
        [
            {"itemKey": "placeholder-safety-1", "answer": "no"},
            {"itemKey": "placeholder-safety-2", "answer": "yes"},
        ],
    ],
)
def test_only_completed_results_can_be_saved(responses):
    client, csrf, _ = login()
    response = save(client, csrf, body(responses, consent=True))
    assert response.status_code == 422
    assert response.json()["code"] == "not_saveable"
    assert not SavedResult.objects.exists()


def test_forged_responses_are_rejected():
    client, csrf, _ = login()
    forged = [{"itemKey": "placeholder-test-a", "answer": "pain"}]
    response = save(client, csrf, body(forged, consent=True))
    assert response.status_code == 422
    assert response.json()["code"] == "invalid_responses"


def test_results_are_private(condition_a):
    owner, csrf, _ = login()
    result_id = save(owner, csrf, body(condition_a, consent=True)).json()["id"]

    other, other_csrf, _ = login("other@example.org")
    assert other.get(RESULTS).json() == []
    assert other.get(f"{RESULTS}/{result_id}").status_code == 404
    assert other.delete(f"{RESULTS}/{result_id}", **other_csrf).status_code == 404
    assert SavedResult.objects.filter(pk=result_id).exists()


def test_list_and_delete(condition_a):
    client, csrf, _ = login()
    result_id = save(client, csrf, body(condition_a, consent=True)).json()["id"]
    listed = client.get(RESULTS).json()
    assert [item["id"] for item in listed] == [result_id]
    assert listed[0]["title"] == "Placeholder condition A"

    assert client.delete(f"{RESULTS}/{result_id}", **csrf).status_code == 204
    assert client.get(f"{RESULTS}/{result_id}").status_code == 404


def test_results_expire_after_one_year(condition_a):
    client, csrf, _ = login()
    result_id = save(client, csrf, body(condition_a, consent=True)).json()["id"]
    SavedResult.objects.update(saved_at=timezone.now() - timedelta(days=366))

    assert client.get(RESULTS).json() == []
    assert client.get(f"{RESULTS}/{result_id}").status_code == 404
    call_command("purge_expired_results", stdout=None)
    assert not SavedResult.objects.exists()


def test_disabled_version_shows_a_notice(condition_a):
    client, csrf, _ = login()
    result_id = save(client, csrf, body(condition_a, consent=True)).json()["id"]
    version = AssessmentVersion.objects.get()
    version.status = VersionStatus.DISABLED
    version.save()

    detail = client.get(f"{RESULTS}/{result_id}").json()
    assert detail["versionDisabled"] is True
    assert detail["title"] == "Placeholder condition A"


def test_delete_account(condition_a):
    client, csrf, user = login()
    save(client, csrf, body(condition_a, consent=True))

    wrong = client.delete("/api/v1/account", {"confirmation": "yes"}, "application/json", **csrf)
    assert wrong.status_code == 422
    assert User.objects.filter(pk=user.pk).exists()

    response = client.delete(
        "/api/v1/account", {"confirmation": "delete"}, "application/json", **csrf
    )
    assert response.status_code == 204
    assert not User.objects.filter(pk=user.pk).exists()
    assert not SavedResult.objects.exists()
    assert not ResultConsent.objects.exists()
    assert client.get(RESULTS).status_code == 401


def test_staff_cannot_delete_their_account_here():
    client, csrf, user = login("staff@example.org", is_staff=True)
    response = client.delete(
        "/api/v1/account", {"confirmation": "delete"}, "application/json", **csrf
    )
    assert response.status_code == 403
    assert response.json()["code"] == "staff_account"
    assert User.objects.filter(pk=user.pk).exists()
