"""Delete saved results older than one year (D-52, D-83). Scheduled daily at deployment (T-15)."""

from django.core.management.base import BaseCommand

from accounts.services import purge_expired


class Command(BaseCommand):
    help = "Delete saved results older than the retention period."

    def handle(self, *args, **options):
        self.stdout.write(f"Deleted {purge_expired()} expired saved results.")
