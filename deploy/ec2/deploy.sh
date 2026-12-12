#!/bin/sh
# Runs on the EC2 instance (through AWS Systems Manager from GitHub Actions, D-95).
# Usage: deploy.sh <image-uri>
#  1. Writes the environment files (Django, Nginx) from AWS Secrets Manager and
#     the non-secret settings in Systems Manager Parameter Store (deploy/cdk, D-96).
#  2. Pulls the new image from Amazon ECR and restarts the containers.
# The instance role allows reading only these values and pulling from this ECR
# repository. Nothing secret is printed or passed on a command line.
set -eu

IMAGE="$1"
export AWS_REGION="${AWS_REGION:-us-east-2}"
DIR=/opt/rehavelis

umask 077
python3 - "$DIR/api.env" "$DIR/nginx.env" <<'PY'
import json, subprocess, sys

def aws(*args):
    return subprocess.run(["aws", *args, "--output", "text"], check=True,
                          capture_output=True, text=True).stdout.strip()

def secret(name):
    return aws("secretsmanager", "get-secret-value", "--secret-id", name, "--query", "SecretString")

api = json.loads(aws("ssm", "get-parameter", "--name", "/rehavelis/staging/api-config",
                     "--query", "Parameter.Value"))
db = json.loads(secret("rehavelis/staging/db"))
api.update({
    "DJANGO_SECRET_KEY": secret("rehavelis/staging/django-key"),
    "DB_HOST": db["host"],
    "DB_PORT": str(db["port"]),
    "DB_NAME": db["dbname"],
    "DB_USER": db["username"],
    "DB_PASSWORD": db["password"],
})
with open(sys.argv[1], "w") as f:
    f.writelines(f"{key}={value}\n" for key, value in api.items())
with open(sys.argv[2], "w") as f:
    f.write(f"ORIGIN_VERIFY={secret('rehavelis/staging/origin-verify')}\n")
PY

REGISTRY="${IMAGE%%/*}"
aws ecr get-login-password | docker login --username AWS --password-stdin "$REGISTRY" >/dev/null

cd "$DIR"
API_IMAGE="$IMAGE" docker compose pull api
API_IMAGE="$IMAGE" docker compose up -d
docker image prune -f >/dev/null
