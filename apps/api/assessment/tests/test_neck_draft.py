"""The DRAFT neck content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/neck/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/neck/versions/0.1.0/next"
SAFETY_KEYS = [
    "recent-injury",
    "stroke-like-symptoms",
    "spinal-cord-signs",
    "arm-symptoms",
    "infection-signs",
    "multiple-joints",
    "weight-loss",
    "age-under-18",
]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("load_content", "neck", stdout=None)


def run(answers: dict[str, str], location="neck-back-middle"):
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
    data = Client().get("/api/v1/assessments/neck/current").json()
    assert data["version"] == "0.1.0"


def test_limited_movement_pattern():
    questions, asked, end = run(
        {
            "neck-turn-range": "cannot_move_fully",
            "neck-tilt-range": "pain",
            "neck-bend-range": "no_pain",
        }
    )
    assert questions == SAFETY_KEYS
    assert asked == ["neck-turn-range", "neck-tilt-range", "neck-bend-range"]
    assert end["outcome"] == "condition"
    assert end["title"] == "Neck pain with limited movement"
    # A short set of one to three exercises, never a multi-week program (D-92).
    assert [e["key"] for e in end["exercises"]] == [
        "neck-range-movements",
        "neck-chin-tuck",
        "neck-shoulder-shrug",
    ]
    assert end["exercises"][1]["holdSeconds"] == 5


@pytest.mark.parametrize("location", ["neck-back-middle", "neck-back-side", "neck-base"])
def test_one_supporting_test_is_not_enough(location):
    _, _, end = run(
        {"neck-turn-range": "pain", "neck-tilt-range": "no_pain", "neck-bend-range": "not_sure"},
        location,
    )
    assert end["outcome"] == "inconclusive"


def test_cannot_perform_does_not_count():
    _, _, end = run(
        {
            "neck-turn-range": "cannot_move_fully",
            "neck-tilt-range": "cannot_perform",
            "neck-bend-range": "pain",
        }
    )
    assert end["outcome"] == "condition"


@pytest.mark.parametrize("key", SAFETY_KEYS)
def test_any_red_flag_stops(key):
    # Earlier questions answered "no", this one "yes".
    before = SAFETY_KEYS[: SAFETY_KEYS.index(key)]
    responses = [{"itemKey": k, "answer": "no"} for k in before]
    responses.append({"itemKey": key, "answer": "yes"})
    body = {"painLocation": "neck-back-middle", "responses": responses}
    assert Client().post(NEXT, body, "application/json").json()["type"] == "safety_stop"
