---
gsd_version: 1.0
area: infra
status: pending
priority: low
created: "2026-03-24T16:40:00+05:30"
due: "2026-04-30"
---

# Evaluate GitHub-hosted vs Self-hosted Runners

## Description
Cost-benefit analysis and potential migration:
- Current: Self-hosted runner on DOKS (running 24/7)
- Alternative: GitHub-hosted runners (pay per minute)

## Why
- Self-hosted runner costs ~$20-40/month (always on)
- GitHub-hosted might be cheaper for low commit volume
- No infrastructure maintenance with GitHub-hosted

## Acceptance Criteria
- [ ] Calculate current runner costs
- [ ] Estimate GitHub-hosted runner costs
- [ ] Compare build speed (self-hosted vs GitHub)
- [ ] Decision document
- [ ] Migration plan if switching

## Current State
- Self-hosted runner deployment: `infra/k8s/ci/actions-runner.yaml`
- Runner runs 24/7 on DOKS cluster
- Docker socket mounted for Encore tests
