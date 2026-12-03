"""Engine core tests with in-memory PLACEHOLDER data. No database, no clinical content."""

import pytest

from assessment import engine
from assessment.engine import Response

OPTIONS = tuple(engine.Option(k, k) for k in ("no_pain", "pain", "cannot_perform", "not_sure"))
YES_NO = (engine.Option("yes", "Yes"), engine.Option("no", "No"))


def make_snapshot(**overrides):
    tests = {
        key: engine.Test(key, f"Test {key}", "...", None, hard_to_do_alone=key == "d")
        for key in ("a", "b", "c", "d")
    }
    data = {
        "version": "1.0.0",
        "pain_locations": (engine.Option("front", "Front"), engine.Option("top", "Top")),
        "questions": {"s1": engine.Question("s1", "Safety?", YES_NO)},
        "tests": tests,
        "test_options": OPTIONS,
        "steps": (
            engine.Step("s1", "question", "safety"),
            *(engine.Step(key, "test", "test") for key in ("a", "b", "c", "d")),
        ),
        "rules": (
            engine.Rule("a", "pain", "x", "supports"),
            engine.Rule("b", "pain", "x", "supports"),
            engine.Rule("b", "pain", "y", "supports"),
            engine.Rule("c", "pain", "y", "supports"),
            engine.Rule("c", "no_pain", "x", "weakens"),
        ),
        "conditions": {
            "x": engine.Condition("x", "Condition X", "About X"),
            "y": engine.Condition("y", "Condition Y", "About Y"),
        },
        "location_links": {"front": ("x", "y")},
        "alternative_links": {},
        "exercises": {"x": (engine.Exercise("ex", "Exercise", "Do this."),)},
        "safety_rules": (engine.SafetyRule("s1", "yes"),),
        "result_texts": {
            o: (f"{o} title", f"{o} text")
            for o in ("inconclusive", "multiple", "elsewhere", "safety_stop")
        },
        "max_tests": 10,
    }
    data.update(overrides)
    return engine.Snapshot(**data)


def run(snapshot, answers, location="front"):
    return engine.next_step(snapshot, location, [Response(k, a) for k, a in answers])


def test_safety_question_comes_first():
    assert run(make_snapshot(), [])["key"] == "s1"


def test_safety_answer_stops_assessment():
    assert run(make_snapshot(), [("s1", "yes")])["type"] == "safety_stop"


def test_emergency_rule_shows_urgent_text():
    snapshot = make_snapshot(
        safety_rules=(engine.SafetyRule("s1", "yes", urgency="emergency"),),
        result_texts={
            o: (f"{o} title", f"{o} text")
            for o in ("inconclusive", "multiple", "elsewhere", "safety_stop", "emergency")
        },
    )
    step = run(snapshot, [("s1", "yes")])
    assert step["message"] == "emergency title"
    assert step["guidance"] == "emergency text"


def test_several_supported_and_conflicting_evidence():
    step = run(make_snapshot(), [("s1", "no"), ("a", "pain"), ("b", "pain"), ("c", "pain")])
    # x is supported by a and b, y by b and c: both are shown as possibilities.
    assert step["outcome"] == "multiple"
    assert step["rehabilitationAvailable"] is False

    step = run(make_snapshot(), [("s1", "no"), ("a", "pain"), ("b", "pain"), ("c", "no_pain")])
    # x supported (a, b) but weakened by c -> undetermined; y has only b -> not supported.
    assert step["outcome"] == "inconclusive"


def test_single_condition_result():
    snapshot = make_snapshot(location_links={"front": ("x",)})
    step = run(snapshot, [("s1", "no"), ("a", "pain"), ("b", "pain")])
    # c only weakens x; it can still change the result, so it is asked next.
    assert step["key"] == "c"
    step = run(snapshot, [("s1", "no"), ("a", "pain"), ("b", "pain"), ("c", "pain")])
    assert step["outcome"] == "condition"
    assert step["title"] == "Condition X"
    assert step["rehabilitationAvailable"] is True


def test_one_test_never_supports_a_condition():
    snapshot = make_snapshot(
        rules=(engine.Rule("a", "pain", "x", "supports"),),
        conditions={"x": engine.Condition("x", "X", "", min_tests=1)},
        location_links={"front": ("x",)},
    )
    assert run(snapshot, [("s1", "no"), ("a", "pain")])["outcome"] == "inconclusive"


def test_tests_without_rules_for_remaining_conditions_are_skipped():
    # d has no rules, so it is never presented.
    step = run(make_snapshot(), [("s1", "no"), ("a", "no_pain"), ("b", "no_pain")])
    assert step["key"] == "c"


def test_no_linked_conditions_is_inconclusive_and_elsewhere():
    assert run(make_snapshot(), [("s1", "no")], location="top")["outcome"] == "inconclusive"
    snapshot = make_snapshot(alternative_links={"top": ("Look at the neck.",)})
    step = run(snapshot, [("s1", "no")], location="top")
    assert step["outcome"] == "elsewhere"
    assert "Look at the neck." in step["summary"]


def test_hard_to_do_alone_test_accepts_only_not_performed():
    snapshot = make_snapshot(rules=(engine.Rule("d", "pain", "x", "supports"),))
    assert run(snapshot, [("s1", "no")])["hardToDoAlone"] is True
    with pytest.raises(engine.InvalidResponses):
        run(snapshot, [("s1", "no"), ("d", "pain")])
    step = run(snapshot, [("s1", "no"), ("d", "not_performed")])
    assert step["limitations"] == ["Test d was not performed. A professional is recommended."]


def test_maximum_number_of_tests():
    step = run(make_snapshot(max_tests=1), [("s1", "no"), ("a", "pain")])
    assert step["type"] == "result"


def test_telling_apart_comes_first():
    snapshot = make_snapshot(
        steps=(
            engine.Step("s1", "question", "safety"),
            *(engine.Step(key, "test", "test") for key in ("a", "c", "d", "b")),
        ),
        rules=(
            engine.Rule("a", "pain", "x", "supports"),
            engine.Rule("c", "pain", "x", "supports"),
            engine.Rule("a", "pain", "y", "supports"),
            engine.Rule("c", "pain", "y", "supports"),
            engine.Rule("d", "pain", "x", "supports"),
            engine.Rule("b", "pain", "x", "weakens"),
            engine.Rule("b", "pain", "y", "supports"),
        ),
    )
    # x and y are both supported after a and c; b has rules for both, so it comes before d.
    assert run(snapshot, [("s1", "no"), ("a", "pain"), ("c", "pain")])["key"] == "b"


@pytest.mark.parametrize(
    "answers",
    [
        [("a", "pain")],  # skips the safety question
        [("s1", "maybe")],  # not an option
        [("s1", "yes"), ("a", "pain")],  # continues after a safety stop
        [("s1", "no"), ("d", "not_performed")],  # d would not be asked
    ],
)
def test_invalid_responses(answers):
    with pytest.raises(engine.InvalidResponses):
        run(make_snapshot(), answers)


def test_unknown_pain_location():
    with pytest.raises(engine.InvalidResponses):
        run(make_snapshot(), [], location="elbow")


def test_same_input_same_output():
    answers = [("s1", "no"), ("a", "pain")]
    assert run(make_snapshot(), answers) == run(make_snapshot(), answers)
