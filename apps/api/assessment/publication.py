"""Publication flow for assessment versions (D-49, D-77).

Authoring happens on a draft. "Collect knowledge" fills the draft's pinned
lists for reviewers to confirm. "Publish" checks the draft, freezes it, and
archives the version it replaces. Checks are about structure and integrity
only; they never judge clinical content.
"""

from __future__ import annotations

from django.db import transaction
from django.utils import timezone

from core.versioning import VersionStatus

from . import services
from .models import AssessmentStep, AssessmentVersion

# Contraindications are excluded from the MVP (D-76), so they are not collected.
COLLECTED_RELATIONS = tuple(r for r in services.PINNED_RELATIONS if r != "contraindications")


class PublicationError(Exception):
    def __init__(self, problems: list[str]):
        self.problems = problems
        super().__init__("; ".join(problems))


def collect_knowledge(version: AssessmentVersion) -> dict[str, int]:
    """Pin the latest published version of every knowledge item tagged with the region.

    Replaces the draft's pinned lists. Reviewers confirm or adjust them afterwards.
    """
    if version.status != VersionStatus.DRAFT:
        raise PublicationError(["Only a draft can collect knowledge."])
    region_id = version.item.region_id
    counts = {}
    for relation in COLLECTED_RELATIONS:
        model = AssessmentVersion._meta.get_field(relation).related_model
        latest = {}
        for candidate in model.objects.filter(
            status=VersionStatus.PUBLISHED, item__regions=region_id
        ).order_by("major", "minor", "patch"):
            latest[candidate.item_id] = candidate
        getattr(version, relation).set(latest.values())
        counts[relation] = len(latest)
    return counts


def publication_problems(version: AssessmentVersion) -> list[str]:
    """Everything that blocks publication. An empty list means the draft can be published."""
    if version.status != VersionStatus.DRAFT:
        return ["Only a draft can be published."]

    problems = []
    released = AssessmentVersion.objects.filter(item=version.item).exclude(
        status=VersionStatus.DRAFT
    )
    number = (version.major, version.minor, version.patch)
    if any((v.major, v.minor, v.patch) >= number for v in released):
        problems.append("The version number must be higher than every released version.")

    if not version.pain_locations.exists():
        problems.append("No pain locations are offered.")
    # Mandatory safety screening is never left out (CLAUDE.md, D-56).
    if not version.steps.filter(stage=AssessmentStep.Stage.SAFETY).exists():
        problems.append("The safety screening stage has no questions.")
    if not version.steps.filter(stage=AssessmentStep.Stage.TEST).exists():
        problems.append("The test stage has no steps.")

    for relation in services.PINNED_RELATIONS:
        seen = set()
        for pinned in getattr(version, relation).select_related("item"):
            label = f"{relation}: {pinned.item.key} {pinned.version}"
            if pinned.status != VersionStatus.PUBLISHED:
                problems.append(f"{label} is {pinned.status}, not published.")
            if pinned.item_id in seen:
                problems.append(f"{relation}: {pinned.item.key} is pinned more than once.")
            seen.add(pinned.item_id)

    try:
        services.build_snapshot(version)
    except services.ContentError as error:
        problems.append(f"Content check failed: {error}.")
    return problems


@transaction.atomic
def publish(version: AssessmentVersion) -> AssessmentVersion:
    """Publish a checked draft and archive the published version it replaces."""
    version = AssessmentVersion.objects.select_for_update().get(pk=version.pk)
    problems = publication_problems(version)
    if problems:
        raise PublicationError(problems)

    for previous in AssessmentVersion.objects.filter(
        item=version.item, status=VersionStatus.PUBLISHED
    ):
        # Archived versions still finish in-progress assessments (D-49, D-70).
        previous.status = VersionStatus.ARCHIVED
        previous.save()

    version.status = VersionStatus.PUBLISHED
    version.published_at = timezone.now()
    version.save()
    return version
