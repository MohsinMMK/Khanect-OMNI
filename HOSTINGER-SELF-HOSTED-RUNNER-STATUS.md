# Hostinger Self-Hosted Runner Status (2026-03-13)

## Scope

This file summarizes what has been completed for the GitHub Actions migration to Hostinger VPS for `MohsinMMK/Khanect-OMNI`, and what is still blocked.

## What is working

### 1) Runner deployment on Hostinger VPS

- VPS project is deployed and running:
  - Project: `github-runner-khanect-omni-v2`
  - VM ID: `1222580`
  - Hostname: `srv1222580.hstgr.cloud`
- Runner containers are currently running:
  - `khanect-omni-runner`
  - `eventconnect-runner`
  - `khanect-web-runner`

### 2) Workflow `runs-on` migration completed for this repo

Updated workflow files to use the Hostinger runner labels:

- `self-hosted`
- `Linux`
- `X64`
- `khanect-omni`
- `v11`

Updated files:

- `.github/workflows/ci.yaml`
- `.github/workflows/deploy-staging.yaml`
- `.github/workflows/deploy-production.yaml`
- `.github/workflows/deploy-vercel.yaml`

### 3) Self-hosted behavior for missing deploy secrets

To avoid hard failures when deploy credentials are unavailable, production and Vercel workflows were updated to:

- Add prerequisite jobs that check required secrets
- Skip deploy jobs with notice when secrets are missing

This allows CI validation to continue without failing deploy jobs for missing infra secrets.

### 4) Changes pushed to GitHub

- `51ea5fc9` — `ci(actions): run CI on self-hosted runner`
- `fd57d027` — `ci(actions): run staging deploy on self-hosted runner`
- `fb066377` — `ci(actions): run deploy workflows on self-hosted runner`
- `65f7a9b7` — `docs: add khanect-omni self-hosted runner follow-up notes`
- `5ce316f5` — `ci(actions): skip deploy jobs when required secrets are missing`

## What is not working / still blocked

### 1) GitHub Actions CLI access from this environment

- `gh run view` and `gh run list` frequently fail from the runtime due blocked outbound access to `api.github.com` (`dial tcp ... 443`).
- Because of this, I cannot fetch exact failed-step logs directly in this environment.
- I can still update files and push commits, but run verification details must be pulled from your networked shell.

### 2) Deploy actions intentionally skipped due missing secrets

- `deploy-staging.yaml` uses:
  - `DIGITALOCEAN_ACCESS_TOKEN`
  - `DOKS_CLUSTER_ID`
- `deploy-production.yaml` now requires:
  - `DIGITALOCEAN_ACCESS_TOKEN`
  - `DOKS_CLUSTER_ID_PROD`
- `deploy-vercel.yaml` now requires:
 - `VERCEL_TOKEN`
- Since these secrets are not configured, deploy jobs are skipped with notices (not hard errors), as designed.

### 3) Open CI failures outside this migration

- You mentioned “many errors in workflows.” Those failures may be pre-existing repo/test issues rather than runner registration/migration issues.
- I cannot diagnose exact failing step text in this runtime due the GitHub API access restriction mentioned above.

## Current status of last known staging run

- Run checked previously: `23028264929…` (latest observed push-triggered staging run)
- Observed behavior: staging prereq/check ran and succeeded when present; deploy checks still depend on secrets and can be skipped by design.

## What to do next

1. From a machine with GitHub API access, capture one failing run:
   - `gh run list --workflow "CI" --limit 5`
   - `gh run view <run-id> --json jobs --jq '.jobs[] | "\(.name) | \(.conclusion) | \(.databaseId)"'`
   - `gh run view <run-id> --job <job-id> --log`
2. Share the failing step outputs; then I can patch only the failing workflow logic.
3. If/when you add missing secrets, rerun:
   - `Deploy Staging`
   - `Deploy Production`
   - `Deploy Vercel`

## Notes

- Runner registration/online state is healthy on Hostinger.
- Migration from GitHub-hosted to self-hosted runner labels for this repo is implemented and pushed.
- Remaining work is now mostly **runtime verification and secret-driven deploy enablement**, not workflow-targeting changes.
