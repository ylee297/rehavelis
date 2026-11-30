# Rehavelis API

Django + Django Ninja backend, organized as a modular monolith (see `docs/decisions.md`, D-72).
Run everything inside the Dev Container.

```bash
uv run python manage.py migrate     # apply migrations
uv run python manage.py seed_placeholder  # PLACEHOLDER shoulder content (dev only, not clinical)
uv run python manage.py runserver 0.0.0.0:8000
uv run pytest                       # tests
uv run ruff check . && uv run ruff format --check .
```

- API: `/api/v1/` (OpenAPI docs at `/api/v1/docs`)
- Admin: `/admin/`

The assessment engine core is a pure function in `assessment/engine.py` (D-57);
`assessment/services.py` builds its input from the pinned assessment version.

Assessment versions are published from Django Admin (D-77): on a draft, run
"Collect knowledge", review the pinned lists, then run "Publish". Publication
is refused with a list of reasons when the draft fails its checks
(`assessment/publication.py`).
