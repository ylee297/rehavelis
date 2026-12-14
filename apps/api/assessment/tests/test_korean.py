"""Korean content (D-97, D-98): one language per assessment or page, chosen by Accept-Language."""

import json
import re
import shutil

import pytest
from django.core import mail
from django.core.cache import cache
from django.test import Client

from anatomy.models import PainLocation
from assessment import content_loader
from clinical_knowledge.models import ObservationType

pytestmark = pytest.mark.django_db

KO = {"HTTP_ACCEPT_LANGUAGE": "ko"}


def ko(text: str) -> str:
    return f"KO {text}"


def translate(data: dict) -> None:
    """Give every user-facing text in a region file a Korean twin."""

    def twin(item: dict, *names: str) -> None:
        for name in names:
            if item.get(name):
                item[f"{name}Ko"] = ko(item[name])

    twin(data["region"], "name")
    for region in data["otherRegions"]:
        twin(region, "name")
    for location in data["painLocations"]:
        twin(location, "label")
    for media in data["media"]:
        twin(media, "altText")
    for question in data["safetyQuestions"]:
        twin(question, "text")
        for option in question["options"]:
            twin(option, "label")
    for condition in data["conditions"]:
        twin(condition, "displayName", "description")
    for test in data["tests"]:
        twin(test, "title", "instructions")
    for link in data["alternativeLinks"]:
        twin(link, "note")
    for exercise in data["exercises"]:
        twin(exercise, "title", "instructions", "repetitions", "frequency")
    for text in data["resultTexts"].values():
        twin(text, "title", "text")
    for page in data["pages"]:
        twin(page, "title", "summary")
        page["sectionsKo"] = [
            {"heading": ko(s["heading"]), "paragraphs": [ko(p) for p in s["paragraphs"]]}
            for s in page["sections"]
        ]


@pytest.fixture
def files(settings, tmp_path, monkeypatch):
    """A writable copy of content_files/ with the shoulder fully translated."""
    settings.DEBUG = True
    copy = tmp_path / "content_files"
    shutil.copytree(content_loader.CONTENT_DIR, copy)
    monkeypatch.setattr(content_loader, "CONTENT_DIR", copy)

    observations = json.loads((copy / "observations.json").read_text())
    for observation in observations:
        observation["labelKo"] = ko(observation["label"])
    (copy / "observations.json").write_text(json.dumps(observations))
    return copy


def load(files, change=None):
    path = files / "regions" / "shoulder.json"
    data = json.loads(path.read_text())
    translate(data)
    if change:
        change(data)
    path.write_text(json.dumps(data))
    content_loader.load_region("shoulder")
    return data


def test_complete_translation_is_served_in_korean(files):
    data = load(files)
    current = Client().get("/api/v1/assessments/shoulder/current", **KO).json()
    assert current["language"] == "ko"
    assert {o["label"] for o in current["painLocations"]} == {
        ko(p["label"]) for p in data["painLocations"]
    }

    step = (
        Client()
        .post(
            f"/api/v1/assessments/shoulder/versions/{current['version']}/next",
            {"painLocation": data["painLocations"][0]["key"], "responses": []},
            content_type="application/json",
            **KO,
        )
        .json()
    )
    assert step["text"] == ko(data["safetyQuestions"][0]["text"])
    assert all(o["label"].startswith("KO ") for o in step["options"])


def test_english_is_the_default(files):
    load(files)
    current = Client().get("/api/v1/assessments/shoulder/current").json()
    assert current["language"] == "en"
    assert not any(o["label"].startswith("KO ") for o in current["painLocations"])


def test_one_missing_text_keeps_the_whole_assessment_in_english(files):
    data = load(files, lambda d: d["tests"][0].pop("instructionsKo"))
    current = Client().get("/api/v1/assessments/shoulder/current", **KO).json()
    assert current["language"] == "en"
    assert {o["label"] for o in current["painLocations"]} == {
        p["label"] for p in data["painLocations"]
    }


