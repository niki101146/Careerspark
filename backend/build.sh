#!/usr/bin/env bash
# Render build script for the Django API
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --no-input

# Aptitude tests are content, not demo users: safe to load on production (re-running only adds what is missing)
python manage.py seed_demo --tests-only

# Optional admin account: set DJANGO_SUPERUSER_USERNAME, DJANGO_SUPERUSER_EMAIL, DJANGO_SUPERUSER_PASSWORD on Render
if [[ -n "${DJANGO_SUPERUSER_USERNAME:-}" ]]; then
  python manage.py createsuperuser --no-input || true
fi
