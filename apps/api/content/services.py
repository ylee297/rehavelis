"""Content services: public educational pages read by the web build (D-41, D-90)."""

from __future__ import annotations

from core.i18n import DEFAULT, Localizer, text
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


def _localized(page: EducationPage, version: EducationPageVersion, language: str) -> dict:
    """The page in one language: Korean only when all of its text is translated (D-98)."""
    loc = Localizer(language)
    texts = {name: loc.text(version, name) for name in ("title", "summary", "sections")}
    if not loc.complete:
        loc = Localizer(DEFAULT)
        texts = {name: loc.text(version, name) for name in ("title", "summary", "sections")}
    return {
        "key": page.key,
        "language": loc.language,
        "region": {"key": page.region.key, "name": text(page.region, "name", loc.language)},
        "condition": page.condition.key if page.condition else None,
        "title": texts["title"],
        "summary": texts["summary"],
        "version": version.version,
        "sections": texts["sections"],
    }


def public_pages(language: str = DEFAULT) -> list[dict]:
    """Every page with a published version: overview pages first, then by key."""
    pages = []
    for page in EducationPage.objects.select_related("region", "condition"):
        version = _current(page)
        if version is not None:
            shown = _localized(page, version, language)
            del shown["sections"]
            pages.append(shown)
    return sorted(pages, key=lambda p: (p["region"]["key"], p["condition"] is not None, p["key"]))


def public_page(key: str, language: str = DEFAULT) -> dict:
    page = EducationPage.objects.select_related("region", "condition").filter(key=key).first()
    version = _current(page) if page else None
    if version is None:
        raise PageNotFound
    return _localized(page, version, language)
