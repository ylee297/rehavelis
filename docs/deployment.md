# Deploying the Non-Public Staging Environment

Step-by-step setup of the staging environment decided in [D-95](decisions.md#d-95-non-public-staging-deployment), for the project owner. Region: **us-west-1** unless a step says otherwise. Everything is created by hand in the AWS console (infrastructure as code is T-42).

Staging is **not public**: the whole site is behind a password, login is off, and search engines are told not to index it. The draft content is not reviewed (D-89), so do not share the address or password beyond people helping to test.

## Overview

```text
Browser ──HTTPS──> CloudFront (dxxxx.cloudfront.net, password function)
                     ├── default  ──> S3 bucket (Static Export, private, OAC)
                     └── /api/*, /admin/* ──HTTP + X-Origin-Verify──> EC2 :80
                                                   Nginx ──> Django (gunicorn) ──> RDS PostgreSQL
GitHub Actions (OIDC role) ──> ECR (images), Systems Manager (deploy on EC2), S3, CloudFront
```

Repository files used: `apps/api/Dockerfile`, `deploy/ec2/` (Compose file, deploy script), `deploy/nginx/default.conf.template`, `deploy/cloudfront/basic-auth.js`, `.github/workflows/`.

## Cost (rough)

Fixed monthly costs, mostly independent of traffic: EC2 t4g.small, RDS db.t4g.micro with 20 GB storage, one public IPv4 address, and small amounts for Secrets Manager, ECR storage, S3, and CloudFront. Expect tens of US dollars a month. Check the current numbers in the AWS Pricing Calculator, and set a **budget alert** first (Billing, Budgets) so surprises are caught early. Stopping the EC2 instance and RDS database when not testing reduces cost (RDS restarts itself after 7 days stopped).

## 1. Values to prepare

Create these and keep them in a password manager. Never commit them.

| Name | How to create |
|---|---|
| Staging user name and password | Any user name and a long random password |
| `STAGING_AUTHORIZATION` | `Basic ` followed by base64 of `user:password` (for example `printf 'user:password' \| base64`) |
| `DJANGO_SECRET_KEY` | A long random string (50+ characters) |
| Database password | A long random string without `@`, `/`, `"` or spaces |
| `ORIGIN_VERIFY` | A long random string (CloudFront sends it; Nginx checks it) |

## 2. Amazon ECR (backend images)

1. ECR, Create repository: private, name `rehavelis-api`, image tag mutability "Immutable", scan on push on.
2. Add a lifecycle rule that keeps the last 10 images.

## 3. Networking

Use the default VPC in us-west-1.

1. Security group **`rehavelis-ec2`**: inbound TCP 80 from the managed prefix list **`com.amazonaws.global.cloudfront.origin-facing`**; no other inbound rules (no SSH; Systems Manager is used instead). Outbound: all.
2. Security group **`rehavelis-rds`**: inbound TCP 5432 from the security group `rehavelis-ec2` only.

## 4. Amazon RDS for PostgreSQL

1. Create database: Standard create, PostgreSQL **18**, template "Free tier" or "Dev/Test", single-AZ.
2. Instance `db.t4g.micro`, storage gp3 20 GB, storage autoscaling off.
3. Identifier `rehavelis-staging`; master user name `rehavelis`; the database password from step 1.
4. Connectivity: default VPC, **Public access: No**, security group `rehavelis-rds`.
5. Additional configuration: initial database name `rehavelis`; automated backups 7 days; encryption on; deletion protection on.
6. Note the **endpoint** host name.

## 5. AWS Secrets Manager

Create one secret, type "Other type of secret", name **`rehavelis/staging/api`**, with these key/value pairs:

| Key | Value |
|---|---|
| `DJANGO_SECRET_KEY` | from step 1 |
| `DJANGO_ALLOWED_HOSTS` | the CloudFront domain (fill in after step 8, for example `d1234abcd.cloudfront.net`) |
| `DB_HOST` | the RDS endpoint |
| `DB_PORT` | `5432` |
| `DB_NAME` | `rehavelis` |
| `DB_USER` | `rehavelis` |
| `DB_PASSWORD` | from step 1 |
| `DJANGO_ACCOUNTS_ENABLED` | `0` |
| `DJANGO_CONTENT_LOADING_ALLOWED` | `1` |
| `ORIGIN_VERIFY` | from step 1 |

`DJANGO_DEBUG` is **not** set (production settings, D-78).

## 6. IAM role for the EC2 instance

Create a role for EC2 named `rehavelis-ec2`:

- AWS managed policy **`AmazonSSMManagedInstanceCore`** (Systems Manager).
- AWS managed policy **`AmazonEC2ContainerRegistryReadOnly`** (pull images), or a narrower inline policy for the `rehavelis-api` repository.
- Inline policy to read the one secret (replace the account ID):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:us-west-1:ACCOUNT_ID:secret:rehavelis/staging/api-*"
    }
  ]
}
```

## 7. Amazon EC2

1. Launch instance: name `rehavelis-staging`, **Amazon Linux 2023 (arm64)**, type **t4g.small**, no key pair (Systems Manager is used), default VPC with a public subnet and auto-assigned public IP, security group `rehavelis-ec2`, IAM instance profile `rehavelis-ec2`, 20 GB gp3.
2. In "Advanced details, Metadata", keep IMDSv2 required.
3. In "User data", install Docker and the Compose plugin. Take the current Compose release version for `linux-aarch64` from the Docker Compose releases page on GitHub and set it below:

```sh
#!/bin/sh
dnf install -y docker
systemctl enable --now docker
COMPOSE_VERSION=vX.Y.Z   # current release, checked by hand
mkdir -p /usr/local/lib/docker/cli-plugins
curl -fsSL -o /usr/local/lib/docker/cli-plugins/docker-compose \
  "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/docker-compose-linux-aarch64"
chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
mkdir -p /opt/rehavelis
```

4. After launch, check in Systems Manager, Fleet Manager, that the instance appears as managed. Note the **instance ID** and its **public IPv4 DNS** name.

## 8. Amazon S3 and CloudFront

**S3 bucket:** create a bucket in us-west-1 (for example `rehavelis-staging-web-ACCOUNT_ID`), Block all public access on, no static website hosting.

**CloudFront Function:** CloudFront, Functions, Create `rehavelis-staging-access` (cloudfront-js-2.0). Paste `deploy/cloudfront/basic-auth.js`, replace `REPLACE_WITH_BASE64` with the base64 value from step 1 (the part after `Basic `), then Save and Publish.

**Response headers policy:** create `rehavelis-staging-headers` with Strict-Transport-Security on (max age 1 year) and a custom header `X-Robots-Tag: noindex, nofollow`.

**Distribution:**

1. Origin 1: the S3 bucket, with **Origin access control** (create a new OAC; copy the bucket policy CloudFront offers into the bucket).
2. Origin 2: the EC2 public IPv4 DNS name, protocol **HTTP only**, port 80, and a custom header **`X-Origin-Verify`** with the `ORIGIN_VERIFY` value.
3. Default behavior (origin 1): redirect HTTP to HTTPS; managed cache policy CachingOptimized; response headers policy `rehavelis-staging-headers`; viewer request function `rehavelis-staging-access`.
4. Behaviors `/api/*` and `/admin/*` (origin 2): redirect HTTP to HTTPS; all HTTP methods; managed cache policy **CachingDisabled**; managed origin request policy **AllViewerAndCloudFrontHeaders-2022-06** (forwards Host, cookies, query strings, and `CloudFront-Forwarded-Proto`); the same response headers policy and function.
5. Error pages: 403 and 404 from S3 respond with `/404.html` and status 404.
6. No alternate domain name (CloudFront's default certificate). Price class "North America and Europe" is enough for staging.
7. Note the **distribution ID** and **domain** (`dxxxx.cloudfront.net`), and put the domain into `DJANGO_ALLOWED_HOSTS` in the secret (step 5).

## 9. GitHub OIDC role for the workflows

1. IAM, Identity providers, add **OpenID Connect**: provider URL `https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`.
2. Create role `rehavelis-github-staging` with a web identity trust policy (replace the account ID):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:ylee297/rehavelis:environment:staging"
        }
      }
    }
  ]
}
```

3. Inline permissions (replace the IDs and names):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "ecr:GetAuthorizationToken", "Resource": "*" },
    {
      "Effect": "Allow",
      "Action": ["ecr:BatchCheckLayerAvailability", "ecr:InitiateLayerUpload", "ecr:UploadLayerPart",
                 "ecr:CompleteLayerUpload", "ecr:PutImage", "ecr:BatchGetImage"],
      "Resource": "arn:aws:ecr:us-west-1:ACCOUNT_ID:repository/rehavelis-api"
    },
    {
      "Effect": "Allow",
      "Action": "ssm:SendCommand",
      "Resource": ["arn:aws:ec2:us-west-1:ACCOUNT_ID:instance/INSTANCE_ID",
                   "arn:aws:ssm:us-west-1::document/AWS-RunShellScript"]
    },
    { "Effect": "Allow", "Action": "ssm:GetCommandInvocation", "Resource": "*" },
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket", "s3:PutObject", "s3:DeleteObject"],
      "Resource": ["arn:aws:s3:::BUCKET", "arn:aws:s3:::BUCKET/*"]
    },
    {
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "arn:aws:cloudfront::ACCOUNT_ID:distribution/DISTRIBUTION_ID"
    }
  ]
}
```

## 10. GitHub repository settings

Settings, Environments, create **`staging`** (optionally require your approval before each run).

Environment variables:

| Variable | Value |
|---|---|
| `AWS_REGION` | `us-west-1` |
| `AWS_ROLE_ARN` | ARN of `rehavelis-github-staging` |
| `ECR_REPOSITORY` | `rehavelis-api` |
| `EC2_INSTANCE_ID` | the instance ID |
| `S3_BUCKET` | the bucket name |
| `CLOUDFRONT_DISTRIBUTION_ID` | the distribution ID |
| `SITE_URL` | `https://dxxxx.cloudfront.net` |

Environment secret: **`STAGING_AUTHORIZATION`** (`Basic ...` from step 1).

## 11. First deployment

Run the workflows from the Actions tab, in this order:

1. **Deploy backend (staging):** builds the arm64 image, pushes it to ECR, and starts Nginx and Django on EC2 (migrations run at start).
2. **Load content (staging):** loads all eight regions into RDS.
3. **Deploy frontend (staging):** builds the Static Export (reading the public pages through the password) and uploads it.

Then open `https://dxxxx.cloudfront.net/en/`, enter the staging user name and password, and check:

- `/api/v1/health` reports `"database": "ok"`.
- The body map shows the eight regions, and an assessment runs to a result.
- There is no "Log in" link, and `/api/auth/browser/v1/config` returns 404 (login off).
- Without the password, every page returns 401.

**Django Admin** (optional): run `python manage.py createsuperuser` inside the container through Systems Manager, Session Manager (`cd /opt/rehavelis && sudo API_IMAGE=unused docker compose exec api python manage.py createsuperuser`), then sign in at `/admin/`.

## Later deployments

- Backend change: run "Deploy backend".
- Content change: update the region file and versions (content README), run "Deploy backend", then "Load content", then "Deploy frontend" (public pages are built in).
- Frontend change: run "Deploy frontend".

## Before a public launch (not now)

Professional review (T-06), legal review (T-02, T-14), a domain with Route 53 and an ACM certificate in us-east-1, the CloudFront VPC origin with EC2 in a private subnet (D-78), an email service before turning login on (T-53), monitoring and alarms (CloudWatch), and removing `DJANGO_CONTENT_LOADING_ALLOWED`.
