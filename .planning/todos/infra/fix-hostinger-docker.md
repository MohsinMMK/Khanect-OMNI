---
gsd_version: 1.0
area: infra
status: resolved
priority: low
created: "2026-03-24T16:45:00+05:30"
due: "2026-03-27"
resolved: "2026-03-24T18:10:00+05:30"
---

# Fix Docker on Hostinger Self-hosted Runners

## Status
Resolved as a stale todo. Current repository evidence shows Docker is available to the self-hosted CI runner path and Encore backend tests are already passing there.

## Verification Evidence
- `.github/workflows/ci.yaml` still contains a hard `Verify Docker` step that exits non-zero if `docker info` fails.
- `.planning/STATE.md` records `CI / Backend Tests | ✅ Pass | Encore tests passed on self-hosted runner`.
- `.planning/phases/20-livekit-cloud-production/20-04-SUMMARY.md` records `Encore Tests | ✅ Pass | All tests passed on self-hosted runner with Docker`.

## Historical Context
- **Provider:** Hostinger VPS
- **Runner Names:** `hostinger-khanect-omni`, `hostinger-khanect-omni-2`
- **Original issue:** Docker socket not accessible to runner process
- **Original impact:** Backend Encore tests were blocked in CI because tests require Docker for PostgreSQL containers

## Suspected Root Cause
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

## Resolution
- [x] CI path now verifies Docker availability before running Encore tests
- [x] Repo state documents successful Encore test execution on a self-hosted runner with Docker
- [x] This item is no longer an active blocker
- [ ] Optional follow-up: confirm both Hostinger runners, not just one, have identical Docker access

## Optional Re-Verification
Run this in a CI test job if you want to re-confirm runner parity:
```yaml
- name: Verify Docker
  run: |
    docker info
    docker run --rm hello-world
```

## Related Files
- `.github/workflows/ci.yaml` - CI workflow
- `.planning/todos/infra/github-hosted-runner.md` - Runner evaluation
