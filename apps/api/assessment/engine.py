"""Assessment engine core (D-54 to D-57, D-70).

A pure function: it takes a snapshot of one pinned assessment version plus the
user's responses so far and returns the next step. It never touches the
database, so the same input always gives the same output (FR-AE-12) and
nothing is stored (D-40).

The engine knows only rule *types*. Every clinical decision (which conditions,
which tests, which findings support what) comes from reviewed data.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

# Answers that never produce a finding unless a rule says so (D-42, D-55, D-56).
NOT_PERFORMED = "not_performed"
NOT_SURE = "not_sure"
CANNOT_PERFORM = "cannot_perform"
UNCONFIRMED_ANSWERS = {NOT_SURE, CANNOT_PERFORM, NOT_PERFORMED}

# The engine never supports a condition on fewer than two different tests (D-54).
MIN_SUPPORTING_TESTS = 2

# The few sentences the engine writes into a result itself (D-98). Presentation
# text only; the clinical texts come from the snapshot.
# PENDING REVIEW: the Korean sentences are a draft and need professional review.
PHRASES = {
    "en": {
        "possible_conditions": "Possible conditions: {names}.",
        "name_separator": ", ",
        "not_performed": "{test} was not performed. A professional is recommended.",
        "not_confirmed": "{test} could not be confirmed.",
    },
    "ko": {
        "possible_conditions": "가능성이 있는 상태: {names}.",
        "name_separator": ", ",
        "not_performed": "하지 않은 검사: {test}. 전문가에게 확인받는 것을 권합니다.",
        "not_confirmed": "확인하지 못한 검사: {test}.",
    },
}


def _phrase(snapshot: Snapshot, name: str, **values: str) -> str:
    table = PHRASES.get(snapshot.language, PHRASES["en"])
    return table[name].format(**values)


class InvalidResponses(Exception):
    """The request does not match what the engine would ask (D-70: 422)."""


# --- Snapshot of one assessment version ----------------------------------------


@dataclass(frozen=True)
class Option:
    key: str
    label: str


@dataclass(frozen=True)
class Question:
    key: str
    text: str
    options: tuple[Option, ...]


@dataclass(frozen=True)
class Test:
    key: str
    title: str
    instructions: str
    video_url: str | None
    hard_to_do_alone: bool
    # Drawing of the start and end position, until a video exists (T-34).
    image_url: str | None = None


@dataclass(frozen=True)
class Step:
    key: str
    kind: str  # "question" or "test"
    stage: str  # "safety" or "test"


@dataclass(frozen=True)
class Rule:
    """One finding (test + observation) affects one condition (D-35, D-46)."""

    test: str
    observation: str
    condition: str
    direction: str  # "supports", "weakens", or "inconclusive"
    pain_location: str | None = None  # None: applies to every location of the region


@dataclass(frozen=True)
class Condition:
    key: str
    display_name: str
    description: str
    min_tests: int = MIN_SUPPORTING_TESTS


@dataclass(frozen=True)
class Exercise:
    """A rehabilitation exercise shown with a single-condition result (D-39)."""

    key: str
    title: str
    instructions: str
    media_url: str | None = None
    media_kind: str | None = None  # "image" or "video"
    sets: int | None = None
    repetitions: str = ""
    frequency: str = ""
    hold_seconds: int | None = None


@dataclass(frozen=True)
class SafetyRule:
    """Rule type "answer_equals": stop when the question has this answer (D-56)."""

    question: str
    answer: str


@dataclass(frozen=True)
class Snapshot:
    version: str
    pain_locations: tuple[Option, ...]
    questions: dict[str, Question]
    tests: dict[str, Test]
    test_options: tuple[Option, ...]
    steps: tuple[Step, ...]
    rules: tuple[Rule, ...]
    conditions: dict[str, Condition]
    # Pain location -> linked candidate conditions (D-44).
    location_links: dict[str, tuple[str, ...]]
    # Pain location -> notes on possible sources elsewhere (D-44).
    alternative_links: dict[str, tuple[str, ...]]
    # Condition -> its pinned rehabilitation exercises, in order (D-39).
    exercises: dict[str, tuple[Exercise, ...]]
    safety_rules: tuple[SafetyRule, ...]
    # Outcome -> (title, text) for the special outcomes (D-45).
    result_texts: dict[str, tuple[str, str]]
    max_tests: int
    # Language of every text above, and of the engine's own sentences (D-98).
    language: str = "en"


@dataclass(frozen=True)
class Response:
    item_key: str
    answer: str
    attributes: dict[str, str] = field(default_factory=dict)


# --- Candidate states (D-54) ---------------------------------------------------

CANDIDATE = "candidate"
SUPPORTED = "supported"
WEAKENED = "weakened"
UNDETERMINED = "undetermined"


def candidate_states(
    snapshot: Snapshot, pain_location: str, responses: list[Response]
) -> dict[str, str]:
    """Qualitative state of every candidate condition. No scores (D-54)."""
    answers = {r.item_key: r.answer for r in responses if r.item_key in snapshot.tests}
    states = {}
    for condition_key in snapshot.location_links.get(pain_location, ()):
        supporting_tests: set[str] = set()
        weakened = False
        for rule in _rules_for(snapshot, pain_location, condition_key):
            if answers.get(rule.test) != rule.observation:
                continue
            if rule.direction == "supports":
                supporting_tests.add(rule.test)
            elif rule.direction == "weakens":
                weakened = True

        condition = snapshot.conditions[condition_key]
        needed = max(MIN_SUPPORTING_TESTS, condition.min_tests)
        if supporting_tests and weakened:
            # Conflicting evidence: the criteria type does not cover it, so stay conservative.
            states[condition_key] = UNDETERMINED
        elif weakened:
            states[condition_key] = WEAKENED
        elif len(supporting_tests) >= needed:
            states[condition_key] = SUPPORTED
        else:
            states[condition_key] = CANDIDATE
    return states


def _rules_for(snapshot: Snapshot, pain_location: str, condition_key: str):
    return (
        rule
        for rule in snapshot.rules
        if rule.condition == condition_key
        and rule.pain_location in (None, pain_location)
        and rule.direction in ("supports", "weakens")
    )


# --- Progression (D-55, D-56) --------------------------------------------------


def next_step(snapshot: Snapshot, pain_location: str, responses: list[Response]) -> dict[str, Any]:
    """Return the one next step for these responses, in the D-70 contract shape."""
    if pain_location not in {option.key for option in snapshot.pain_locations}:
        raise InvalidResponses("unknown pain location")

    # Replay: every response must answer exactly the item the engine would ask then.
    for index, response in enumerate(responses):
        expected = _decide(snapshot, pain_location, responses[:index])
        if expected["type"] not in ("question", "test") or expected["key"] != response.item_key:
            raise InvalidResponses("response does not match the expected item")
        if response.answer not in _allowed_answers(snapshot, expected):
            raise InvalidResponses("answer is not allowed")
        if response.attributes:
            # No finding attributes are defined yet (D-42).
            raise InvalidResponses("attributes are not supported")

    return _decide(snapshot, pain_location, responses)


def _allowed_answers(snapshot: Snapshot, step: dict[str, Any]) -> set[str]:
    if step["type"] == "test" and step["hardToDoAlone"]:
        return {NOT_PERFORMED}
    return {option["key"] for option in step["options"]}


def _decide(snapshot: Snapshot, pain_location: str, responses: list[Response]) -> dict[str, Any]:
    answered = {r.item_key: r.answer for r in responses}

    # 1. Safety concerns stop the assessment at once (D-56).
    for rule in snapshot.safety_rules:
        if answered.get(rule.question) == rule.answer:
            title, text = snapshot.result_texts["safety_stop"]
            return {"type": "safety_stop", "message": title, "guidance": text}

    # 2. Safety screening always comes first and is never skipped.
    for step in snapshot.steps:
        if step.stage == "safety" and step.key not in answered:
            return _present(snapshot, step)

    # 3. Test loop: ordered list plus skipping (D-55).
    #    Contraindication checks (D-55) are excluded from the MVP (D-76).
    states = candidate_states(snapshot, pain_location, responses)
    tests_done = sum(1 for key in answered if key in snapshot.tests)
    remaining = {key for key, state in states.items() if state != WEAKENED}

    eligible = []
    for step in snapshot.steps:
        if step.stage != "test" or step.key in answered:
            continue
        if step.kind == "test":
            if tests_done >= snapshot.max_tests:
                continue
            if not _rule_conditions(snapshot, pain_location, step.key) & remaining:
                continue
        eligible.append(step)

    supported = {key for key, state in states.items() if state == SUPPORTED}
    if len(supported) >= 2:
        # Tests that can tell supported conditions apart go first.
        telling_apart = [
            step
            for step in eligible
            if step.kind == "test"
            and len(_rule_conditions(snapshot, pain_location, step.key) & supported) >= 2
        ]
        if telling_apart:
            return _present(snapshot, telling_apart[0])
    if eligible:
        return _present(snapshot, eligible[0])

    # 4. Nothing more can change: map the states to a result (D-56).
    return _result(
        snapshot,
        pain_location,
        [key for key, state in states.items() if state == SUPPORTED],
        _limitations(snapshot, responses),
    )


def _rule_conditions(snapshot: Snapshot, pain_location: str, test_key: str) -> set[str]:
    return {
        rule.condition
        for rule in snapshot.rules
        if rule.test == test_key and rule.pain_location in (None, pain_location)
    }


def _present(snapshot: Snapshot, step: Step) -> dict[str, Any]:
    if step.kind == "question":
        question = snapshot.questions[step.key]
        return {
            "type": "question",
            "key": question.key,
            "text": question.text,
            "options": [_option(option) for option in question.options],
        }
    test = snapshot.tests[step.key]
    return {
        "type": "test",
        "key": test.key,
        "title": test.title,
        "instructions": test.instructions,
        "videoUrl": test.video_url,
        "imageUrl": test.image_url,
        "options": [_option(option) for option in snapshot.test_options],
        "hardToDoAlone": test.hard_to_do_alone,
    }


def _option(option: Option) -> dict[str, str]:
    return {"key": option.key, "label": option.label}


def supported_conditions(
    snapshot: Snapshot, pain_location: str, responses: list[Response]
) -> list[str]:
    """Keys of the conditions in the supported state, in link order."""
    states = candidate_states(snapshot, pain_location, responses)
    return [key for key, state in states.items() if state == SUPPORTED]


def saved_result(snapshot: Snapshot, pain_location: str, supported: set[str]) -> dict[str, Any]:
    """A completed result shown again from stored references (D-83).

    The answers are not stored, so the result has no limitations.
    """
    if pain_location not in {option.key for option in snapshot.pain_locations}:
        raise ValueError("unknown pain location")
    ordered = [key for key in snapshot.location_links.get(pain_location, ()) if key in supported]
    if len(ordered) != len(supported):
        raise ValueError("condition is not linked to the pain location")
    return _result(snapshot, pain_location, ordered, [])


def _result(
    snapshot: Snapshot, pain_location: str, supported: list[str], limitations: list[str]
) -> dict[str, Any]:
    if len(supported) == 1:
        condition = snapshot.conditions[supported[0]]
        # Exercises come only from a result, never from the pain location alone (D-39).
        exercises = snapshot.exercises.get(condition.key, ())
        return {
            "type": "result",
            "outcome": "condition",
            "title": condition.display_name,
            "summary": condition.description,
            "limitations": limitations,
            "rehabilitationAvailable": bool(exercises),
            "exercises": [_exercise(e) for e in exercises],
        }

    if len(supported) >= 2:
        outcome = "multiple"
        names = _phrase(snapshot, "name_separator").join(
            snapshot.conditions[key].display_name for key in supported
        )
        extra = [_phrase(snapshot, "possible_conditions", names=names)]
    elif snapshot.alternative_links.get(pain_location):
        outcome = "elsewhere"
        extra = [note for note in snapshot.alternative_links[pain_location] if note]
    else:
        outcome = "inconclusive"
        extra = []

    title, text = snapshot.result_texts[outcome]
    return {
        "type": "result",
        "outcome": outcome,
        "title": title,
        "summary": "\n\n".join([text, *extra]),
        "limitations": limitations,
        "rehabilitationAvailable": False,
        "exercises": [],
    }


def _exercise(exercise: Exercise) -> dict[str, Any]:
    return {
        "key": exercise.key,
        "title": exercise.title,
        "instructions": exercise.instructions,
        "imageUrl": exercise.media_url if exercise.media_kind == "image" else None,
        "videoUrl": exercise.media_url if exercise.media_kind == "video" else None,
        "sets": exercise.sets,
        "repetitions": exercise.repetitions or None,
        "frequency": exercise.frequency or None,
        "holdSeconds": exercise.hold_seconds,
    }


def _limitations(snapshot: Snapshot, responses: list[Response]) -> list[str]:
    """Tests that could not be confirmed are listed on the result (D-55, D-56)."""
    notes = []
    for response in responses:
        test = snapshot.tests.get(response.item_key)
        if test is None or response.answer not in UNCONFIRMED_ANSWERS:
            continue
        if response.answer == NOT_PERFORMED:
            notes.append(_phrase(snapshot, "not_performed", test=test.title))
        else:
            notes.append(_phrase(snapshot, "not_confirmed", test=test.title))
    return notes
