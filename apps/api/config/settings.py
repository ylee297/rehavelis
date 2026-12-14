"""Django settings for the Rehavelis backend (D-72).

All secrets and environment-specific values come from environment variables,
read with the standard library. Nothing secret is stored in this file.
"""

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured

BASE_DIR = Path(__file__).resolve().parent.parent


def env_list(name: str, default: str = "") -> list[str]:
    return [item.strip() for item in os.environ.get(name, default).split(",") if item.strip()]


DEBUG = os.environ.get("DJANGO_DEBUG") == "1"

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "")
if not SECRET_KEY:
    raise ImproperlyConfigured("DJANGO_SECRET_KEY is not set.")

ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1" if DEBUG else "")

# The static frontend calls the API from another origin in development only (D-75).
# In production the frontend and the API share one domain, so no origin is
# allowed by default (D-78).
CORS_ALLOWED_ORIGINS = env_list(
    "DJANGO_CORS_ALLOWED_ORIGINS", "http://localhost:3000" if DEBUG else ""
)
CORS_URLS_REGEX = r"^/api/.*$"
# Login uses session cookies (D-79), so the development frontend sends credentials.
CORS_ALLOW_CREDENTIALS = True

# Production runs behind CloudFront and Nginx on the frontend's domain (D-78).
# CloudFront ends HTTPS; Nginx overwrites X-Forwarded-Proto from CloudFront's
# CloudFront-Forwarded-Proto header, so Django can trust it.
if not DEBUG:
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    # CloudFront redirects HTTP to HTTPS and adds HSTS (response headers policy).
    SILENCED_SYSTEM_CHECKS = ["security.W004", "security.W008"]
CSRF_TRUSTED_ORIGINS = env_list(
    "DJANGO_CSRF_TRUSTED_ORIGINS", "http://localhost:3000" if DEBUG else ""
)


# Applications: Django, allauth (D-73), and one Django app per module (D-72).

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "allauth",
    "allauth.account",
    "allauth.headless",
    "allauth.socialaccount",
    "allauth.socialaccount.providers.google",
    "anatomy",
    "clinical_knowledge",
    "assessment",
    "content",
    "accounts",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    # Content and allauth messages follow the Accept-Language header (D-98).
    "django.middleware.locale.LocaleMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "allauth.account.middleware.AccountMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"


# Database: PostgreSQL (D-04, D-66). Values come from the Dev Container or the
# production environment.

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "HOST": os.environ.get("DB_HOST", "localhost"),
        "PORT": os.environ.get("DB_PORT", "5432"),
        "NAME": os.environ.get("DB_NAME", ""),
        "USER": os.environ.get("DB_USER", ""),
        "PASSWORD": os.environ.get("DB_PASSWORD", ""),
    }
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"


# Authentication: Django users for admins and optional end-user accounts (D-73).

AUTHENTICATION_BACKENDS = [
    "django.contrib.auth.backends.ModelBackend",
    "allauth.account.auth_backends.AuthenticationBackend",
]

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# Accounts collect email only (D-53).
ACCOUNT_LOGIN_METHODS = {"email"}
ACCOUNT_SIGNUP_FIELDS = ["email*", "password1*", "password2*"]
ACCOUNT_EMAIL_VERIFICATION = "mandatory"
# Verifying the email logs the user in, only in the browser session that signed up (D-79).
ACCOUNT_LOGIN_ON_EMAIL_CONFIRMATION = True

# The Next.js frontend draws every login screen and calls allauth's headless API
# in browser mode: session cookie plus CSRF token, no JWT (D-79). allauth's own
# HTML pages are turned off.
HEADLESS_ONLY = True
HEADLESS_CLIENTS = ("browser",)

# Links in account emails open frontend pages. Static Export cannot prerender a
# page per key, so the key is a query parameter. In production the paths stay
# relative and use the request's domain (D-78); in development the frontend
# runs on another port. The locale follows the request (D-98).
FRONTEND_URL = os.environ.get("DJANGO_FRONTEND_URL", "http://localhost:3000" if DEBUG else "")
# The links are written for English; the adapter swaps in the request's locale (D-98).
HEADLESS_ADAPTER = "accounts.adapters.HeadlessAdapter"
HEADLESS_FRONTEND_URLS = {
    "account_confirm_email": f"{FRONTEND_URL}/en/account/verify-email/?key={{key}}",
    "account_reset_password": f"{FRONTEND_URL}/en/account/reset-password/",
    "account_reset_password_from_key": f"{FRONTEND_URL}/en/account/reset-password/key/?key={{key}}",
    "account_signup": f"{FRONTEND_URL}/en/account/signup/",
    "socialaccount_login_error": f"{FRONTEND_URL}/en/account/login/",
}

# Google sign-in (D-80). The client ID and secret come from the environment and
# are never committed. Without them, Google is not offered.
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")
SOCIALACCOUNT_PROVIDERS = {
    "google": {
        # Email only (D-53): no profile scope, so no name or picture is requested.
        "SCOPE": ["openid", "email"],
        "AUTH_PARAMS": {"prompt": "select_account"},
        "APPS": (
            [{"client_id": GOOGLE_CLIENT_ID, "secret": GOOGLE_CLIENT_SECRET, "key": ""}]
            if GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
            else []
        ),
    }
}
# A Google login with a verified email that already has an account logs into
# that account and links Google to it. allauth removes a password set by someone
# who never verified that email, so an unverified sign-up cannot take it over.
SOCIALACCOUNT_EMAIL_AUTHENTICATION = True
SOCIALACCOUNT_EMAIL_AUTHENTICATION_AUTO_CONNECT = True
SOCIALACCOUNT_STORE_TOKENS = False
# Staff accounts (Django Admin) never sign in through Google (D-81).
SOCIALACCOUNT_ADAPTER = "accounts.adapters.SocialAccountAdapter"

# Optional login (D-50) can be switched off per environment (D-95). Off removes the
# login API and saved results from the backend, so it is enforced here, not only
# hidden in the frontend. The non-public staging environment runs with it off
# until an email service exists (T-53).
ACCOUNTS_ENABLED = os.environ.get("DJANGO_ACCOUNTS_ENABLED", "1") != "0"

# Draft content can be loaded with `load_content` in development, and in a
# deployed environment only when this is set explicitly (D-95, D-89).
CONTENT_LOADING_ALLOWED = DEBUG or os.environ.get("DJANGO_CONTENT_LOADING_ALLOWED") == "1"

# The email service is still open (T-53). In development, emails are printed
# to the console instead of being sent.
if DEBUG:
    MAILERS = {"default": {"BACKEND": "django.core.mail.backends.console.EmailBackend"}}


# Internationalization: English and Korean (D-37, D-97, D-98). The frontend sends
# the page's language in Accept-Language; anything else falls back to English.

LANGUAGE_CODE = "en"
LANGUAGES = [("en", "English"), ("ko", "Korean")]
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True


# Static files (used by Django Admin). Served under /api/ so the one CloudFront
# route to the backend covers them; Nginx serves STATIC_ROOT in production (D-78).

STATIC_URL = "api/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
