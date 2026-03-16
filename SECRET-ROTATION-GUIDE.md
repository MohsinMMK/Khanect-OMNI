# Secret Rotation Guide - URGENT

## ⚠️ Secrets That Were Exposed

The following secrets were in `.env.local` and `.env.infra` that were deleted. **Rotate these immediately**.

---

## 1. SUPABABE SERVICE_ROLE_KEY

**Where to rotate:**
1. Go to https://app.supabase.com/project/kjbexhisqihsicrutmgc/settings/api
2. Click "Reveal" next to service_role key
3. Click "Generate new secret"
4. Update in:
   - Your local `.env.local` file
   - GitHub Secret: `SUPABASE_SERVICE_ROLE_KEY`
   - K8s Secret: `supabase-jwt` (SERVICE_ROLE_KEY field)
   - VPS file: `/opt/khanect/.env.production`

---

## 2. UPSTASH REDIS TOKEN

**Where to rotate:**
1. Go to https://console.upstash.com/redis/kjbexhisqihsicrutmgc
2. Go to REST API tab
3. Click "Regenerate"
4. Update in:
   - Your local `.env.local` file
   - GitHub Secret: `UPSTASH_REDIS_REST_TOKEN`

---

## 3. CLOUDNATIVEPG PASSWORD

**Where to rotate:**
1. SSH to DOKS or use kubectl:
```bash
# Get current password (for reference)
kubectl get secret supabase-db -n supabase -o jsonpath='{.data.POSTGRES_PASSWORD}' | base64 -d

# Generate new password
NEW_PASS=$(openssl rand -base64 32)

# Update K8s secret
kubectl patch secret supabase-db -n supabase \
  --type='json' -p='[{"op": "replace", "path": "/data/POSTGRES_PASSWORD", "value":"'$(echo -n $NEW_PASS | base64)'"}]'

# Update DATABASE_URL in same secret
kubectl patch secret supabase-db -n supabase \
  --type='json' -p='[{"op": "replace", "path": "/data/DATABASE_URL", "value":"'$(echo -n "postgresql://supabase_services:${NEW_PASS}@khanect-pg-rw.supabase.svc.cluster.local:5432/supabase_web?sslmode=prefer" | base64)'"}]'

# Restart PostgreSQL cluster
kubectl rollout restart statefulset khanect-pg -n supabase
```

---

## 4. REDIS PASSWORD

**Where to rotate:**
```bash
# Generate new password
NEW_REDIS_PASS=$(openssl rand -base64 32)

# Update K8s secret
kubectl patch secret redis-credentials -n data \
  --type='json' -p='[{"op": "replace", "path": "/data/REDIS_PASSWORD", "value":"'$(echo -n $NEW_REDIS_PASS | base64)'"}]'

# Restart Redis
kubectl rollout restart statefulset redis -n data

# Update GitHub Secret: REDIS_PASSWORD
```

---

## 5. DIGITALOCEAN ACCESS TOKEN

**Where to rotate:**
1. Go to https://cloud.digitalocean.com/account/api/tokens
2. Find the token used for this project
3. Click "Regenerate"
4. Update GitHub Secret: `DIGITALOCEAN_ACCESS_TOKEN`

---

## Quick Commands Summary

```bash
# 1. Create new .env.local from template
cp .env.example .env.local

# 2. Edit with your new secrets
nano .env.local

# 3. Test locally
pnpm dev

# 4. Update GitHub Secrets (via web UI)
# Repository > Settings > Secrets and variables > Actions

# 5. Update K8s Secrets (via kubectl)
# See commands above for each secret

# 6. Update VPS (SSH)
ssh root@194.164.149.3
nano /opt/khanect/.env.production
```

---

## Verification

After rotation, verify:
1. Local dev works: `pnpm dev`
2. CI/CD works: Push a test commit
3. Staging works: Check https://db.khanect.com
4. Production works: Check https://omni.khanect.com

---

## Questions?

See docs/security/SECRET-MANAGEMENT.md for full details.
