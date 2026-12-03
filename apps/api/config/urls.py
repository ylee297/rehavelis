"""Root URLs: Django Admin (content management starting point, D-72), the API,
and allauth's headless login API for the frontend (D-79)."""

from django.conf import settings
from django.contrib import admin
from django.urls import include, path

from config.api import api

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", api.urls),
]

# Login can be switched off per environment (D-95).
if settings.ACCOUNTS_ENABLED:
    urlpatterns += [
        path("api/auth/", include("allauth.headless.urls")),
        # Provider callbacks only (HEADLESS_ONLY), for example
        # /api/accounts/google/login/callback/ (D-80).
        path("api/accounts/", include("allauth.urls")),
    ]
