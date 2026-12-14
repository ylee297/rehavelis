"""allauth adapters (D-80, D-81, D-98)."""

from allauth.headless.adapter import DefaultHeadlessAdapter
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from django.core.exceptions import PermissionDenied

from core.i18n import request_language


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    def pre_social_login(self, request, sociallogin):
        """Staff accounts never sign in through a provider (D-81).

        Admins and end users share one user system (D-73). Without this check, a
        Google login with an admin's email would link to the admin account, and
        allauth's takeover protection would remove the admin's password. This
        runs after the account lookup and before anything is changed.
        """
        user = sociallogin.user
        if user is not None and user.pk is not None and user.is_staff:
            raise PermissionDenied("Staff accounts cannot use provider sign-in.")
        super().pre_social_login(request, sociallogin)


class HeadlessAdapter(DefaultHeadlessAdapter):
    def get_frontend_url(self, urlname: str, **kwargs) -> str | None:
        """Email links open the page in the language the request used (D-98)."""
        url = super().get_frontend_url(urlname, **kwargs)
        language = request_language()
        if url is None or language == "en":
            return url
        return url.replace("/en/", f"/{language}/", 1)
