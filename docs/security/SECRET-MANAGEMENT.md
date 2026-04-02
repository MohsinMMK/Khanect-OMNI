# Secret Management Guide

> How to manage environment variables and secrets for Khanect OMNI

---

## Overview

We use a split secret model:

| Environment | Method | Location |
|-------------|--------|----------|
| **Local Development** | `.env.local` file | Developer machine (gitignored) |
| **CI/CD** | GitHub Secrets | Repository settings |
| **Runtime (DOKS)** | Kubernetes Secrets | DOKS cluster namespaces |
| **Self-hosted Runner Host** | Runner-local credentials | Hostinger VPS |

The Hostinger VPS is only the GitHub Actions runner host. It is not the live web app runtime secret store. The web and backend runtimes consume Kubernetes secrets on DOKS.

---

## Quick Start

### 1. Local Development

```bash
# Copy the template
cp .env.example .env.local

# Fill in your secrets (get from team lead or 1Password)
nano .env.local

# Start development
pnpm dev
```

`.env.local` is gitignored and should never be committed.

---

### 2. GitHub Secrets (for CI/CD)

Repository admins should add these in **Settings > Secrets and variables > Actions**.

#### Required Secrets

| Secret Name | Purpose | Used In |
|-------------|---------|---------|
| `SUPABASE_SERVICE_ROLE_KEY` | Backend database access | deploy-staging.yml |
| `MANAGED_PG_PASSWORD` | CloudNativePG password | deploy-staging.yml |
| `REDIS_PASSWORD` | Redis authentication | deploy-staging.yml |
| `DIGITALOCEAN_ACCESS_TOKEN` | DO API + DOCR access | deploy-staging.yml, deploy-production.yml |
| `DOKS_CLUSTER_ID` | DOKS cluster kubeconfig target | deploy-staging.yml, deploy-production.yml |
| `ENCORE_AUTH_KEY` | Encore build authentication | deploy-staging.yml |
| `ABDM_CLIENT_ID` | ABDM integration | deploy-staging.yml |
| `ABDM_CLIENT_SECRET` | ABDM integration | deploy-staging.yml |
| `ABDM_CALLBACK_KEY` | ABDM callback verification | deploy-staging.yml |

#### Derived Values, Not GitHub Secrets

These values are still required by the web app, but the deploy workflows do not treat them as the canonical GitHub secret source:

| Value | Source of Truth | Delivery Path |
|-------|-----------------|---------------|
| `VITE_SUPABASE_URL` | Supabase project URL | Exported in workflow, patched into `web-env`, passed as Docker build arg |
| `VITE_SUPABASE_ANON_KEY` | `supabase/supabase-jwt` secret (`ANON_KEY`) | Read by workflow from cluster, patched into `web-env`, passed as Docker build arg |
| `VITE_API_URL` | API base URL | Exported in workflow, patched into `web-env`, passed as Docker build arg |
| `VITE_SITE_URL` | Public site URL | Exported in workflow, patched into `web-env`, passed as Docker build arg |

Compatibility aliases are still accepted by the runtime loader, but they are not canonical:

