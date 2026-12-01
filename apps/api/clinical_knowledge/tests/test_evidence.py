"""Evidence sources and links (D-82, D-84) against the PLACEHOLDER seed content."""

import datetime

import pytest
from django.contrib.admin.sites import site
from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import RequestFactory

from assessment.admin import QuestionEvidenceInline
from assessment.models import AssessmentQuestion, AssessmentQuestionEvidence, AssessmentVersion
from clinical_knowledge.admin import EVIDENCE_INLINES
from clinical_knowledge.models import (
    Condition,
    ConditionEvidence,
    ConditionVersion,
    EvidenceSource,
)
from core.versioning import VersionStatus

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def seed():
    call_command("seed_placeholder", stdout=None)


def make_source(key="placeholder-source", **fields):
    values = {
        "key": key,
        "citation": "PLACEHOLDER source. Not a real publication.",
        "source_type": EvidenceSource.SourceType.GUIDELINE,
        "year": 2025,
        "url": "https://example.org/placeholder",
        "reuse": EvidenceSource.Reuse.FACTS_ONLY,
        "accessed_on": datetime.date(2026, 11, 30),
    }
    values.update(fields)
    return EvidenceSource.objects.create(**values)


@pytest.fixture
def draft():
    item = Condition.objects.get(key="placeholder-condition-a")
    return ConditionVersion.objects.create(
        item=item, minor=2, display_name="Draft", clinical_name="Draft"
    )


def test_source_needs_an_identifier():
    with pytest.raises(IntegrityError), transaction.atomic():
        make_source(url="")
    make_source(url="", isbn="9780000000000")


def test_draft_evidence_can_change(draft):
    link = ConditionEvidence.objects.create(version=draft, source=make_source(), locator="p. 1")
    link.locator = "p. 2"
    link.save()
    link.delete()
    assert not draft.evidence.exists()


def test_evidence_is_frozen_after_publication(draft):
    link = ConditionEvidence.objects.create(version=draft, source=make_source(), locator="p. 1")
    draft.status = VersionStatus.PUBLISHED
    draft.save()
    link.refresh_from_db()

    link.locator = "p. 2"
    with pytest.raises(ValidationError):
        link.save()
    with pytest.raises(ValidationError):
        link.delete()
    with pytest.raises(ValidationError):
        ConditionEvidence.objects.create(version=draft, source=make_source("other"), locator="x")


def test_published_seed_version_takes_no_new_evidence():
    published = ConditionVersion.objects.filter(status=VersionStatus.PUBLISHED).first()
    with pytest.raises(ValidationError):
        ConditionEvidence.objects.create(version=published, source=make_source(), locator="p. 1")


def test_question_evidence_follows_the_assessment_version():
    published = AssessmentVersion.objects.get(status=VersionStatus.PUBLISHED)
    question = AssessmentQuestion.objects.filter(assessment_version=published).first()
    with pytest.raises(ValidationError):
        AssessmentQuestionEvidence.objects.create(
            question=question, source=make_source(), locator="p. 1"
        )

    draft = AssessmentVersion.objects.create(item=published.item, minor=2)
    draft_question = AssessmentQuestion.objects.create(
        assessment_version=draft, key="q", text="Placeholder", purpose="safety", options=[]
    )
    AssessmentQuestionEvidence.objects.create(
        question=draft_question, source=make_source("other"), locator="p. 1"
    )
    assert draft_question.evidence.count() == 1


def test_linked_source_cannot_be_deleted(draft):
    source = make_source()
    ConditionEvidence.objects.create(version=draft, source=source, locator="p. 1")
    with pytest.raises(ProtectedError):
        source.delete()


def test_admin_allows_evidence_edits_on_drafts_only(draft):
    request = RequestFactory().get("/")
    request.user = User.objects.create_superuser("admin", "admin@example.org", "pw")
    inline = EVIDENCE_INLINES[ConditionVersion](ConditionVersion, site)
    published = ConditionVersion.objects.filter(status=VersionStatus.PUBLISHED).first()

    assert inline.has_add_permission(request, draft)
    assert inline.has_delete_permission(request, draft)
    assert not inline.has_add_permission(request, published)
    assert not inline.has_change_permission(request, published)
    assert not inline.has_delete_permission(request, published)

    question = AssessmentQuestion.objects.first()
    question_inline = QuestionEvidenceInline(AssessmentQuestion, site)
    assert not question_inline.has_add_permission(request, question)


def test_admin_pages_render(client, draft):
    client.force_login(User.objects.create_superuser("admin", "admin@example.org", "pw"))
    question = AssessmentQuestion.objects.first()
    for url in (
        f"/admin/clinical_knowledge/conditionversion/{draft.pk}/change/",
        "/admin/clinical_knowledge/evidencesource/add/",
        f"/admin/assessment/assessmentquestion/{question.pk}/change/",
    ):
        assert client.get(url).status_code == 200, url
