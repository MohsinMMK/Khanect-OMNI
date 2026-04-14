# Billing Object Storage & PDF Generation Runbook

> **Scope:** Claim document uploads and invoice PDF generation  
> **Components:** Supabase Storage, Gotenberg 8, `services/backend/billing`

---

## Overview

- **Claim documents** are stored in the Supabase Storage bucket `claim-documents`.
- **Invoice PDFs** are generated on-demand via Gotenberg 8 and stored in the Supabase Storage bucket `invoice-pdfs`.
- Both buckets enforce path-based tenant isolation via RLS policies.

---

## File Path Conventions

| Bucket | Path Pattern | Example |
|--------|--------------|---------|
| `claim-documents` | `{tenant_id}/{claim_id}/{filename}` | `550e8400-e29b-41d4-a716-446655440000/6ba7b810-9dad-11d1-80b4-00c04fd430c8/scan.pdf` |
| `invoice-pdfs` | `{tenant_id}/{invoice_id}.pdf` | `550e8400-e29b-41d4-a716-446655440000/6ba7b810-9dad-11d1-80b4-00c04fd430c8.pdf` |

---

## Environment Variables

```bash
# Supabase (already required for auth / DB)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Gotenberg 8
GOTENBERG_URL=http://localhost:3001          # local dev
GOTENBERG_URL=http://gotenberg.supabase.svc.cluster.local:3000  # K8s
```

---

## Local Development

### 1. Start Gotenberg (Docker)

```bash
docker run -d --name gotenberg -p 3001:3000 gotenberg/gotenberg:8
```

Health check:
```bash
curl http://localhost:3001/health
```

### 2. Apply Supabase Storage Migrations

```bash
bash scripts/apply-supabase-migrations.sh
```

This applies `supabase/migrations/20260415000000_billing_storage_buckets.sql`, which creates the buckets and RLS policies.

### 3. Verify Backend Env

Ensure `.env.local` has:
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GOTENBERG_URL=http://localhost:3001
```

---

## Production / DOKS Deployment

### 1. Deploy Gotenberg

```bash
kubectl apply -k infra/k8s/billing/
```

This creates the `gotenberg` Deployment and Service in the `supabase` namespace.

### 2. Ensure Encore Backend Has Env Vars

The Encore backend pods need:
- `SUPABASE_URL` (or `VITE_SUPABASE_URL` as fallback)
- `SUPABASE_SERVICE_ROLE_KEY`
- `GOTENBERG_URL=http://gotenberg.supabase.svc.cluster.local:3000`

### 3. Apply Migrations

```bash
bash scripts/apply-supabase-migrations.sh
```

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| `storage not configured` | Missing `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` | Check backend env vars |
| `PDF generation not configured` | Missing `GOTENBERG_URL` | Start Gotenberg or set env var |
| `gotenberg conversion failed` | Gotenberg unhealthy / OOM | Check pod logs, increase memory limit |
| `storage upload failed` | Bucket does not exist | Run `apply-supabase-migrations.sh` |
| `storage sign failed` | Wrong service role key | Rotate / verify `SUPABASE_SERVICE_ROLE_KEY` |

---

## Security Notes

- **Never** expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code.
- Signed URLs for downloads expire after **1 hour** (3600s).
- RLS policies enforce that a tenant can only access objects under `/{tenant_id}/`.
- All file uploads are audited (`CLAIM_DOCUMENT_UPLOADED`, `INVOICE_CREATED` events).
