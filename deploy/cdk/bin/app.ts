#!/usr/bin/env node
// Rehavelis infrastructure as code (D-96). AWS CDK generates the CloudFormation
// template; `npx cdk deploy` creates or updates the stack.
import { App } from "aws-cdk-lib";
import { StagingStack } from "../lib/staging-stack";

const app = new App();

// Non-public staging (D-95). us-east-2 is the only region this AWS account's
// organization allows.
new StagingStack(app, "RehavelisStaging", {
  env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: "us-east-2" },
  githubRepository: "ylee297/rehavelis",
  description: "Rehavelis non-public staging (D-95, D-96)",
});
