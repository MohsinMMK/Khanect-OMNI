# Infra image rollout (post version-audit)

> **Commit pins:** `a60e77b3`+ (`chore(deps): apply P0/P1 version audit remediations`)  
> **Cluster apply path:** GitHub Actions workflow **`Infra image rollout`** (`.github/workflows/infra-image-rollout.yaml`) using DO secrets — preferred when local kubeconfig is missing.  
> **Official policy:** Supabase self-host versions are tested as a set; individual service bumps are allowed but **compatibility is not guaranteed** ([Self-hosting with Docker → Updating](https://supabase.com/docs/guides/self-hosting/docker#updating)).

### Dispatch via CI (recommended)

```bash
# Wave A (low risk) — Redis + Gotenberg + DOKS actions-runner
gh workflow run "Infra image rollout" \
  -f confirm=rollout-infra \
  -f wave=A

# Then B, then C after smoke checks
gh workflow run "Infra image rollout" -f confirm=rollout-infra -f wave=B
gh workflow run "Infra image rollout" -f confirm=rollout-infra -f wave=C
```

---

## Verified pin matrix (official sources)

| Wave | Image | Manifest pin | Official verification | Risk |
|------|-------|--------------|----------------------|------|
| **A** | `redis:7.4.9-alpine` | `infra/k8s/base/redis.yaml` | Docker Official Images list includes `7.4.9-alpine` ([library/redis](https://github.com/docker-library/official-images/blob/master/library/redis)); layer [Docker Hub](https://hub.docker.com/layers/library/redis/7.4.9-alpine) | Low — patch on 7.4 |
| **A** | `gotenberg/gotenberg:8.34.0` | `infra/k8s/billing/gotenberg.yaml` | [GitHub release 8.34.0](https://github.com/gotenberg/gotenberg/releases/tag/v8.34.0) (latest); config notes for 8.34 LibreOffice outbound filtering ([gotenberg.dev](https://gotenberg.dev/docs/configuration)) | Low — pin was floating `:8` |
| **A** | `summerwind/actions-runner:v2.335.1-ubuntu-22.04` | `infra/k8s/ci/actions-runner.yaml` | Upstream [actions/runner v2.335.1](https://github.com/actions/runner/releases/tag/v2.335.1) (latest); progressive release may lag for some orgs | Low–med — stage on Hostinger/DOKS runners off-hours |
| **B** | `openfga/openfga:v1.18.1` | `infra/k8s/auth/openfga.yaml` (migrate + server) | [GitHub release v1.18.1](https://github.com/openfga/openfga/releases/tag/v1.18.1) (latest); Helm app version also v1.18.1 | Med — run migrate Job first; review shadow logs |
| **C** | `supabase/gotrue:v2.189.0` | `infra/k8s/supabase/gotrue.yaml` | Matches official self-host compose Auth pin (fetched `master` compose 2026-07-16) | Med — auth service |
| **C** | `postgrest/postgrest:v14.12` | `infra/k8s/supabase/postgrest.yaml` | Matches official self-host compose REST pin | **High** — major jump from v12 |
| **C** | `supabase/realtime:v2.102.3` | `infra/k8s/supabase/realtime.yaml` | Matches official self-host compose Realtime pin | **High** — schema/`_realtime` coupling |
| — | `kong:3.9.1` | unchanged | Compose still pins `kong/kong:3.9.1` | Hold |
| — | app `backend` / `web-vite` | `sha-required` | Deploy workflows set git SHA | Intentional |

**Supabase compose cross-check (2026-07-16):**

```text
supabase/gotrue:v2.189.0
postgrest/postgrest:v14.12
supabase/realtime:v2.102.3
kong/kong:3.9.1
```

Source: `https://raw.githubusercontent.com/supabase/supabase/master/docker/docker-compose.yml`

---

## Prerequisites

```bash
# Point at DOKS (example — use your real cluster context)
doctl kubernetes kubeconfig save <cluster-name>
kubectl config current-context
kubectl -n supabase get pods
kubectl -n auth get pods   # or whatever ns hosts OpenFGA
```

Pull images (optional pre-stage on nodes / registry mirror):

```bash
# From a machine that can reach the cluster registries / Docker Hub
docker pull redis:7.4.9-alpine
docker pull gotenberg/gotenberg:8.34.0
docker pull openfga/openfga:v1.18.1
docker pull supabase/gotrue:v2.189.0
docker pull postgrest/postgrest:v14.12
docker pull supabase/realtime:v2.102.3
```

---

## Wave A — low risk (Redis + Gotenberg)

```bash
# Review diffs
git show a60e77b3 -- infra/k8s/base/redis.yaml infra/k8s/billing/gotenberg.yaml

# Apply
kubectl apply -f infra/k8s/base/redis.yaml
kubectl apply -k infra/k8s/billing/

# Verify
kubectl -n <redis-ns> rollout status deploy/redis   # adjust name/ns
kubectl -n supabase rollout status deploy/gotenberg
kubectl -n supabase logs deploy/gotenberg --tail=50

# Smoke
# - Redis: PING from a backend pod or redis-cli
# - Gotenberg: curl health / convert a sample HTML→PDF via billing path
```

**Rollback:** re-apply previous image tags `redis:7.4.7-alpine` and `gotenberg/gotenberg:8` (or pin last-known-good digest).

---

## Wave B — OpenFGA v1.18.1

OpenFGA remains in **shadow** mode in prod per project policy. Upgrade still needs migrate Job success before server rollout.

```bash
git show a60e77b3 -- infra/k8s/auth/openfga.yaml

# 1) Migrate Job (image already v1.18.1 in manifest)
kubectl -n <openfga-ns> delete job openfga-migrate --ignore-not-found
kubectl apply -f infra/k8s/auth/openfga.yaml
kubectl -n <openfga-ns> wait --for=condition=complete job/openfga-migrate --timeout=300s
kubectl -n <openfga-ns> logs job/openfga-migrate

# 2) Server rollout
kubectl -n <openfga-ns> rollout status deploy/openfga
kubectl -n <openfga-ns> logs deploy/openfga --tail=100

# 3) Shadow review
# - Compare OpenFGA decisions vs legacy RBAC in shadow logs
# - Do NOT flip OPENFGA_MODE=enforce without operator sign-off
```

**Official refs:** [OpenFGA releases](https://github.com/openfga/openfga/releases) · project model `config/openfga/authorization-model.fga`

**Rollback:** pin `openfga/openfga:v1.14.2` and re-run migrate only if schema downgrade is supported (prefer forward-fix + restore DB snapshot if migrate fails).

---

## Wave C — Supabase sidecars (coordinated)

Per [Supabase self-host Updating](https://supabase.com/docs/guides/self-hosting/docker#updating):

> Versions in each release are tested together… changing individual service tags is allowed but **compatibility is not guaranteed**.

Apply **gotrue + postgrest + realtime** in one maintenance window (Kong stays 3.9.1).

```bash
git show a60e77b3 -- infra/k8s/supabase/gotrue.yaml \
  infra/k8s/supabase/postgrest.yaml infra/k8s/supabase/realtime.yaml

# Staging first if available
kubectl apply -f infra/k8s/supabase/gotrue.yaml
kubectl apply -f infra/k8s/supabase/postgrest.yaml
kubectl apply -f infra/k8s/supabase/realtime.yaml

kubectl -n supabase rollout status deploy/gotrue   # names may vary
kubectl -n supabase rollout status deploy/rest     # postgrest
kubectl -n supabase rollout status deploy/realtime
```

### Smoke checklist (staging → prod)

| Check | How |
|-------|-----|
| Auth login / refresh | Web + mobile patient/staff |
| JWT on API | `jwtInterceptorMiddleware` path still accepts tokens |
| REST + RLS | Sample tenant-scoped patient list (admin) |
| Realtime | Optional subscription on a tenant channel |
| PostgREST errors | Watch 4xx/5xx spike after v12→v14 |
| ABDM / mobile OpenAPI | Only if auth/JWT shape changes |

**Rollback:** restore previous tags `gotrue:v2.186.0`, `postgrest:v12.2.12`, `realtime:v2.76.5` as a set.

---

## Blocker observed (2026-07-16)

Wave A was dispatched via `Infra image rollout` but **failed at kubeconfig**:

```text
Available DOKS clusters:
ID    Name    Region    Status    Version
# (empty)
Error: .../kubernetes/clusters/***/kubeconfig: 404 cluster not found
```

**Meaning:** `DIGITALOCEAN_ACCESS_TOKEN` authenticates, but lists **zero** DOKS clusters. `DOKS_CLUSTER_ID` is stale (deleted cluster or wrong DO team).

### Fix (operator — one time)

1. In DigitalOcean UI (account that owns production DOKS): copy current **Cluster ID** and name.
2. Update GitHub repo secrets:
   - `DIGITALOCEAN_ACCESS_TOKEN` — token for that same account/team  
   - `DOKS_CLUSTER_ID` — current cluster UUID  
   - optional: `DOKS_CLUSTER_NAME` — cluster name (workflow prefers name if set)
3. Re-run:
   ```bash
   gh workflow run "Infra image rollout" -f confirm=rollout-infra -f wave=A
   # after smoke:
   gh workflow run "Infra image rollout" -f confirm=rollout-infra -f wave=B
   gh workflow run "Infra image rollout" -f confirm=rollout-infra -f wave=C
   ```

Also affects **Deploy Production** (same secrets).

---

## Related

- Full audit: `graphify-out/audits/VERSIONS_AUDIT.md`
- Billing/Gotenberg ops: this file’s sibling content in `docs/30-runbooks/deployment.md`
- OpenFGA sync: `scripts/openfga/README.md`
