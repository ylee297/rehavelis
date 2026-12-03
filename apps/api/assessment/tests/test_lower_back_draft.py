"""The DRAFT lower back content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/lower-back/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/lower-back/versions/0.1.0/next"
SAFETY_KEYS = [
    "recent-injury",
    "cauda-equina-signs",
    "leg-symptoms",
    "infection-signs",
    "steroid-use",
    "multiple-joints",
    "weight-loss",
    "age-under-18",
]
TESTS = ["back-bend-forward-range", "back-side-bend-range", "back-bend-backward-range"]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("load_content", "lower-back", stdout=None)


def run(answers: dict[str, str], location="lower-back-middle"):
    """Answer every safety question "no" and each test from `answers`."""
    client, responses, asked, questions = Client(), [], [], []
    while True:
        step = client.post(
            NEXT, {"painLocation": location, "responses": responses}, "application/json"
        ).json()
        if step["type"] == "question":
            questions.append(step["key"])
            answer = "no"
        elif step["type"] == "test":
            asked.append(step["key"])
            answer = answers[step["key"]]
        else:
            return questions, asked, step
        responses.append({"itemKey": step["key"], "answer": answer})


def test_draft_version_is_current():
    data = Client().get("/api/v1/assessments/lower-back/current").json()
    assert data["version"] == "0.1.0"


def test_limited_movement_pattern():
    questions, asked, end = run(
        {
            "back-bend-forward-range": "cannot_move_fully",
            "back-side-bend-range": "pain",
            "back-bend-backward-range": "no_pain",
        }
    )
    assert questions == SAFETY_KEYS
    assert asked == TESTS
    assert end["outcome"] == "condition"
    assert end["title"] == "Low back pain with limited movement"
    # A short set of one to three exercises, never a multi-week program (D-92).
    assert [e["key"] for e in end["exercises"]] == [
        "back-knees-to-chest",
        "back-deep-abdominal-activation",
        "back-bridge",
    ]
    assert end["exercises"][0]["holdSeconds"] == 30


@pytest.mark.parametrize("location", ["lower-back-middle", "lower-back-side", "lower-back-buttock"])
def test_one_supporting_test_is_not_enough(location):
    _, _, end = run(
        {
            "back-bend-forward-range": "pain",
            "back-side-bend-range": "no_pain",
            "back-bend-backward-range": "not_sure",
        },
        location,
    )
    assert end["outcome"] == "inconclusive"


@pytest.mark.parametrize("key", SAFETY_KEYS)
def test_any_red_flag_stops(key):
    before = SAFETY_KEYS[: SAFETY_KEYS.index(key)]
    responses = [{"itemKey": k, "answer": "no"} for k in before]
    responses.append({"itemKey": key, "answer": "yes"})
    body = {"painLocation": "lower-back-middle", "responses": responses}
    assert Client().post(NEXT, body, "application/json").json()["type"] == "safety_stop"
