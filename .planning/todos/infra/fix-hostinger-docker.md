---
gsd_version: 1.0
area: infra
status: pending
priority: high
created: "2026-03-24T16:45:00+05:30"
due: "2026-03-27"
---

# Fix Docker on Hostinger Self-hosted Runners

## Problem
Encore backend tests fail because Docker is not available on Hostinger self-hosted runners:
```
failed to start cluster: database did not come up: failed to connect to `user=postgres database=postgres`:
  127.0.0.1:32768 (127.0.0.1): dial error: timeout: context deadline exceeded
```

## Current Setup
- **Provider:** Hostinger VPS
- **Runner Names:** `hostinger-khanect-omni`, `hostinger-khanect-omni-2`
- **Issue:** Docker socket not accessible to runner process
- **Impact:** Backend Encore tests skipped in CI (tests require Docker for PostgreSQL containers)

## Root Cause
The GitHub Actions runner process on Hostinger doesn't have access to Docker socket (`/var/run/docker.sock`). This could be because:
1. Docker daemon not installed on Hostinger VPS
2. Docker daemon not running
3. `runner` user not in `docker` group
4. Docker socket not mounted in runner configuration

## Fix Options

### Option A: SSH to Hostinger and Fix Docker (Recommended)
```bash
# SSH to Hostinger VPS
ssh user@hostinger-vps-ip

# Check if Docker is installed
docker --version

# If not installed:
curl -fsSL https://get.docker.com | sudo sh

# Add runner user to docker group
sudo usermod -aG docker runner

# Start Docker daemon
sudo systemctl enable docker
sudo systemctl start docker

# Verify
sudo docker info
```

### Option B: Update Runner Service Configuration
Check how the runner service is started and ensure Docker socket is mounted:
```bash
# Check runner service
sudo systemctl status actions.runner.*

# Or if using docker-compose for runner, add volume:
volumes:
  - /var/run/docker.sock:/var/run/docker.sock
```

### Option C: Switch to GitHub-hosted Runners (Quick Fix)
Change `.github/workflows/ci.yaml`:
```yaml
backend:
  runs-on: ubuntu-latest  # Instead of self-hosted
```
Trade-off: Loses persistent runner benefits, pay per minute.

## Acceptance Criteria
- [ ] SSH access to Hostinger VPS confirmed
- [ ] Docker installed and running on Hostinger
- [ ] `runner` user in `docker` group
- [ ] CI job `Backend (Encore)` runs tests successfully
- [ ] Remove `continue-on-error: true` from test step (optional)

## Verification
Run this in a CI test job:
```yaml
- name: Verify Docker
  run: |
    docker info
    docker run --rm hello-world
```

## Related Files
- `.github/workflows/ci.yaml` - CI workflow
- `.planning/todos/infra/github-hosted-runner.md` - Runner evaluation
