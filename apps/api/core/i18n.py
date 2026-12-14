"""Content language (D-97, D-98).

The English text lives in the existing fields; Korean lives in fields with the
suffix `_ko` and may be blank. The request's language comes from the
`Accept-Language` header through Django's LocaleMiddleware.

A whole assessment or page is shown in one language: the caller reads every
text through one `Localizer`, and if any Korean text was missing it builds the
unit again in English (D-98).
"""

from __future__ import annotations

from typing import Any

from django.utils import translation

DEFAULT = "en"
TRANSLATED = ("ko",)


def request_language() -> str:
    """The language of the current request: "en" or "ko"."""
    active = translation.get_language() or DEFAULT
    for code in TRANSLATED:
        if active == code or active.startswith(f"{code}-"):
            return code
    return DEFAULT


class Localizer:
    """Reads translated fields and records which ones had no translation."""

    def __init__(self, language: str):
        self.language = language if language in TRANSLATED else DEFAULT
        self.missing: list[str] = []

    @property
    def complete(self) -> bool:
        return not self.missing

    def text(self, obj: Any, field: str) -> Any:
        """The field in this language. Blank English text needs no translation."""
        source = getattr(obj, field)
        if self.language == DEFAULT or source in ("", None, [], {}):
            return source
        translated = getattr(obj, f"{field}_{self.language}")
        if translated in ("", None, [], {}):
            self.missing.append(f"{type(obj).__name__}.{field}")
            return source
        return translated

    def option(self, option: dict[str, Any], where: str) -> str:
        """A question option's label: `label`, or `label_ko` for Korean."""
        if self.language == DEFAULT:
            return option["label"]
        translated = option.get(f"label_{self.language}")
        if not isinstance(translated, str) or not translated:
            self.missing.append(f"{where}.options.label")
            return option["label"]
        return translated


def text(obj: Any, field: str, language: str) -> Any:
    """One field with a per-field fallback, for names outside an assessment."""
    return Localizer(language).text(obj, field)