def test_safety_stop_is_in_korean(files):
    data = load(files)
    question = data["safetyQuestions"][0]
    step = (
        Client()
        .post(
            f"/api/v1/assessments/shoulder/versions/{data['assessmentVersion']}/next",
            {
                "painLocation": data["painLocations"][0]["key"],
                "responses": [{"itemKey": question["key"], "answer": question["stopOn"]}],
            },
            content_type="application/json",
            **KO,
        )
        .json()
    )
    assert step["type"] == "safety_stop"
    assert step["message"] == ko(data["resultTexts"]["safety_stop"]["title"])


def test_pages_fall_back_one_page_at_a_time(files):
    data = load(files, lambda d: d["pages"][0].pop("sectionsKo"))
    pages = {p["key"]: p for p in Client().get("/api/v1/public/pages", **KO).json()}
    untranslated, translated = data["pages"][0], data["pages"][1]
    assert pages[untranslated["key"]]["language"] == "en"
    assert pages[untranslated["key"]]["title"] == untranslated["title"]
    assert pages[translated["key"]]["language"] == "ko"

    page = Client().get(f"/api/v1/public/pages/{translated['key']}", **KO).json()
    assert page["title"] == ko(translated["title"])
    assert page["sections"][0]["heading"] == ko(translated["sections"][0]["heading"])


def test_region_names_are_translated(files):
    data = load(files)
    regions = Client().get("/api/v1/regions", **KO).json()
    assert regions == [{"key": "shoulder", "name": ko(data["region"]["name"])}]


def test_korean_labels_can_be_added_in_place(files):
    """Unversioned labels change no behavior, so their Korean text is updated in place."""
    path = files / "regions" / "shoulder.json"
    content_loader.load_region("shoulder")
    assert PainLocation.objects.exclude(label_ko="").count() == 0

    data = json.loads(path.read_text())
    for location in data["painLocations"]:
        location["labelKo"] = ko(location["label"])
    path.write_text(json.dumps(data))
    report = content_loader.load_region("shoulder")
    assert any(entry.endswith("(Korean)") for entry in report.updated)
    assert PainLocation.objects.exclude(label_ko="").count() == len(data["painLocations"])
    assert ObservationType.objects.exclude(label_ko="").exists()


def test_korean_text_in_a_published_version_needs_a_new_version(files):
    content_loader.load_region("shoulder")
    path = files / "regions" / "shoulder.json"
    data = json.loads(path.read_text())
    data["conditions"][0]["descriptionKo"] = "설명"
    path.write_text(json.dumps(data))
    with pytest.raises(content_loader.ContentFileError, match="Raise its version"):
        content_loader.load_region("shoulder")


def test_engine_sentences_follow_the_language():
    from assessment import engine

    snapshot = engine.Snapshot(
        version="1.0.0",
        pain_locations=(),
        questions={},
        tests={"t": engine.Test("t", "팔 들기", "", None, False)},
        test_options=(),
        steps=(),
        rules=(),
        conditions={},
        location_links={},
        alternative_links={},
        exercises={},
        safety_rules=(),
        result_texts={},
        max_tests=1,
        language="ko",
    )
    notes = engine._limitations(snapshot, [engine.Response("t", engine.NOT_PERFORMED)])
    assert notes == ["하지 않은 검사: 팔 들기. 전문가에게 확인받는 것을 권합니다."]


def test_email_links_use_the_request_locale():
    cache.clear()
    browser = Client(enforce_csrf_checks=True)
    browser.get("/api/auth/browser/v1/config", **KO)
    browser.post(
        "/api/auth/browser/v1/auth/signup",
        {"email": "user@example.com", "password": "a-long-test-password-1"},
        content_type="application/json",
        HTTP_X_CSRFTOKEN=browser.cookies["csrftoken"].value,
        **KO,
    )
    assert len(mail.outbox) == 1
    assert re.search(r"/ko/account/verify-email/\?key=", mail.outbox[0].body)
