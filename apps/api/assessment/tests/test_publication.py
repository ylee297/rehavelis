"""Publication flow (D-49, D-77) against the PLACEHOLDER seed content."""

import pytest
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.management import call_command

from assessment import publication
from assessment.models import (
    AssessmentQuestion,
    AssessmentStep,
    AssessmentVersion,
    ResultText,
    SafetyRule,
)
from clinical_knowledge.admin import VersionAdmin
from clinical_knowledge.models import MovementTest, MovementTestVersion
from core.versioning import VersionStatus

pytestmark = pytest.mark.django_db

CURRENT = "/api/v1/assessments/shoulder/current"
NEXT = "/api/v1/assessments/shoulder/versions/{}/next"
START = {"painLocation": "shoulder-front", "responses": []}


@pytest.fixture(autouse=True)
def seed():
    call_command("seed_placeholder", stdout=None)


@pytest.fixture
def published():
    return AssessmentVersion.objects.get(status=VersionStatus.PUBLISHED)


def make_draft(source, minor=2):
    """A new draft with the same progression as `source`, knowledge collected afresh."""
    draft = AssessmentVersion.objects.create(item=source.item, minor=minor)
    draft.pain_locations.set(source.pain_locations.all())
    questions = {}
    for question in source.questions.all():
        questions[question.pk] = AssessmentQuestion.objects.create(
            assessment_version=draft,
            key=question.key,
            text=question.text,
            purpose=question.purpose,
            options=question.options,
        )
    for step in source.steps.all():
        AssessmentStep.objects.create(
            assessment_version=draft,
            order=step.order,
            stage=step.stage,
            question=questions.get(step.question_id),
            test=step.test,
        )
    for rule in source.safety_rules.all():
        SafetyRule.objects.create(
            assessment_version=draft,
            rule_type=rule.rule_type,
            question=questions[rule.question_id],
            params=rule.params,
        )
    for text in source.result_texts.all():
        ResultText.objects.create(
            assessment_version=draft, outcome=text.outcome, title=text.title, text=text.text
        )
    publication.collect_knowledge(draft)
    return draft


def post(client, version):
    return client.post(NEXT.format(version), START, content_type="application/json")


# --- Safety disabling (D-49) ---------------------------------------------------


def test_disabled_knowledge_blocks_the_assessment(client):
    test_version = MovementTestVersion.objects.get(item__key="placeholder-test-a")
    test_version.status = VersionStatus.DISABLED
    test_version.save()

    response = post(client, "0.1.0")
    assert response.status_code == 410
    assert response.json()["code"] == "version_disabled"
    assert client.get(CURRENT).status_code == 404
    assert test_version.disabled_at is not None


def test_archived_knowledge_does_not_block(client):
    test_version = MovementTestVersion.objects.get(item__key="placeholder-test-a")
    test_version.status = VersionStatus.ARCHIVED
    test_version.save()
    assert post(client, "0.1.0").status_code == 200


# --- Publishing ----------------------------------------------------------------


def test_publish_replaces_and_archives(client, published):
    draft = make_draft(published)
    assert publication.publication_problems(draft) == []

    publication.publish(draft)
    draft.refresh_from_db()
    published.refresh_from_db()
    assert draft.status == VersionStatus.PUBLISHED
    assert draft.published_at is not None
    assert published.status == VersionStatus.ARCHIVED
    assert client.get(CURRENT).json()["version"] == "0.2.0"
    # In-progress assessments on the replaced version continue.
    assert post(client, "0.1.0").status_code == 200


def test_publish_requires_published_knowledge(published):
    draft = make_draft(published)
    item = MovementTest.objects.get(key="placeholder-test-a")
    draft.tests.remove(item.versions.get())
    draft.tests.add(
        MovementTestVersion.objects.create(item=item, minor=2, title="t", instructions="i")
    )

    with pytest.raises(publication.PublicationError) as error:
        publication.publish(draft)
    assert "tests: placeholder-test-a 0.2.0 is draft, not published." in error.value.problems
    draft.refresh_from_db()
    assert draft.status == VersionStatus.DRAFT


def test_item_pinned_once(published):
    draft = make_draft(published)
    item = MovementTest.objects.get(key="placeholder-test-a")
    newer = MovementTestVersion.objects.create(
        item=item, minor=2, title="t", instructions="i", status=VersionStatus.PUBLISHED
    )
    draft.tests.add(newer)
    assert "tests: placeholder-test-a is pinned more than once." in (
        publication.publication_problems(draft)
    )


def test_version_number_must_increase(published):
    draft = make_draft(published, minor=0)  # 0.0.0 is lower than the released 0.1.0
    assert "The version number must be higher than every released version." in (
        publication.publication_problems(draft)
    )


def test_safety_screening_is_required(published):
    draft = make_draft(published)
    draft.steps.filter(stage=AssessmentStep.Stage.SAFETY).delete()
    assert "The safety screening stage has no questions." in (
        publication.publication_problems(draft)
    )


def test_content_check_runs_before_publication(published):
    draft = make_draft(published)
    draft.result_texts.filter(outcome="inconclusive").delete()
    problems = publication.publication_problems(draft)
    assert any(p.startswith("Content check failed: missing result texts") for p in problems)


def test_only_drafts_are_published(published):
    assert publication.publication_problems(published) == ["Only a draft can be published."]


def test_released_version_cannot_return_to_draft(published):
    published.status = VersionStatus.DRAFT
    with pytest.raises(ValidationError):
        published.save()


# --- Collecting knowledge ------------------------------------------------------


def test_collect_takes_latest_published_version(published):
    item = MovementTest.objects.get(key="placeholder-test-a")
    newer = MovementTestVersion.objects.create(
        item=item, minor=2, title="t", instructions="i", status=VersionStatus.PUBLISHED
    )
    MovementTestVersion.objects.create(item=item, minor=3, title="t", instructions="i")

    draft = make_draft(published)
    pinned = set(draft.tests.filter(item=item))
    assert pinned == {newer}
    assert draft.tests.count() == 4


def test_collect_only_on_drafts(published):
    with pytest.raises(publication.PublicationError):
        publication.collect_knowledge(published)


# --- Admin ---------------------------------------------------------------------


def test_admin_publish_action(client, published):
    draft = make_draft(published)
    admin_user = User.objects.create_superuser("admin", password="pw")
    client.force_login(admin_user)
    url = "/admin/assessment/assessmentversion/"
    client.post(url, {"action": "publish", "_selected_action": [draft.pk]})
    draft.refresh_from_db()
    assert draft.status == VersionStatus.PUBLISHED


def test_admin_impact_lookup(published):
    test_version = MovementTestVersion.objects.get(item__key="placeholder-test-a")
    shown = VersionAdmin(MovementTestVersion, None).used_by(test_version)
    assert shown == "shoulder 0.1.0 (Published)"
