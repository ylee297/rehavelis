"""RFC 9457 Problem Details responses with a machine-readable code (D-70).

Error bodies never include user answers.
"""

from django.http import JsonResponse


def problem(status: int, code: str, title: str) -> JsonResponse:
    return JsonResponse(
        {"type": "about:blank", "title": title, "status": status, "code": code},
        status=status,
        content_type="application/problem+json",
    )
