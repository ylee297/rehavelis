"""The DRAFT hip content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/hip/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/hip/versions/0.1.0/next"
SAFETY_KEYS = ["recent-injury", "sudden-pain-fever", "back-leg-symptoms", "age-under-18"]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("load_content", "hip", stdout=None)


def run(answers: dict[str, str], location="hip-outer"):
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


def test_lateral_hip_pattern():
    asked, end = run(
        {"hip-press": "pain", "hip-single-leg-stand": "pain", "hip-push-out": "no_pain"}
    )
    assert asked == ["hip-press", "hip-single-leg-stand", "hip-push-out"]
    assert end["outcome"] == "condition"
    assert end["title"] == "Pain on the outside of the hip"
    assert [e["key"] for e in end["exercises"]] == [
        "hip-static-abduction",
        "hip-bridge",
        "hip-squat",
    ]


def test_painless_press_ends_the_tests():
    asked, end = run({"hip-press": "no_pain"})
    assert asked == ["hip-press"]
    assert end["outcome"] == "inconclusive"


def test_groin_skips_the_tests():
    asked, end = run({}, "hip-groin")
    assert asked == []
    assert end["outcome"] == "inconclusive"


@pytest.mark.parametrize("key", SAFETY_KEYS)
def test_any_red_flag_stops(key):
    before = SAFETY_KEYS[: SAFETY_KEYS.index(key)]
    responses = [{"itemKey": k, "answer": "no"} for k in before]
    responses.append({"itemKey": key, "answer": "yes"})
    body = {"painLocation": "hip-outer", "responses": responses}
    assert Client().post(NEXT, body, "application/json").json()["type"] == "safety_stop"
