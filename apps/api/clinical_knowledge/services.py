"""Clinical knowledge services used by other apps."""

from __future__ import annotations

from .models import EvidenceSource


def public_sources() -> list[dict]:
    """Every recorded source, for the site-wide sources page (D-84, D-90).

    Only metadata is stored, so everything here is safe to publish.
    """
    return [
        {
            "key": source.key,
            "citation": source.citation,
            "sourceType": source.source_type,
            "year": source.year,
            "edition": source.edition or None,
            "doi": source.doi or None,
            "pmid": source.pmid or None,
            "pmcid": source.pmcid or None,
            "isbn": source.isbn or None,
            "url": source.url or None,
            "reuse": source.reuse,
            "licenseNote": source.license_note or None,
        }
        for source in EvidenceSource.objects.order_by("source_type", "-year", "key")
    ]
