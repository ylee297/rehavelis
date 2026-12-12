# Deploying the Non-Public Staging Environment

How the staging environment decided in [D-95](decisions.md#d-95-non-public-staging-deployment) is set up and run, for the project owner. Region: **us-east-2** (the only region the AWS account's organization allows). All AWS resources are one CloudFormation stack, `RehavelisStaging`, defined with the AWS CDK in `deploy/cdk/` ([D-96](decisions.md#d-96-infrastructure-as-code-with-the-aws-cdk)). Do not change these resources by hand in the console; change the code and deploy it.

Staging is **not public**: the whole site is behind a password, login is off, and search engines are told not to index it. The draft content is not reviewed (D-89), so do not share the address or password beyond people helping to test.

## Overview

```text
Browser ──HTTPS──> CloudFront (dxxxx.cloudfront.net, password function)
                     ├── default  ──> S3 bucket (Static Export, private, OAC)
                     └── /api/*, /admin/* ──HTTP + X-Origin-Verify──> EC2 :80 (Elastic IP)
                                                   Nginx ──> Django (gunicorn) ──> RDS PostgreSQL
GitHub Actions (OIDC role) ──> ECR (images), Systems Manager (deploy on EC2), S3, CloudFront
```

Repository files used: `deploy/cdk/` (the stack), `apps/api/Dockerfile`, `deploy/ec2/` (Compose file, deploy script), `deploy/nginx/default.conf.template`, `deploy/cloudfront/basic-auth.js`, `.github/workflows/`.

What the stack creates (`deploy/cdk/lib/staging-stack.ts`):

| Part | Resources |
|---|---|
| Network | Default VPC; security group `rehavelis-ec2` (port 80 from CloudFront's origin-facing prefix list only); `rehavelis-rds` (5432 from `rehavelis-ec2` only) |
| Database | RDS PostgreSQL 18, `rehavelis-staging`, db.t4g.micro, 20 GB gp3, single-AZ, not public, encrypted, backups 1 day (the most the account's free plan allows), deletion protection on |
| Backend | EC2 `rehavelis-staging`, t4g.small, Amazon Linux 2023 arm64, Docker and the Compose plugin, Elastic IP, no SSH (Systems Manager only); ECR repository `rehavelis-api` (immutable tags, scan on push, last 10 images) |
| Frontend | Private S3 bucket; CloudFront with origin access control, the password function, HSTS and `X-Robots-Tag: noindex, nofollow`; `/api/*` and `/admin/*` to EC2 with caching off |
| Secrets | Secrets Manager: `rehavelis/staging/db`, `django-key`, `origin-verify`, `site-password` (all generated); Parameter Store: `/rehavelis/staging/api-config` (not secret) |
| Access | IAM role `rehavelis-ec2` (read the values above, pull images); GitHub OIDC provider and role `rehavelis-github-staging`, usable only by this repository's `staging` environment |

No secret value is in the repository or in the CloudFormation template; Secrets Manager generates them.

## Cost (rough)

Fixed monthly costs, mostly independent of traffic: EC2 t4g.small, RDS db.t4g.micro with 20 GB storage, one Elastic IP, four secrets, and small amounts for ECR storage, S3, and CloudFront. Expect tens of US dollars a month. Check the current numbers in the AWS Pricing Calculator, and set a **budget alert** (Billing, Budgets) so surprises are caught early. The database can be stopped when not testing (RDS starts again by itself after 7 days); the EC2 instance can be stopped too, and keeps its address because of the Elastic IP.

## 1. One-time setup on your machine

Needed: Node.js (the version in `.github/workflows/deploy-frontend.yml`), the AWS CLI, and the GitHub CLI (`gh auth login`). These run on the Mac, not in the Dev Container, because they use your AWS login.

```sh
aws login                      # your AWS account; the session expires after some hours
cd deploy/cdk
npm ci
npx cdk bootstrap              # once per account and region: creates the CDKToolkit stack
```

## 2. Create or update the stack

```sh
cd deploy/cdk
npx cdk diff                   # shows what would change; read it before deploying
npx cdk deploy                 # creates or updates RehavelisStaging (the first run takes about 15 minutes)
```

Never commit `cdk.out/`. Do commit `cdk.context.json`: it pins the looked-up values (default VPC, AMI), so a new Amazon Linux release does not replace the EC2 instance. To move to a newer AMI on purpose, run `npx cdk context --reset <key>` and deploy.

## 3. GitHub environment

The repository needs an environment named **`staging`** (Settings, Environments; optionally require your approval before each run). Then copy the stack outputs into it:

```sh
deploy/cdk/github-env.sh
```

This sets the variables `AWS_REGION`, `AWS_ROLE_ARN`, `ECR_REPOSITORY`, `EC2_INSTANCE_ID`, `S3_BUCKET`, `CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL`, and the secret `STAGING_AUTHORIZATION` (built from the site password, never printed). Run it again whenever the stack outputs change.

## 4. First deployment

Run the workflows from the Actions tab (or `gh workflow run`), in this order:

1. **Deploy backend (staging):** builds the arm64 image, pushes it to ECR, and starts Nginx and Django on EC2 (migrations run at start).
2. **Load content (staging):** loads all eight regions into RDS.
3. **Deploy frontend (staging):** builds the Static Export (reading the public pages through the password) and uploads it.

## 5. Signing in and checking

User name: **`rehavelis`**. Password: Secrets Manager, secret `rehavelis/staging/site-password`, "Retrieve secret value" in the console (or `aws secretsmanager get-secret-value --region us-east-2 --secret-id rehavelis/staging/site-password`). Keep it in your password manager.

Open the `SiteUrl` output (`https://dxxxx.cloudfront.net/en/`) and check:

- `/api/v1/health` reports `"database": "ok"`.
- The body map shows the eight regions, and an assessment runs to a result.
- There is no "Log in" link, and `/api/auth/browser/v1/config` returns 404 (login off).
- Without the password, every page returns 401.

**Django Admin** (optional): Systems Manager, Session Manager, connect to `rehavelis-staging`, then `cd /opt/rehavelis && sudo API_IMAGE=unused docker compose exec api python manage.py createsuperuser`, and sign in at `/admin/`.

**Error pages:** a missing static file (S3 answers 403) is shown as `/404.html` with status 404. Only 403 is mapped, because CloudFront error pages apply to every origin and the API's own 404 responses must stay JSON. A 403 from the API is therefore also shown as the 404 page.

## Later deployments

- Backend change: run "Deploy backend".
- Content change: update the region file and versions (content README), run "Deploy backend", then "Load content", then "Deploy frontend" (public pages are built in).
- Frontend change: run "Deploy frontend".
- Infrastructure change: edit `deploy/cdk/`, then `npx cdk diff` and `npx cdk deploy`; run `github-env.sh` if outputs changed.
- New site password: rotate the secret value in Secrets Manager (letters and digits only), run `npx cdk deploy --force` so CloudFront gets it, then `github-env.sh`.

## Removing staging

`npx cdk destroy` removes the stack. Turn off RDS deletion protection first (in the code, then deploy). RDS leaves a final snapshot; the ECR repository and the S3 bucket are kept and must be deleted by hand if no longer needed.

## Before a public launch (not now)

Professional review (T-06), legal review (T-02, T-14) including the production region, a domain with Route 53 and an ACM certificate in us-east-1, the CloudFront VPC origin with EC2 in a private subnet (D-78), an email service before turning login on (T-53), monitoring and alarms (CloudWatch), and removing `DJANGO_CONTENT_LOADING_ALLOWED`. Production gets its own stack in `deploy/cdk/`.
