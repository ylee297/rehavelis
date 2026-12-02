# Rehavelis API

Django + Django Ninja backend, organized as a modular monolith (see `docs/decisions.md`, D-72).
Run everything inside the Dev Container.

```bash
uv run python manage.py migrate     # apply migrations
uv run python manage.py seed_placeholder  # PLACEHOLDER shoulder content (dev only, not clinical)
uv run python manage.py load_content shoulder  # DRAFT region content from content_files/ (dev only, not reviewed, D-91)
uv run python manage.py runserver 0.0.0.0:8000
uv run pytest                       # tests
uv run ruff check . && uv run ruff format --check .
```

- API: `/api/v1/` (OpenAPI docs at `/api/v1/docs`); assessable regions at `/api/v1/regions` (D-87)
- Admin: `/admin/`
- Login API for the frontend: `/api/auth/browser/v1/` (django-allauth headless, D-79)
- Saved results and account deletion: `/api/v1/results`, `/api/v1/account` (login session + CSRF, D-83).
  Run `uv run python manage.py purge_expired_results` daily in production (T-15).
- Public pages and sources for the web build: `/api/v1/public/pages`, `/api/v1/public/pages/{key}`,
  `/api/v1/public/sources` (read-only, published content only, D-90)

The assessment engine core is a pure function in `assessment/engine.py` (D-57);
`assessment/services.py` builds its input from the pinned assessment version.

Assessment versions are published from Django Admin (D-77): on a draft, run
"Collect knowledge", review the pinned lists, then run "Publish". Publication
is refused with a list of reasons when the draft fails its checks
(`assessment/publication.py`).

Evidence (D-84): sources are `EvidenceSource` rows (Admin: Clinical Knowledge →
Evidence sources). Each knowledge version and each assessment question has an
Evidence section that links it to sources with a page or section. Evidence can
change only while the version is a draft; released content needs a new version.

Public pages (D-90) are edited in Admin: Content → Education pages (identity) and
Education page versions (title, summary, sections). Sections are a JSON list of
`{"heading": "...", "paragraphs": ["..."]}`. Publish a version by setting its status;
the site shows it after the next web build.

Region content (D-91) lives in `content_files/`: `sources.json`, `observations.json`,
and `regions/<key>.json`. `load_content` is all or nothing and safe to repeat: identical
versions are reused, and a changed item needs a higher version in the file (published
content never changes, D-49).

## Production settings (D-78)

Production runs behind CloudFront and Nginx on the frontend's domain
(`/api/*` and `/admin/*`). With `DJANGO_DEBUG` unset, cookies are `Secure` and
HTTPS is read from `X-Forwarded-Proto`, which Nginx must set from CloudFront.

| Variable | Production value |
|---|---|
| `DJANGO_SECRET_KEY` | A secret (never committed) |
| `DJANGO_ALLOWED_HOSTS` | The public domain |
| `DJANGO_CORS_ALLOWED_ORIGINS` | Empty (same origin) |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Empty, unless CloudFront does not forward Host |
| `DJANGO_FRONTEND_URL` | Empty: account email links use the request's domain (D-79) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | The production Google OAuth client (D-80). Empty hides Google |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Amazon RDS |

Check with `DJANGO_DEBUG=0 uv run python manage.py check --deploy`.
Static files are collected with `collectstatic` and served by Nginx at `/api/static/`.

## Google sign-in (D-80)

Optional. Put a Google OAuth client in `.devcontainer/.env` (`GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`) and rebuild the Dev Container. Authorized redirect URIs:

- Development: `http://localhost:8000/api/accounts/google/login/callback/`
- Production: `https://<domain>/api/accounts/google/login/callback/`
