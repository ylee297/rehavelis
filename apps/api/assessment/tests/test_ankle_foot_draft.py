"""The DRAFT ankle and foot content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/ankle-foot/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/ankle-foot/versions/0.1.0/next"
SAFETY_KEYS = ["recent-injury", "nerve-symptoms", "inflammatory-signs", "age-under-18"]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("load_content", "ankle-foot", stdout=None)


def run(answers: dict[str, str], location="foot-heel"):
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


def test_heel_pain_pattern():
    asked, end = run(
        {"foot-heel-press": "pain", "foot-big-toe-lift": "no_pain", "foot-first-steps": "pain"}
    )
    assert asked == ["foot-heel-press", "foot-big-toe-lift", "foot-first-steps"]
    assert end["outcome"] == "condition"
    assert end["title"] == "Pain under the heel"
    assert [e["key"] for e in end["exercises"]] == [
        "foot-plantar-fascia-stretch",
        "foot-calf-stretch",
        "foot-heel-raise",
    ]


def test_back_of_the_ankle_skips_the_tests():
    asked, end = run({}, "ankle-back")
    assert asked == []
    assert end["outcome"] == "inconclusive"


@pytest.mark.parametrize("key", SAFETY_KEYS)
def test_any_red_flag_stops(key):
    before = SAFETY_KEYS[: SAFETY_KEYS.index(key)]
    responses = [{"itemKey": k, "answer": "no"} for k in before]
    responses.append({"itemKey": key, "answer": "yes"})
    body = {"painLocation": "foot-heel", "responses": responses}
    assert Client().post(NEXT, body, "application/json").json()["type"] == "safety_stop"
