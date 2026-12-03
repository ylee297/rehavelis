"""The DRAFT wrist and hand content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/wrist-hand/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/wrist-hand/versions/0.1.0/next"
SAFETY_KEYS = ["recent-injury", "nerve-symptoms", "inflammatory-signs", "age-under-18"]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("load_content", "wrist-hand", stdout=None)


def run(answers: dict[str, str], location="wrist-thumb-side"):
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


def test_de_quervain_pattern():
    asked, end = run(
        {"wrist-thumb-lift": "pain", "wrist-fist-bend": "pain", "wrist-press": "not_sure"}
    )
    assert asked == ["wrist-thumb-lift", "wrist-fist-bend", "wrist-press"]
    assert end["outcome"] == "condition"
    assert end["title"] == "Pain on the thumb side of the wrist"
    assert [e["key"] for e in end["exercises"]] == ["wrist-thumb-isometric", "wrist-thumb-glide"]


def test_other_part_of_the_hand_skips_the_tests():
    asked, end = run({}, "wrist-hand-other")
    assert asked == []
    assert end["outcome"] == "inconclusive"


@pytest.mark.parametrize("key", SAFETY_KEYS)
def test_any_red_flag_stops(key):
    before = SAFETY_KEYS[: SAFETY_KEYS.index(key)]
    responses = [{"itemKey": k, "answer": "no"} for k in before]
    responses.append({"itemKey": key, "answer": "yes"})
    body = {"painLocation": "wrist-thumb-side", "responses": responses}
    assert Client().post(NEXT, body, "application/json").json()["type"] == "safety_stop"
