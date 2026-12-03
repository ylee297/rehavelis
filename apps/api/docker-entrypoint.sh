#!/bin/sh
# Container start for the production backend (D-95): apply migrations, collect
# Django Admin's static files into the volume Nginx serves, then run the command.
set -e
python manage.py migrate --noinput
python manage.py collectstatic --noinput
exec "$@"
