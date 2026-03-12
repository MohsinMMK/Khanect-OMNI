# Hostinger Runner Migration Handoff (Next Actions)

## Immediate goal
Get the exact failing workflow steps (from GitHub) and patch only the root cause.

## Quick commands to run now

```powershell
cd D:\Khanect OMNI
gh run list --workflow "CI" --limit 10
gh run list --workflow "Deploy Staging" --limit 10
gh run list --workflow "Deploy Production" --limit 10
gh run list --workflow "Deploy Vercel" --limit 10
```

## Inspect failed runs

For each failed run ID:

```powershell
$runId = <RUN_ID>
gh run view $runId --json jobs --jq '.jobs[] | "\(.name) | \(.conclusion) | \(.databaseId)"'
```

Then fetch each failed job log:

```powershell
gh run view <RUN_ID> --job <JOB_ID> --log
```

If output is too large, use:

```powershell
gh run view <RUN_ID> --job <JOB_ID> --log > run-<JOB_ID>.log
```

Copy the red/error snippets from the logs and send them back.

## Current branch state you can trust

- Hostinger runner migration commits already on `master`:
  - `fb066377`  
  - `5ce316f5`
- Runner status doc:
  - `2d7a6736`

## Current expected behavior (important)

- `deploy-staging.yaml` still requires:
  - `DIGITALOCEAN_ACCESS_TOKEN`
  - `DOKS_CLUSTER_ID`
- `deploy-production.yaml` now also requires:
  - `DIGITALOCEAN_ACCESS_TOKEN`
  - `DOKS_CLUSTER_ID_PROD`
- `deploy-vercel.yaml` now requires:
  - `VERCEL_TOKEN`
- If any of these are missing, deploy jobs should be **skipped with a notice**, not failed.

## Decision tree

- If failures are only deploy jobs:
  - add missing secrets in repo settings and rerun those workflows
- If CI jobs are failing:
  - share the failing step output and I’ll patch only those jobs
- If new failures are from existing checks not related to runners:
  - keep workflow runner migration as-is and fix those specific tests/tools

## Optional one-liner for status after your run

```powershell
gh run list --workflow "Deploy Staging" --limit 1
```

Expect: queueing to self-hosted runner labels (`self-hosted`, `khanect-omni`, `v11`) once jobs execute.
