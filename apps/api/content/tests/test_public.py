"""Public pages and sources read by the web build (D-41, D-90)."""

import pytest
from django.core.exceptions import ValidationError
from django.core.management import CommandError, call_command
from django.test import Client

from clinical_knowledge.models import EvidenceSource
from content.models import EducationPage, EducationPageVersion, validate_sections
from core.versioning import VersionStatus

pytestmark = pytest.mark.django_db

SECTIONS = [{"heading": "What it is", "paragraphs": ["Text."]}]


@pytest.fixture
def seeded(settings):
    settings.DEBUG = True
    call_command("seed_placeholder", stdout=None)
    call_command("seed_shoulder_draft", stdout=None)
    call_command("seed_public_content", stdout=None)


@pytest.mark.parametrize(
    "value",
    [
        [],
        "text",
        [{"heading": "Only a heading"}],
        [{"heading": "", "paragraphs": ["Text."]}],
        [{"heading": "Title", "paragraphs": []}],
        [{"heading": "Title", "paragraphs": ["  "]}],
        [{"heading": "Title", "paragraphs": ["Text."], "html": "<b>"}],
    ],
)
def test_invalid_sections_are_refused(value):
    with pytest.raises(ValidationError):
        validate_sections(value)


def test_seeded_pages_are_listed_overview_first(seeded):
    pages = Client().get("/api/v1/public/pages").json()
    assert [p["key"] for p in pages] == [
        "shoulder",
        "rotator-cuff-related-pain",
        "stiff-painful-shoulder",
    ]
    assert pages[0]["condition"] is None
    assert pages[1]["condition"] == "rotator-cuff-related-pain"
    assert all("Draft, not reviewed" in p["summary"] for p in pages)


def test_page_has_sections(seeded):
    page = Client().get("/api/v1/public/pages/stiff-painful-shoulder").json()
    assert page["region"] == {"key": "shoulder", "name": "Shoulder"}
    assert page["sections"][0]["heading"] == "What it is"
    assert page["sections"][0]["paragraphs"]


def test_only_the_newest_published_version_is_public(seeded):
    page = EducationPage.objects.get(key="shoulder")
    EducationPageVersion.objects.create(
        item=page, title="Draft", summary="S", sections=SECTIONS, minor=3
    )
    EducationPageVersion.objects.create(
        item=page,
        title="Newer",
        summary="S",
        sections=SECTIONS,
        status=VersionStatus.PUBLISHED,
        major=0,
        minor=2,
    )
    assert Client().get("/api/v1/public/pages/shoulder").json()["title"] == "Newer"


def test_unpublished_page_is_not_found(seeded):
    page = EducationPage.objects.get(key="shoulder")
    page.versions.update(status=VersionStatus.ARCHIVED)
    response = Client().get("/api/v1/public/pages/shoulder")
    assert response.status_code == 404
    assert response.json()["code"] == "page_not_found"
    keys = [p["key"] for p in Client().get("/api/v1/public/pages").json()]
    assert "shoulder" not in keys


def test_published_page_cannot_be_edited(seeded):
    version = EducationPageVersion.objects.get(item__key="shoulder")
    version.title = "Changed"
    with pytest.raises(ValidationError):
        version.save()


def test_sources_list_every_source(seeded):
    sources = Client().get("/api/v1/public/sources").json()
    assert len(sources) == EvidenceSource.objects.count() == 17
    gismervik = next(s for s in sources if s["key"] == "gismervik-2017-shoulder-tests")
    assert gismervik["licenseNote"] == "CC BY 4.0"
    assert gismervik["reuse"] == "attribution"
    assert gismervik["doi"] == "10.1186/s12891-017-1400-0"
    assert gismervik["isbn"] is None


def test_seed_refuses_outside_development(settings):
    settings.DEBUG = False
    with pytest.raises(CommandError):
        call_command("seed_public_content")


def test_seed_runs_once(seeded):
    with pytest.raises(CommandError):
        call_command("seed_public_content")
