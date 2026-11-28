import pytest


@pytest.mark.django_db
def test_frontend_origin_is_allowed(client, settings):
    settings.CORS_ALLOWED_ORIGINS = ["http://localhost:3000"]
    response = client.options(
        "/api/v1/health",
        HTTP_ORIGIN="http://localhost:3000",
        HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST",
        HTTP_ACCESS_CONTROL_REQUEST_HEADERS="content-type",
    )
    assert response["Access-Control-Allow-Origin"] == "http://localhost:3000"


@pytest.mark.django_db
def test_other_origins_are_not_allowed(client, settings):
    settings.CORS_ALLOWED_ORIGINS = ["http://localhost:3000"]
    response = client.get("/api/v1/health", HTTP_ORIGIN="https://example.com")
    assert "Access-Control-Allow-Origin" not in response
