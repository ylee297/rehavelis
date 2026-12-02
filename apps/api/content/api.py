"""Public, read-only content for the web build (D-41, D-90).

The Static Export reads these at `next build`; browsers never call them.
Only published content is returned, and nothing here depends on the user.
"""

from ninja import Router, Schema

from clinical_knowledge import services as knowledge

from . import services

router = Router(tags=["public"])


class RegionRef(Schema):
    key: str
    name: str


class PageSummaryOut(Schema):
    key: str
    region: RegionRef
    condition: str | None
    title: str
    summary: str
    version: str


class SectionOut(Schema):
    heading: str
    paragraphs: list[str]


class PageOut(PageSummaryOut):
    sections: list[SectionOut]


class SourceOut(Schema):
    key: str
    citation: str
    sourceType: str
    year: int
    edition: str | None
    doi: str | None
    pmid: str | None
    pmcid: str | None
    isbn: str | None
    url: str | None
    reuse: str
    licenseNote: str | None


@router.get("/public/pages", response=list[PageSummaryOut])
def pages(request):
    return services.public_pages()


@router.get("/public/pages/{key}", response=PageOut)
def page(request, key: str):
    return services.public_page(key)


@router.get("/public/sources", response=list[SourceOut])
def sources(request):
    return knowledge.public_sources()
