"""Google sign-in through allauth's headless API (D-80). No real Google calls."""

from urllib.parse import parse_qs, urlparse

import pytest
from allauth.socialaccount.models import SocialAccount, SocialLogin
from django.contrib.auth.models import User
from django.core.cache import cache
from django.core.exceptions import PermissionDenied
from django.test import Client, RequestFactory, override_settings

from accounts.adapters import SocialAccountAdapter

pytestmark = pytest.mark.django_db

BASE = "/api/auth/browser/v1"
FRONTEND = "http://localhost:3000/en/account/google/"
GOOGLE = {
    "google": {
        "SCOPE": ["openid", "email"],
        "APPS": [{"client_id": "test-client-id", "secret": "test-secret", "key": ""}],
    }
}


@pytest.fixture(autouse=True)
def clear_cache():
    cache.clear()


def providers(client):
    body = client.get(f"{BASE}/config").json()
    return [p["id"] for p in body["data"]["socialaccount"]["providers"]]


def redirect(client, callback_url):
    client.get(f"{BASE}/config")
    return client.post(
        f"{BASE}/auth/provider/redirect",
        {
            "provider": "google",
            "callback_url": callback_url,
            "process": "login",
            "csrfmiddlewaretoken": client.cookies["csrftoken"].value,
        },
    )


@override_settings(SOCIALACCOUNT_PROVIDERS={"google": {"APPS": []}})
def test_google_hidden_without_credentials(client):
    assert providers(client) == []


@override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE)
def test_google_offered_with_credentials(client):
    assert providers(client) == ["google"]


@override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE, CSRF_TRUSTED_ORIGINS=["http://localhost:3000"])
def test_redirect_asks_google_for_email_only():
    client = Client(enforce_csrf_checks=True)
    response = redirect(client, FRONTEND)
    assert response.status_code == 302
    url = urlparse(response["Location"])
    assert url.netloc == "accounts.google.com"
    query = parse_qs(url.query)
    # No "profile" scope: Google returns no name or picture (D-53).
    assert set(query["scope"][0].split()) == {"openid", "email"}
    assert query["redirect_uri"][0].endswith("/api/accounts/google/login/callback/")


@override_settings(SOCIALACCOUNT_PROVIDERS=GOOGLE)
def test_redirect_rejects_other_websites():
    client = Client(enforce_csrf_checks=True)
    response = redirect(client, "https://evil.example/steal")
    assert "accounts.google.com" not in response.get("Location", "")


def test_only_minimum_provider_data_is_kept():
    user = User.objects.create_user("u", "u@example.com")
    account = SocialAccount.objects.create(
        user=user,
        provider="google",
        uid="123",
        extra_data={
            "sub": "123",
            "email": "u@example.com",
            "email_verified": True,
            "name": "Someone",
            "picture": "https://example.com/p.png",
        },
    )
    account.refresh_from_db()
    assert account.extra_data == {"sub": "123", "email": "u@example.com", "email_verified": True}


@pytest.mark.parametrize("is_staff", [True, False])
def test_staff_accounts_cannot_use_google(is_staff):
    """A Google login that matches an admin account is refused before anything changes."""
    user = User.objects.create_user("admin", "admin@example.com", "pw", is_staff=is_staff)
    login = SocialLogin(account=SocialAccount(provider="google", uid="123"), user=user)
    request = RequestFactory().get("/")
    adapter = SocialAccountAdapter(request)
    if is_staff:
        with pytest.raises(PermissionDenied):
            adapter.pre_social_login(request, login)
    else:
        adapter.pre_social_login(request, login)
    user.refresh_from_db()
    assert user.has_usable_password()
