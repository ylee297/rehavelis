"""Schema safeguards from D-74. Placeholder data only; no clinical content."""

import pytest
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction

from anatomy.models import BodyRegion
from assessment.models import (
    AssessmentDefinition,
    AssessmentQuestion,
    AssessmentStep,
    AssessmentVersion,
)
from clinical_knowledge.models import MovementTest, MovementTestVersion
from core.versioning import VersionStatus

pytestmark = pytest.mark.django_db


@pytest.fixture
def test_version():
    test = MovementTest.objects.create(key="placeholder-test")
    return MovementTestVersion.objects.create(
        item=test, title="Placeholder", instructions="Placeholder"
    )


@pytest.fixture
def assessment_version():
    region = BodyRegion.objects.create(key="shoulder", name="Shoulder")
    definition = AssessmentDefinition.objects.create(key="shoulder", region=region)
    return AssessmentVersion.objects.create(item=definition)


def test_draft_can_be_edited(test_version):
    test_version.title = "Changed"
    test_version.save()


def test_published_content_is_locked(test_version):
    test_version.status = VersionStatus.PUBLISHED
    test_version.save()

    test_version.title = "Changed"
    with pytest.raises(ValidationError):
        test_version.save()


def test_published_status_can_change(test_version):
    test_version.status = VersionStatus.PUBLISHED
    test_version.save()

    test_version.status = VersionStatus.DISABLED
    test_version.disabled_reason = "Safety issue"
    test_version.save()


def test_version_numbers_are_unique(test_version):
    with pytest.raises(IntegrityError), transaction.atomic():
        MovementTestVersion.objects.create(
            item=test_version.item, title="Copy", instructions="Copy"
        )


def test_step_needs_exactly_one_target(assessment_version, test_version):
    question = AssessmentQuestion.objects.create(
        assessment_version=assessment_version, key="q1", text="Placeholder", purpose="safety"
    )
    with pytest.raises(IntegrityError), transaction.atomic():
        AssessmentStep.objects.create(
            assessment_version=assessment_version,
            order=1,
            stage="safety",
            question=question,
            test=test_version.item,
        )
    with pytest.raises(IntegrityError), transaction.atomic():
        AssessmentStep.objects.create(
            assessment_version=assessment_version, order=1, stage="safety"
        )
