"""The DRAFT knee content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/knee/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/knee/versions/0.1.0/next"
SAFETY_KEYS = [
    "recent-injury",
    "hot-swollen-knee",
    "locked-knee",
    "multiple-joints",
    "age-under-18",
]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("load_content", "knee", stdout=None)


def run(answers: dict[str, str], location="knee-front"):
    """Answer every safety question "no" and each test from `answers`."""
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


def test_patellofemoral_pattern():
    asked, end = run({"knee-squat": "pain", "knee-step-down": "pain", "knee-kneel": "no_pain"})
    assert asked == ["knee-squat", "knee-step-down", "knee-kneel"]
    assert end["outcome"] == "condition"
    assert end["title"] == "Pain at the front of the knee"
    assert [e["key"] for e in end["exercises"]] == [
        "knee-bridge",
        "knee-side-lying-hip-abduction",
        "knee-wall-squat",
    ]


def test_painless_squat_ends_the_tests():
    asked, end = run({"knee-squat": "no_pain"})
    assert asked == ["knee-squat"]
    assert end["outcome"] == "inconclusive"


@pytest.mark.parametrize("location", ["knee-below-kneecap", "knee-back"])
def test_other_locations_skip_the_tests(location):
    asked, end = run({}, location)
    assert asked == []
    assert end["outcome"] == "inconclusive"


@pytest.mark.parametrize("key", SAFETY_KEYS)
def test_any_red_flag_stops(key):
    before = SAFETY_KEYS[: SAFETY_KEYS.index(key)]
    responses = [{"itemKey": k, "answer": "no"} for k in before]
    responses.append({"itemKey": key, "answer": "yes"})
    body = {"painLocation": "knee-front", "responses": responses}
    assert Client().post(NEXT, body, "application/json").json()["type"] == "safety_stop"
