# Development workspace image (D-58, D-59, D-62)
# One container with Python 3.15 + uv (backend) and Node.js 26 + npm (frontend).
# This is NOT the production backend image; that lives in apps/api/Dockerfile (D-59).

FROM node:26.13.1-trixie-slim AS node
FROM ghcr.io/astral-sh/uv:0.13.10 AS uv

FROM python:3.15.2-slim-trixie

# Basic tools for development
RUN apt-get update \
    && apt-get install -y --no-install-recommends git curl ca-certificates openssh-client procps libatomic1 \
    && rm -rf /var/lib/apt/lists/*

# Node.js and npm from the official Node image
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# uv from the official uv image
COPY --from=uv /uv /uvx /usr/local/bin/

# Non-root user for development
ARG USERNAME=vscode
ARG USER_UID=1000
ARG USER_GID=1000
RUN groupadd --gid ${USER_GID} ${USERNAME} \
    && useradd --uid ${USER_UID} --gid ${USER_GID} --create-home --shell /bin/bash ${USERNAME}

USER ${USERNAME}
