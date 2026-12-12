#!/bin/sh
# Copies the staging stack's outputs into the GitHub "staging" environment
# (variables) and sets the STAGING_AUTHORIZATION secret from the generated site
# password (D-95, D-96). Needs the AWS CLI (logged in) and the GitHub CLI.
# The password goes from Secrets Manager straight to GitHub; it is never printed.
set -eu

STACK=RehavelisStaging
REGION=us-east-2

output() {
  aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
    --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text
}

for pair in AWS_REGION:AwsRegion AWS_ROLE_ARN:AwsRoleArn ECR_REPOSITORY:EcrRepository \
  EC2_INSTANCE_ID:Ec2InstanceId S3_BUCKET:S3Bucket \
  CLOUDFRONT_DISTRIBUTION_ID:CloudFrontDistributionId SITE_URL:SiteUrl; do
  gh variable set "${pair%%:*}" --env staging --body "$(output "${pair#*:}")"
done

aws secretsmanager get-secret-value --region "$REGION" --secret-id rehavelis/staging/site-password \
  --query SecretString --output text \
  | python3 -c 'import base64, sys; print("Basic " + base64.b64encode(("rehavelis:" + sys.stdin.read().strip()).encode()).decode(), end="")' \
  | gh secret set STAGING_AUTHORIZATION --env staging
echo "GitHub staging environment updated."
