# Khanect OMNI Self-Hosted Runner Follow-Up

**Date:** 2026-03-13
**Repository:** `MohsinMMK/Khanect-OMNI`
**Purpose:** Track the remaining work required to move GitHub Actions for this repository from GitHub-hosted runners to the Hostinger VPS self-hosted runner.

## Goal

Make `Khanect-OMNI` workflows run on the Hostinger VPS so GitHub-hosted Actions minutes are no longer required for this repository.

## Current State

- Hostinger VPS is available and running:
  - VM ID: `1222580`
  - Hostname: `srv1222580.hstgr.cloud`
- A GitHub self-hosted runner already exists for this repository:
  - Runner name: `khanect-omni-runner-v11`
  - Status: `online`
  - Labels:
    - `self-hosted`
    - `Linux`
    - `X64`
    - `khanect-omni`
    - `v11`
- Repository workflows are still targeting GitHub-hosted runners.
- Existing Actions runs can still fail before job execution if they target `ubuntu-latest`.

## Workflows That Still Need Migration

Update these workflow files to target the self-hosted runner instead of `ubuntu-latest`:

- `.github/workflows/ci.yaml`
- `.github/workflows/deploy-staging.yaml`
- `.github/workflows/deploy-production.yaml`
- `.github/workflows/deploy-vercel.yaml`

## Recommended Runner Target

Use explicit labels so jobs land only on the intended VPS runner:

```yaml
runs-on:
  - self-hosted
  - Linux
  - X64
  - khanect-omni
  - v11
```

## Execution Plan

### 1. Migrate CI first

Change only the `runs-on` target in:

- `.github/workflows/ci.yaml`

Reason:
- `CI` is the smallest blast-radius path to prove the runner works for this repo.
- It avoids mixing deployment behavior changes with runner migration.

### 2. Trigger and verify CI

After updating `ci.yaml`:

- push the workflow change
- trigger CI on the default branch
- confirm the job is picked up by `khanect-omni-runner-v11`
- confirm the run reaches job execution on the VPS

Success signal:
- the workflow starts on the self-hosted runner instead of failing due to GitHub-hosted billing limits

### 3. Migrate staging deployment

Once CI is confirmed on self-hosted:

- update `.github/workflows/deploy-staging.yaml`

Only change environment assumptions if the job actually depends on GitHub-hosted image defaults.

### 4. Decide production and Vercel separately

Do not move these blindly:

- `.github/workflows/deploy-production.yaml`
- `.github/workflows/deploy-vercel.yaml`

Check whether they rely on:

- preinstalled tools from GitHub-hosted images
- secrets or network assumptions specific to GitHub-hosted environments
- deployment access that should remain isolated from the VPS

## Smoke Test Checklist

For the first migrated workflow:

- runner remains `online` before dispatch
- workflow is queued against the self-hosted labels
- job is claimed by the Hostinger runner
- job logs show execution on the VPS
- runner returns to `idle/online` after completion

## Operational Checks

If the job does not start, check:

1. runner is still online in GitHub
2. workflow labels exactly match the registered runner labels
3. Docker container or runner service is still running on the VPS
4. the runner was registered to `MohsinMMK/Khanect-OMNI`, not another repository

## Known Constraint

Having a VPS is not enough by itself. The workflows must explicitly target the self-hosted runner. Until `runs-on` is changed away from `ubuntu-latest`, GitHub-hosted billing limits will still block execution.

## Definition of Done

This follow-up is complete when:

1. `ci.yaml` runs successfully on `khanect-omni-runner-v11`
2. staging workflow is migrated if needed
3. production and Vercel workflows are intentionally either migrated or left on hosted runners with a documented reason
4. `.planning` root files are updated only after the required green gate is satisfied

## Next Action

Patch `.github/workflows/ci.yaml` to use the self-hosted labels above, then trigger a fresh run.

## Checkpoint (2026-03-13 18:30 IST)

- Completed and pushed:
  - `.github/workflows/ci.yaml` now uses:
    - `self-hosted`
    - `Linux`
    - `X64`
    - `khanect-omni`
    - `v11`
  - `.github/workflows/deploy-staging.yaml` now uses the same label set on:
    - `deploy-prereq`
    - `build-and-push`
    - `deploy`
- Commits pushed to `MohsinMMK/Khanect-OMNI`:
  - `51ea5fc9` (`ci(actions): run CI on self-hosted runner`)
  - `fd57d027` (`ci(actions): run staging deploy on self-hosted runner`)
- Latest staging run:
  - ID: `23027774429`
  - Status at pause: `queued/pending`
  - It reached `Deploy Staging` on-host execution and passed:
    - `Check staging deploy secrets`
  - Runner observed as `busy` and matching label selection was applied (`khanect-omni` set).
- Resume point after reset:
  1. Confirm staging run completion for `23027774429`.
  2. If failed, inspect failing job in `23027774429` and fix environment/toolchain needs on VPS runner.
  3. If completed, migrate:
     - `.github/workflows/deploy-vercel.yaml`
     - `.github/workflows/deploy-production.yaml`
     to same self-hosted label set.
## Resume checkpoint (2026-03-13 23:58 IST)

- Local changes applied:
  - `.github/workflows/deploy-vercel.yaml` now uses:
    - `self-hosted`
    - `Linux`
    - `X64`
    - `khanect-omni`
    - `v11`
    for both deploy-preview and deploy-production jobs.
  - `.github/workflows/deploy-production.yaml` now uses the same label set on deploy job.
- Verification status in this environment:
  - `gh run list` was attempted for `Deploy Staging`, `Deploy Production`, and `Deploy Vercel`, but outbound GitHub API access is blocked in the current sandbox (and escalation was denied).
  - Staging completion for run `23027774429` still needs to be confirmed externally.
- Next step:
  - Confirm that run `23027774429` is green on GitHub.
  - If green, push the two workflow files in this repo branch.
  - Re-run workflow smoke checks for `Deploy Vercel` and `Deploy Production`.
