#!/bin/sh
# Runs on the EC2 instance (through AWS Systems Manager from GitHub Actions, D-95).
# Usage: deploy.sh <image-uri>
#  1. Writes the environment files (Django, Nginx) from AWS Secrets Manager.
#  2. Pulls the new image from Amazon ECR and restarts the containers.
# The instance role allows reading only this secret and pulling from this ECR
# repository. Nothing secret is printed.
set -eu

IMAGE="$1"
REGION="${AWS_REGION:-us-west-1}"
SECRET_ID="${SECRET_ID:-rehavelis/staging/api}"
DIR=/opt/rehavelis

umask 077
# One JSON secret: ORIGIN_VERIFY goes to Nginx only, everything else to Django.
aws secretsmanager get-secret-value --region "$REGION" --secret-id "$SECRET_ID" \
  --query SecretString --output text \
  | python3 -c '
import json, sys
values = json.load(sys.stdin)
with open(sys.argv[1], "w") as api, open(sys.argv[2], "w") as nginx:
    for key, value in values.items():
        print(f"{key}={value}", file=nginx if key == "ORIGIN_VERIFY" else api)
' "$DIR/api.env" "$DIR/nginx.env"

REGISTRY="${IMAGE%%/*}"
aws ecr get-login-password --region "$REGION" | docker login --username AWS --password-stdin "$REGISTRY" >/dev/null

cd "$DIR"
API_IMAGE="$IMAGE" docker compose pull api
API_IMAGE="$IMAGE" docker compose up -d
docker image prune -f >/dev/null
