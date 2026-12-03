"""The DRAFT shoulder content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/shoulder/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/shoulder/versions/0.5.0/next"
SAFETY_KEYS = [
    "recent-injury",
    "dislocation",
    "infection-signs",
    "lump-or-swelling",
    "multiple-joints",
    "age-under-18",
]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("seed_placeholder", stdout=None)
    call_command("load_content", "shoulder", stdout=None)


def run(answers: dict[str, str], location="shoulder-front"):
    """Answer every safety question "no" and each test from `answers`.

    Returns the tests that were asked and the final step.
    """
    client, responses, asked = Client(), [], []
    while True:
        step = client.post(
            NEXT, {"painLocation": location, "responses": responses}, "application/json"
        ).json()
        if step["type"] == "question":
            answer = "no"
        elif step["type"] == "test":
            asked.append(step["key"])
            answer = answers[step["key"]]
        else:
            return asked, step
        responses.append({"itemKey": step["key"], "answer": answer})


def test_draft_version_is_current():
    data = Client().get("/api/v1/assessments/shoulder/current").json()
    assert data["version"] == "0.5.0"


def test_tests_show_placeholder_drawings():
    client = Client()
    responses = [{"itemKey": key, "answer": "no"} for key in SAFETY_KEYS]
    step = client.post(
        NEXT, {"painLocation": "shoulder-front", "responses": responses}, "application/json"
    ).json()
    assert step["key"] == "outward-turn-range"
    assert step["imageUrl"] == "/media/placeholders/outward-turn-range.svg"
    assert step["videoUrl"] is None


def test_rotator_cuff_pattern():
    asked, end = run(
        {"outward-turn-range": "no_pain", "painful-arc": "pain", "resisted-outward-turn": "pain"}
    )
    # A normal outward turn drops the stiff shoulder group and skips its other tests.
    assert asked == ["outward-turn-range", "painful-arc", "resisted-outward-turn"]
    assert end["outcome"] == "condition"
    assert end["title"] == "Rotator cuff related shoulder pain"
    assert end["rehabilitationAvailable"] is True
    # A short set of one to three exercises, never a multi-week program (D-92).
    assert [e["key"] for e in end["exercises"]] == [
        "rc-isometric-side-press",
        "rc-supported-outward-rotation",
    ]
    assert end["exercises"][0]["imageUrl"] == "/media/placeholders/rc-isometric-side-press.svg"
    assert end["exercises"][0]["videoUrl"] is None
    assert end["exercises"][0]["sets"] == 3
    assert end["exercises"][0]["holdSeconds"] is None
    assert end["exercises"][1]["holdSeconds"] == 5
    assert end["exercises"][1]["frequency"] == "Every day"


def test_stiff_shoulder_pattern():
    asked, end = run(
        {
            "outward-turn-range": "cannot_move_fully",
            "painful-arc": "no_pain",
            "resisted-outward-turn": "no_pain",
            "overhead-lift-range": "cannot_move_fully",
            "hand-behind-back-range": "cannot_move_fully",
        }
    )
    assert end["outcome"] == "condition"
    assert end["title"] == "Stiff, painful shoulder"
    # A short set of one to three exercises, never a multi-week program (D-92).
    assert [e["key"] for e in end["exercises"]] == ["sps-pendulum", "sps-finger-walk"]


def test_both_patterns():
    asked, end = run(
        {
            "outward-turn-range": "cannot_move_fully",
            "painful-arc": "pain",
            "resisted-outward-turn": "pain",
            "overhead-lift-range": "cannot_move_fully",
            "hand-behind-back-range": "no_pain",
        }
    )
    assert end["outcome"] == "multiple"
    # Exercises come only with a single condition (D-39).
    assert end["exercises"] == []


@pytest.mark.parametrize(
    ("location", "outcome"), [("shoulder-front", "inconclusive"), ("shoulder-top", "elsewhere")]
)
def test_no_clear_pattern(location, outcome):
    _, end = run(
        {
            "outward-turn-range": "no_pain",
            "painful-arc": "pain",
            "resisted-outward-turn": "no_pain",
        },
        location,
    )
    assert end["outcome"] == outcome


def test_any_red_flag_stops():
    client = Client()
    responses = [{"itemKey": "recent-injury", "answer": "yes"}]
    body = {"painLocation": "shoulder-front", "responses": responses}
    assert client.post(NEXT, body, "application/json").json()["type"] == "safety_stop"


def test_refuses_outside_development(settings):
    settings.DEBUG = False
    settings.CONTENT_LOADING_ALLOWED = False
    from django.core.management.base import CommandError

    with pytest.raises(CommandError):
        call_command("load_content", "shoulder", stdout=None)
