# Rehavelis API

Django + Django Ninja backend, organized as a modular monolith (see `docs/decisions.md`, D-72).
Run everything inside the Dev Container.

```bash
uv run python manage.py migrate     # apply migrations
uv run python manage.py runserver 0.0.0.0:8000
uv run pytest                       # tests
uv run ruff check . && uv run ruff format --check .
```

- API: `/api/v1/` (OpenAPI docs at `/api/v1/docs`)
- Admin: `/admin/`
