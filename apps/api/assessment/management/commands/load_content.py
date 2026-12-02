"""Load region content from content_files/ (D-91). Development only for now (D-89)."""

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from assessment.content_loader import ContentFileError, load_region


class Command(BaseCommand):
    help = "Load a region's content (sources, knowledge, assessment, pages) from content_files/."

    def add_arguments(self, parser):
        parser.add_argument("regions", nargs="+", help="Region keys, for example shoulder")

    def handle(self, *args, regions, **options):
        if not settings.DEBUG:
            # Content is not reviewed yet; it is loaded only in development (D-89, T-15).
            raise CommandError("Content is loaded in development only (DEBUG must be on).")
        for region in regions:
            try:
                report = load_region(region)
            except ContentFileError as error:
                lines = "\n".join(f"  - {problem}" for problem in error.problems)
                raise CommandError(f"{region}: nothing was changed.\n{lines}") from error
            self.stdout.write(
                f"{region}: {len(report.created)} created, {len(report.updated)} sources "
                f"updated, {report.reused} unchanged."
            )
            for line in report.created + report.updated:
                self.stdout.write(f"  {line}")
