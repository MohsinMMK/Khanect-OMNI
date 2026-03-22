# Secret Management Guide

> How to manage environment variables and secrets for Khanect OMNI

---

## Overview

We use a **hybrid approach** for secret management:

| Environment | Method | Location |
|-------------|--------|----------|
| **Local Development** | `.env.local` file | Your machine (gitignored) |
| **CI/CD** | GitHub Secrets | Repository settings |
| **Production (DOKS)** | Kubernetes Secrets | DOKS cluster |
| **Production (VPS)** | Docker env file | Hostinger VPS |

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

**Important:** `.env.local` is gitignored and will never be committed.

---

### 2. GitHub Secrets (for CI/CD)

Repository admins should add these in **Settings > Secrets and variables > Actions**:

#### Required Secrets

| Secret Name | Purpose | Used In |
|-------------|---------|---------|
| `SUPABASE_SERVICE_ROLE_KEY` | Backend database access | deploy-staging.yml |
| `MANAGED_PG_PASSWORD` | CloudNativePG password | deploy-staging.yml |
| `REDIS_PASSWORD` | Redis authentication | deploy-staging.yml |
| `DIGITALOCEAN_ACCESS_TOKEN` | DO API access | deploy-staging.yml |
| `DOKS_CLUSTER_ID` | Staging cluster ID | deploy-staging.yml |
| `DOKS_CLUSTER_ID_PROD` | Production cluster ID | deploy-production.yml |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase URL | build, deploy |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | build, deploy |

#### Required Secrets (continued)

| Secret Name | Purpose | Used In |
|-------------|---------|---------|
| `ENCORE_AUTH_KEY` | Encore build authentication | deploy-staging.yml |
| `ABDM_CLIENT_ID` | ABDM integration | deploy-staging.yml |
| `ABDM_CLIENT_SECRET` | ABDM integration | deploy-staging.yml |
| `ABDM_CALLBACK_KEY` | ABDM callback verification | deploy-staging.yml |

#### Optional / Pending Secrets

| Secret Name | Purpose | Status |
|-------------|---------|--------|
| `SENTRY_DSN` | Error tracking | Optional |
| `RESEND_API_KEY` | Email sending | Optional |
| `ANTHROPIC_API_KEY` | AI features | Optional |
| `LIVEKIT_URL` | LiveKit voice gateway URL | **Not yet configured** — blocked on LiveKit Cloud setup |
| `LIVEKIT_API_KEY` | LiveKit API authentication | **Not yet configured** |
| `LIVEKIT_API_SECRET` | LiveKit API signing | **Not yet configured** |
| `OPENFGA_API_URL` | OpenFGA server URL | **Not configured** — OpenFGA not deployed |
| `OPENFGA_STORE_ID` | OpenFGA store identifier | **Not configured** |
| `OPENFGA_AUTHORIZATION_MODEL_ID` | OpenFGA model ID | **Not configured** |

---

### 3. Production Secrets

#### DOKS (Kubernetes)

Secrets are created during deployment:

```yaml
# infra/k8s/secrets/redis-credentials.yaml (template)
apiVersion: v1
kind: Secret
metadata:
  name: redis-credentials
  namespace: data
type: Opaque
stringData:
  REDIS_PASSWORD: "<from-github-secret>"
```

The deployment workflow automatically injects GitHub secrets into K8s.

#### Hostinger VPS

SSH to the VPS and create the env file directly:

```bash
ssh root@194.164.149.3
nano /opt/khanect/.env.production
```

Add production values there - this file stays on the server only.

---

## Secret Rotation

### When to Rotate

- Team member leaves
- Suspected compromise
- Quarterly security review

### How to Rotate

1. **Supabase:** Dashboard > Project Settings > API > Regenerate service_role key
2. **Redis:** Update K8s secret, restart StatefulSet
3. **DigitalOcean:** API > Tokens > Regenerate
4. **GitHub:** Settings > Secrets > Update

---

## Team Onboarding

New team members need:

1. Copy of `.env.example` → `.env.local`
2. Access to secrets (via 1Password or team lead)
3. Fill in their local `.env.local`

**Never share `.env.local` files in Slack/email!** Use 1Password or similar.

---

## Security Checklist

- [ ] `.env.local` is in `.gitignore`
- [ ] No secrets in commit history
- [ ] GitHub Secrets are set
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

### "Cannot connect to database"

- Verify `SUPABASE_SERVICE_ROLE_KEY` is correct
- Check if IP is allowlisted in Supabase

### CI/CD failing with secret error

- Verify secret exists in GitHub Settings
- Check secret name matches exactly (case-sensitive)