- `SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `API_URL`
- `NEXT_PUBLIC_API_URL`
- `SITE_URL`
- `NEXT_PUBLIC_SITE_URL`

#### Optional / Pending Secrets

| Secret Name | Purpose | Status |
|-------------|---------|--------|
| `SENTRY_DSN` | Error tracking | Optional |
| `RESEND_API_KEY` | Email sending | Optional |
| `ANTHROPIC_API_KEY` | AI features | Optional |
| `LIVEKIT_URL` | LiveKit voice gateway URL | **Not yet configured** |
| `LIVEKIT_API_KEY` | LiveKit API authentication | **Not yet configured** |
| `LIVEKIT_API_SECRET` | LiveKit API signing | **Not yet configured** |
| `OPENFGA_API_URL` | OpenFGA server URL | **Not configured** |
| `OPENFGA_STORE_ID` | OpenFGA store identifier | **Not configured** |
| `OPENFGA_AUTHORIZATION_MODEL_ID` | OpenFGA model ID | **Not configured** |

---

### 3. Runtime Secrets on DOKS

#### Web Runtime

The web deployment consumes the namespace-local `web-env` secret:

- `apps-staging/web-env`
- `apps-production/web-env`

The deploy workflows patch `web-env` before rollout so the runtime env and Docker build args stay aligned. The live app reads `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL`, and `VITE_SITE_URL` from that runtime secret.

#### Supabase JWT and Kong

`supabase-jwt` is not stored in `infra/k8s/supabase/secrets.yaml`. It is managed by:

```bash
bash scripts/generate-supabase-jwt.sh
```

That script is the source of truth for:

- `supabase/supabase-jwt`
- live Kong key-auth credentials inside `kong-config`

This prevents `kubectl apply -k infra/k8s/supabase` from overwriting live JWT/Kong values with placeholders.

For auth-related docs, the important part is:

- `supabase-jwt` is the source of the live Supabase anon key used by deploy automation
- `web-env` receives the derived public runtime values
- backend JWT validation still relies on `SUPABASE_URL` and `SUPABASE_JWT_SECRET`

#### Other Kubernetes Secrets

Other runtime secrets still live in Kubernetes Secrets or sealed/external secret flows, for example:

- Redis credentials
- CloudNativePG credentials
- service-specific env secrets

---

### 4. Hostinger VPS Responsibilities

The Hostinger VPS is still relevant, but for the runner only:

- self-hosted GitHub Actions execution
- local Docker / `doctl` auth used during workflow runs
- runner-side tooling and caches

Do not treat `/opt/khanect/.env.production` on the VPS as the source of truth for the live web app runtime.

---

## Secret Rotation

### When to Rotate

- Team member leaves
- Suspected compromise
- Quarterly security review
- Any secret is pasted into chat, logs, or tickets

### How to Rotate

1. **Supabase JWT / anon / service role path**
   - Rotate or regenerate the underlying values.
   - Re-run `bash scripts/generate-supabase-jwt.sh`.
   - Re-run the affected deploy so `web-env` and web build args pick up the new values.
2. **DigitalOcean**
   - Regenerate `DIGITALOCEAN_ACCESS_TOKEN`.
   - Update GitHub Secrets immediately.
3. **GitHub**
   - Update the secret in repository settings.
4. **Redis / DB**
   - Update the Kubernetes secret and restart the affected workloads.

---

## Team Onboarding

New team members need:

1. Copy of `.env.example` → `.env.local`
2. Access to secrets (via 1Password or team lead)
3. Fill in their local `.env.local`

Do not share `.env.local` files in Slack or email. Use 1Password or similar.

---

## Security Checklist

- [ ] `.env.local` is in `.gitignore`
- [ ] No secrets in commit history
- [ ] GitHub Secrets are set
- [ ] Runtime secrets live in DOKS, not ad hoc VPS files
- [ ] `supabase-jwt`, `kong-config`, and `web-env` stay in sync after Supabase changes
- [ ] Production secrets rotated quarterly
- [ ] Team uses password manager for local secrets

---

## Troubleshooting

### "Environment variable not found"

```bash
# Check if .env.local exists
ls -la .env.local

# Check if variable is set
grep VARIABLE_NAME .env.local
```

### "Web deploy has wrong Supabase auth values"

Check these in order:

1. `supabase/supabase-jwt`
2. namespace `web-env`
3. deploy workflow logs for the `Export live ... web auth env` and `Sync ... web runtime env` steps

### "Public signup or REST RPC returns Unauthorized"

Likely causes:

- `kong-config` drifted from `supabase-jwt`
- `web-env` does not match the live `ANON_KEY`

Fix path:

1. Re-run `bash scripts/generate-supabase-jwt.sh`
2. Re-run the staging or production deploy workflow so `web-env` is patched again

### CI/CD failing with secret error

- Verify the secret exists in GitHub Settings
- Check the secret name matches exactly
- Confirm the workflow still consumes it directly and it was not converted into a derived runtime value
