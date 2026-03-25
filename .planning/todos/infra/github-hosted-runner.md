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
- **Current:** Self-hosted runners on Hostinger (`hostinger-khanect-omni`, `hostinger-khanect-omni-2`)
- **Alternative:** GitHub-hosted runners (pay per minute)

## Current Setup (Hostinger)
- 2 self-hosted runners on Hostinger VPS
- Runners: `hostinger-khanect-omni`, `hostinger-khanect-omni-2`
- Runs 24/7 (always on)
- **Current status:** Docker-backed Encore tests have passed on the self-hosted runner path; compare runner reliability/cost, not Docker breakage alone

## Why Consider Change
- Hostinger VPS costs ~$20-40/month (always on)
- GitHub-hosted might be cheaper for low commit volume
- No infrastructure maintenance with GitHub-hosted
- Better Docker support on GitHub-hosted (`ubuntu-latest`)

## Acceptance Criteria
- [ ] Document current Hostinger runner costs
- [ ] Estimate GitHub-hosted runner costs
- [ ] Compare build speed (Hostinger vs GitHub)
- [ ] Evaluate Docker availability (main issue)
- [ ] Decision document
- [ ] Migration plan if switching

## Options

### Option 1: Keep Hostinger Runners
- Retain current self-hosted setup
- Optionally verify both runners have the same Docker access and health
- Continue using `runs-on: self-hosted`
- Requires Hostinger VPS admin access

### Option 2: Switch to GitHub-hosted
- Change to `runs-on: ubuntu-latest`
- Docker pre-installed and working
- Pay per minute ($0.008/minute for Linux)
- No infrastructure maintenance

### Option 3: Hybrid Approach
- Use GitHub-hosted for backend (needs Docker)
- Use Hostinger for deploy jobs (needs DOKS access)
