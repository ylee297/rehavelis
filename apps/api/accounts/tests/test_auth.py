"""Login through allauth's headless API in browser mode (D-73, D-79)."""

import re
from urllib.parse import unquote

import pytest
from django.core import mail
from django.core.cache import cache
from django.test import Client

pytestmark = pytest.mark.django_db

BASE = "/api/auth/browser/v1"


@pytest.fixture(autouse=True)
def clear_rate_limits():
    # allauth keeps rate limits (for example one verification email per address)
    # in the cache, which would leak between tests.
    cache.clear()


@pytest.fixture
def browser():
    """A client that enforces CSRF like a real browser session."""
    return Client(enforce_csrf_checks=True)


def csrf_headers(client):
    client.get(f"{BASE}/config")
    return {"HTTP_X_CSRFTOKEN": client.cookies["csrftoken"].value}


def post(client, path, body, **headers):
    return client.post(f"{BASE}{path}", body, content_type="application/json", **headers)


def test_config_sets_csrf_cookie(browser):
    response = browser.get(f"{BASE}/config")
    assert response.status_code == 200
    assert "csrftoken" in browser.cookies


def test_post_without_csrf_token_is_rejected(browser):
    browser.get(f"{BASE}/config")
    response = post(browser, "/auth/signup", {"email": "a@example.com", "password": "x"})
    assert response.status_code == 403


def test_signup_verify_and_session(browser):
    headers = csrf_headers(browser)
    response = post(
        browser,
        "/auth/signup",
        {"email": "user@example.com", "password": "a-long-test-password-1"},
        **headers,
    )
    # Email verification is mandatory (D-73): the flow waits for it.
    assert response.status_code == 401
    assert response.json()["data"]["flows"][-1]["id"] == "verify_email"

    assert len(mail.outbox) == 1
    link = re.search(r"\S*/en/account/verify-email/\?key=(\S+)", mail.outbox[0].body)
    assert link is not None

    headers = {"HTTP_X_CSRFTOKEN": browser.cookies["csrftoken"].value}
    response = post(browser, "/auth/email/verify", {"key": unquote(link.group(1))}, **headers)
    # Verifying in the same browser session logs the user in (D-79).
    assert response.status_code == 200
    assert response.json()["meta"]["is_authenticated"] is True

    session = browser.get(f"{BASE}/auth/session")
    assert session.status_code == 200
    assert session.json()["data"]["user"]["email"] == "user@example.com"


def test_verification_in_another_browser_does_not_log_in(browser):
    post(
        browser,
        "/auth/signup",
        {"email": "user@example.com", "password": "a-long-test-password-1"},
        **csrf_headers(browser),
    )
    key = re.search(r"verify-email/\?key=(\S+)", mail.outbox[0].body).group(1)

    other = Client(enforce_csrf_checks=True)
    response = post(other, "/auth/email/verify", {"key": unquote(key)}, **csrf_headers(other))
    assert response.status_code == 401
    assert response.json()["meta"]["is_authenticated"] is False


def test_wrong_password_is_rejected(browser):
    response = post(
        browser,
        "/auth/login",
        {"email": "nobody@example.com", "password": "wrong-password"},
        **csrf_headers(browser),
    )
    assert response.status_code == 400


def test_allauth_html_pages_are_off(client):
    assert client.get("/accounts/login/").status_code == 404
