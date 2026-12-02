"""API tests against the PLACEHOLDER seed content (D-70)."""

import pytest
from django.core.management import call_command

from assessment.models import AssessmentVersion
from core.versioning import VersionStatus

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/shoulder/versions/{}/next"


@pytest.fixture(autouse=True)
def seed():
    call_command("seed_placeholder", stdout=None)


def post(client, body, version="0.1.0"):
    return client.post(NEXT.format(version), body, content_type="application/json")


def test_current(client):
    body = client.get("/api/v1/assessments/shoulder/current").json()
    assert body["version"] == "0.1.0"
    assert body["painLocations"][0] == {"key": "shoulder-front", "label": "Front of the shoulder"}


def test_unknown_region(client):
    response = client.get("/api/v1/assessments/knee/current")
    assert response.status_code == 404
    assert response.json()["code"] == "assessment_not_found"
    assert response["Content-Type"] == "application/problem+json"


def test_full_flow_to_condition_result(client):
    responses = []
    step = post(client, {"painLocation": "shoulder-front", "responses": responses}).json()
    while step["type"] in ("question", "test"):
        if step["type"] == "question":
            answer = "no"
        elif step["hardToDoAlone"]:
            answer = "not_performed"
        else:
            answer = (
                "pain"
                if step["key"] in ("placeholder-test-a", "placeholder-test-b")
                else ("no_pain")
            )
        responses.append({"itemKey": step["key"], "answer": answer})
        step = post(client, {"painLocation": "shoulder-front", "responses": responses}).json()

    assert step["type"] == "result"
    assert step["outcome"] == "condition"
    assert step["title"] == "Placeholder condition A"
    assert step["rehabilitationAvailable"] is True
    assert "Movement test D (placeholder) was not performed." in step["limitations"][0]


def test_safety_stop(client):
    body = {
        "painLocation": "shoulder-front",
        "responses": [
            {"itemKey": "placeholder-safety-1", "answer": "no"},
            {"itemKey": "placeholder-safety-2", "answer": "yes"},
        ],
    }
    assert post(client, body).json()["type"] == "safety_stop"


def test_invalid_responses_do_not_echo_answers(client):
    body = {
        "painLocation": "shoulder-front",
        "responses": [{"itemKey": "placeholder-safety-1", "answer": "secret-answer"}],
    }
    response = post(client, body)
    assert response.status_code == 422
    assert response.json()["code"] == "invalid_responses"
    assert b"secret-answer" not in response.content


def test_malformed_body(client):
    response = post(client, {"painLocation": "shoulder-front"})
    assert response.status_code == 422
    assert response.json()["code"] == "invalid_responses"


def test_disabled_version(client):
    version = AssessmentVersion.objects.get()
    version.status = VersionStatus.DISABLED
    version.save()
    response = post(client, {"painLocation": "shoulder-front", "responses": []})
    assert response.status_code == 410
    assert response.json()["code"] == "version_disabled"


def test_archived_version_continues(client):
    version = AssessmentVersion.objects.get()
    version.status = VersionStatus.ARCHIVED
    version.save()
    assert post(client, {"painLocation": "shoulder-front", "responses": []}).status_code == 200


def test_unknown_version(client):
    assert post(client, {"painLocation": "x", "responses": []}, version="9.9.9").status_code == 404
    assert post(client, {"painLocation": "x", "responses": []}, version="abc").status_code == 404


def test_regions(client):
    assert client.get("/api/v1/regions").json() == [{"key": "shoulder", "name": "Shoulder"}]


def test_disabled_region_is_not_offered(client):
    version = AssessmentVersion.objects.get()
    version.status = VersionStatus.DISABLED
    version.save()
    assert client.get("/api/v1/regions").json() == []
