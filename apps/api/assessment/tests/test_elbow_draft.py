"""The DRAFT elbow content (dev only) runs through the engine as the rule notes describe.

Walk-throughs from content/elbow/rules/README.md. This checks the data and
wiring only; it says nothing about clinical correctness (not reviewed, T-06).
"""

import pytest
from django.core.management import call_command
from django.test import Client

pytestmark = pytest.mark.django_db

NEXT = "/api/v1/assessments/elbow/versions/0.1.0/next"
SAFETY_KEYS = [
    "recent-injury",
    "hot-swollen-elbow",
    "cannot-move-elbow",
    "nerve-symptoms",
    "age-under-18",
]


@pytest.fixture(autouse=True)
def seed(settings):
    settings.DEBUG = True
    call_command("load_content", "elbow", stdout=None)


def run(answers: dict[str, str], location="elbow-outer"):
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


def test_tennis_elbow_pattern():
    asked, end = run(
        {
            "elbow-resisted-wrist-lift": "pain",
            "elbow-press": "pain",
            "elbow-wrist-stretch": "no_pain",
        }
    )
    assert asked == ["elbow-resisted-wrist-lift", "elbow-press", "elbow-wrist-stretch"]
    assert end["outcome"] == "condition"
    assert end["title"] == "Pain on the outside of the elbow"
    assert [e["key"] for e in end["exercises"]] == [
        "elbow-isometric-wrist-lift",
        "elbow-wrist-lowering",
    ]


def test_one_painful_test_is_not_enough():
    _, end = run(
        {
            "elbow-resisted-wrist-lift": "pain",
            "elbow-press": "no_pain",
            "elbow-wrist-stretch": "no_pain",
        }
    )
    assert end["outcome"] == "inconclusive"


def test_inside_of_the_elbow_skips_the_tests():
    asked, end = run({}, "elbow-inner")
    assert asked == []
    assert end["outcome"] == "inconclusive"


@pytest.mark.parametrize("key", SAFETY_KEYS)
def test_any_red_flag_stops(key):
    before = SAFETY_KEYS[: SAFETY_KEYS.index(key)]
    responses = [{"itemKey": k, "answer": "no"} for k in before]
    responses.append({"itemKey": key, "answer": "yes"})
    body = {"painLocation": "elbow-outer", "responses": responses}
    assert Client().post(NEXT, body, "application/json").json()["type"] == "safety_stop"
