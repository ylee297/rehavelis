# Production backend image (D-17, D-59, D-95). Not the development workspace
# image (.devcontainer/Dockerfile); both use the same Python version and the
# same uv lock file.

FROM ghcr.io/astral-sh/uv:0.13.10 AS uv

FROM python:3.15.2-slim-trixie

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH"

COPY --from=uv /uv /usr/local/bin/uv

WORKDIR /app

# Dependencies first, so code changes do not reinstall them. Development tools
# (pytest, ruff) are left out.
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY . .

RUN groupadd --system app && useradd --system --gid app --home /app app \
    && mkdir -p /app/staticfiles /app/.gunicorn && chown -R app:app /app/staticfiles /app/.gunicorn
USER app

EXPOSE 8000

# Migrations and collectstatic run at container start (docker-entrypoint.sh);
# gunicorn serves the WSGI app behind Nginx.
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "2", "--access-logfile", "-"]
