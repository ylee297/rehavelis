"""Keep only the minimum provider data (D-53: email only, D-80)."""

from allauth.socialaccount.models import SocialAccount
from django.db.models.signals import pre_save
from django.dispatch import receiver

# The account ID (also stored as `uid`) and the email with its verified flag.
KEPT_PROVIDER_FIELDS = ("sub", "email", "email_verified")


@receiver(pre_save, sender=SocialAccount)
def trim_provider_data(sender, instance, **kwargs):
    data = instance.extra_data or {}
    instance.extra_data = {key: data[key] for key in KEPT_PROVIDER_FIELDS if key in data}
