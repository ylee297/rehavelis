"""Content services: public educational pages read by the web build (D-41, D-90)."""

from __future__ import annotations

from core.versioning import VersionStatus

from .models import EducationPage, EducationPageVersion


class PageNotFound(Exception):
    pass


def _current(page: EducationPage) -> EducationPageVersion | None:
    """The highest published version. Drafts, archived, and disabled versions are never public."""
    return (
        page.versions.filter(status=VersionStatus.PUBLISHED)
        .order_by("-major", "-minor", "-patch")
        .first()
    )


def _summary(page: EducationPage, version: EducationPageVersion) -> dict:
    return {
        "key": page.key,
        "region": {"key": page.region.key, "name": page.region.name},
        "condition": page.condition.key if page.condition else None,
        "title": version.title,
        "summary": version.summary,
        "version": version.version,
    }


def public_pages() -> list[dict]:
    """Every page with a published version: overview pages first, then by key."""
    pages = []
    for page in EducationPage.objects.select_related("region", "condition"):
        version = _current(page)
        if version is not None:
            pages.append(_summary(page, version))
    return sorted(pages, key=lambda p: (p["region"]["key"], p["condition"] is not None, p["key"]))


def public_page(key: str) -> dict:
    page = EducationPage.objects.select_related("region", "condition").filter(key=key).first()
    version = _current(page) if page else None
    if version is None:
        raise PageNotFound
    return {**_summary(page, version), "sections": version.sections}
