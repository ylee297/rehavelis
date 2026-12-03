"""Loading region content from content_files/ (D-91)."""

import json
import shutil

import pytest
from django.core.management import CommandError, call_command
from django.test import Client

from assessment import content_loader
from assessment.models import AssessmentVersion
from clinical_knowledge.models import ConditionVersion, EvidenceSource
from core.versioning import VersionStatus

pytestmark = pytest.mark.django_db


@pytest.fixture
def files(settings, tmp_path, monkeypatch):
    """A writable copy of content_files/."""
    settings.DEBUG = True
    copy = tmp_path / "content_files"
    shutil.copytree(content_loader.CONTENT_DIR, copy)
    monkeypatch.setattr(content_loader, "CONTENT_DIR", copy)
    return copy


def edit_region(files, change):
    path = files / "regions" / "shoulder.json"
    data = json.loads(path.read_text())
    change(data)
    path.write_text(json.dumps(data))


def test_loads_into_an_empty_database(files):
    call_command("load_content", "shoulder", stdout=None)
    current = Client().get("/api/v1/assessments/shoulder/current").json()
    assert current["version"] == "0.5.0"
    assert EvidenceSource.objects.count() == 17
    assert len(Client().get("/api/v1/public/pages").json()) == 3


def test_loading_twice_changes_nothing(files):
    call_command("load_content", "shoulder", stdout=None)
    count = ConditionVersion.objects.count()
    report = content_loader.load_region("shoulder")
    assert report.created == [] and report.updated == []
    assert ConditionVersion.objects.count() == count


def test_changed_text_with_the_same_version_is_refused(files):
    call_command("load_content", "shoulder", stdout=None)
    edit_region(files, lambda d: d["conditions"][0].update(description="Changed."))
    with pytest.raises(CommandError, match="Raise its version"):
        call_command("load_content", "shoulder", stdout=None)
    assert not ConditionVersion.objects.filter(description="Changed.").exists()


def test_a_raised_version_is_published_and_replaces_the_old_one(files):
    call_command("load_content", "shoulder", stdout=None)

    def change(data):
        data["conditions"][0].update(description="Changed.", version="0.2.0")
        data["assessmentVersion"] = "0.6.0"

    edit_region(files, change)
    call_command("load_content", "shoulder", stdout=None)
    assert Client().get("/api/v1/assessments/shoulder/current").json()["version"] == "0.6.0"
    old = AssessmentVersion.objects.get(minor=5)
    assert old.status == VersionStatus.ARCHIVED


def test_unknown_references_are_listed_and_nothing_is_loaded(files):
    edit_region(files, lambda d: d["rules"][0].update(test="no-such-test"))
    with pytest.raises(CommandError, match="no-such-test"):
        call_command("load_content", "shoulder", stdout=None)
    assert not AssessmentVersion.objects.exists()
    assert not EvidenceSource.objects.exists()


def test_refuses_outside_development(settings):
    settings.DEBUG = False
    with pytest.raises(CommandError):
        call_command("load_content", "shoulder", stdout=None)


def test_an_emergency_question_shows_the_urgent_text(files):
    """A safety question marked "emergency" ends with its own stop text (D-94)."""

    def change(data):
        data["safetyQuestions"][0]["stopUrgency"] = "emergency"
        data["resultTexts"]["emergency"] = {"title": "Get urgent care", "text": "Call now."}

    edit_region(files, change)
    call_command("load_content", "shoulder", stdout=None)
    key = json.loads((files / "regions" / "shoulder.json").read_text())["safetyQuestions"][0]["key"]
    step = (
        Client()
        .post(
            "/api/v1/assessments/shoulder/versions/0.5.0/next",
            {"painLocation": "shoulder-front", "responses": [{"itemKey": key, "answer": "yes"}]},
            "application/json",
        )
        .json()
    )
    assert step == {"type": "safety_stop", "message": "Get urgent care", "guidance": "Call now."}


def test_an_emergency_question_needs_the_urgent_text(files):
    edit_region(files, lambda d: d["safetyQuestions"][0].update(stopUrgency="emergency"))
    with pytest.raises(CommandError, match="emergency"):
        call_command("load_content", "shoulder", stdout=None)
