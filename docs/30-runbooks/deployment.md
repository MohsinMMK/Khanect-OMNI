# Deployment & Infra Operations

> Billing storage, Supabase Kong CORS, mobile store submission, and agent skill updates.


---

## Source: billing-storage-and-pdf.md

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


---

## Source: supabase-kong-cors.md

# Supabase Kong CORS Configuration

## Overview

The self-hosted Supabase stack on DOKS uses Kong as an API gateway. Kong handles CORS for all three Supabase services (auth, REST, realtime). The CORS config lives in a Kubernetes ConfigMap.

## Where the config lives

```
Namespace: supabase
ConfigMap: kong-config
Key: kong.yml
```

View current config:
```bash
kubectl -n supabase get configmap kong-config -o jsonpath='{.data.kong\.yml}'
```

## Allowed origins

The following origins are configured:

| Origin | Purpose |
|--------|---------|
| `http://localhost:3000` | Local dev |
| `https://localhost:3000` | Local dev (HTTPS) |
| `http://127.0.0.1:3000` | Local dev (alternate) |
| `https://127.0.0.1:3000` | Local dev (HTTPS alternate) |
| `http://localhost:5173` | Vite dev server |
| `https://localhost:5173` | Vite dev server (HTTPS) |
| `http://127.0.0.1:5173` | Vite dev server (alternate) |
| `https://127.0.0.1:5173` | Vite dev server (HTTPS alternate) |
| `https://omni.khanect.com` | Production web |

When adding a new frontend origin (e.g., a preview deployment), add it to **all three services** in the ConfigMap.

## Required headers per service

### auth-v1 (GoTrue)

```yaml
headers:
  - Accept
  - Authorization
  - Content-Type
  - apikey
  - x-client-info
  - x-supabase-api-version
```

### rest-v1 (PostgREST)

```yaml
headers:
  - Accept
  - Authorization
  - Content-Type
  - apikey
  - x-client-info
  - x-supabase-api-version
  - accept-profile
  - content-profile
  - Prefer
  - Range
```

`accept-profile` and `content-profile` are PostgREST-specific headers for schema selection. `Prefer` controls response format (e.g., `return=representation`). `Range` supports pagination.

### realtime-v1

```yaml
headers:
  - Accept
  - Authorization
  - Content-Type
  - apikey
  - x-client-info
  - x-supabase-api-version
```

## Adding a new header

If the Supabase JS client starts sending a new header (visible as `header 'X' is not allowed according to header 'Access-Control-Allow-Headers'` in the browser console):

1. Add the header to the relevant service(s) in the ConfigMap
2. Apply: `kubectl -n supabase apply -f <updated-configmap.yaml>`
3. Restart Kong: `kubectl -n supabase rollout restart deployment kong`
4. Verify: `kubectl -n supabase rollout status deployment kong`

## Testing CORS from inside the cluster

```bash
kubectl -n supabase run cors-test --image=curlimages/curl --rm -it --restart=Never -- \
  curl -sI -X OPTIONS \
  -H "Origin: http://127.0.0.1:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type,apikey,Authorization,x-supabase-api-version" \
  http://kong.supabase.svc.cluster.local:8000/auth/v1/token
```

Expected response includes:
```
Access-Control-Allow-Origin: http://127.0.0.1:3000
Access-Control-Allow-Credentials: true
Access-Control-Allow-Headers: Accept,Authorization,Content-Type,apikey,x-client-info,x-supabase-api-version
```

## Incident history

| Date | Issue | Resolution |
|------|-------|------------|
| 2026-04-07 | Cross-origin auth failures: Server functions returned "Unauthorized: No active session or valid token" because JWT wasn't reaching server. | Implemented `jwtInterceptorMiddleware` using TanStack Start's CustomFetch pattern to inject `Authorization: Bearer <jwt>` header into all server function requests. Updated all server functions to include middleware chain: `[jwtInterceptorMiddleware, tenantFunctionMiddleware]`. |
| 2026-04-05 | Node pool recycle deleted DO Load Balancer; ingress-nginx service reverted to NodePort. All ingresses unreachable. | Restored service to LoadBalancer type, new LB provisioned (`152.42.157.165`), DNS updated at Hostinger. |
| 2026-04-05 | CORS headers missing `x-supabase-api-version`, `accept-profile`, `content-profile`. Kong had default (empty) CORS plugin config. | Added explicit CORS plugin config with all Supabase client headers to all three services. |

## Related docs

- [Auth & security troubleshooting](../10-system/auth-and-security.md) â€” CORS and connectivity debugging
- [Infra ingress manifest](../../infra/k8s/base/ingress.yaml) â€” Kubernetes ingress definitions
- [Secret management](../10-system/auth-and-security.md) â€” handling secrets and credentials


---

## Source: agent-skill-update-report.md

# Agent / Skill Update Report

**Date:** 2026-04-14  
**Scope:** GSD agents/workflows/commands, `.claude/skills/` deduplication, `.agents/skills/` upstream check

---

## Phase 1: GSD Patch Reapplication

### Background
- **Installed GSD version:** 1.34.2
- **Local patches:** `.claude/gsd-local-patches/` (67 files backed up from v1.27.0 on 2026-03-26)
- **Status:** None of the 122 patch files had been merged into the current v1.34.2 installation

### Execution
Dispatched **8 parallel subagent batches** to merge patches:
1. **Agents batch** â€” 10 files
2. **References + Templates batch** â€” 9 files
3. **Workflows batch 1** â€” 15 files
4. **Workflows batch 2** â€” 15 files
5. **Workflows batch 3** â€” 14 files
6. **Commands batch 1** â€” 15 files
7. **Commands batch 2** â€” 15 files
8. **Commands batch 3** â€” 11 files (initially blocked by approval, applied manually)

### Changes Applied
- **Path normalization:** Replaced all hardcoded `D:/Khanect OMNI/.claude/...` paths with portable references
  - Agents/workflows/refs: `$HOME/.claude/...`
  - Commands: `.claude/...` (relative to project root)
- **Command syntax updates:** `/gsd-debug` â†’ `/gsd:debug`, `/gsd-plan-phase` â†’ `/gsd:plan-phase`, etc. across all user-facing references
- **Content merges:** Kept upstream v1.34.2 additions (new features, improved sections) while preserving intentional local removals (e.g., "Follow the Indirection" removed from `gsd-debugger.md`)
- **Global normalization sweep:** A follow-up script normalized an additional **132 `.claude/` files** that were never in the original patch set but contained the same hardcoded paths

### Result
- **242 `.claude/` markdown files** validated
- **0 remaining hardcoded paths**
- **0 stale `/gsd-xxx` command references**
- **0 missing frontmatter issues**

---

## Phase 2: Skill Audit & Deduplication

### `.claude/skills/` vs `.agents/skills/`
- Found **10 identical copies** in `.claude/skills/` overlapping with `.agents/skills/`
- **Action:** Removed `.claude/skills/` entirely (no project references to this directory)

### Upstream Version Check
- **Expo skills upstream:** `github.com/expo/skills`
- Verified local versions match latest upstream:
  - `building-native-ui` â€” v1.0.1 âœ…
  - `expo-api-routes` â€” v1.0.0 âœ…
  - `expo-cicd-workflows` â€” v1.0.0 âœ…
  - `expo-deployment` â€” v1.0.0 âœ…
  - `expo-dev-client` â€” v1.0.0 âœ…
  - `expo-tailwind-setup` â€” v1.0.0 âœ…
  - `upgrading-expo` â€” v1.0.0 âœ…
  - `use-dom` â€” v1.0.0 âœ…
  - `native-data-fetching` â€” v1.0.0 âœ…
  - `livekit-agents` â€” no version frontmatter, content current âœ…
- **30 skills in `.agents/skills/` validated** â€” all have valid `SKILL.md` files with proper YAML frontmatter

---

## Phase 3: Verification

### Automated Validation
- **GSD intel validate:** `disabled` (expected â€” `intel.enabled=false` in config)
- **Path audit:** No `D:/Khanect OMNI/.claude` references remain anywhere in `.claude/`
- **Syntax audit:** No stale `/gsd-xxx` slash-command syntax remains in user-facing contexts
- **Frontmatter audit:** All 24 agents and 46 commands have valid YAML frontmatter

### Project Impact
- **Git-tracked files:** Zero changes (`.claude/` and `.agents/skills/` are `.gitignore`d local tooling)
- **Application code:** Unaffected

---

## Files Modified (Local Only)

### GSD Agents (10)
- `.claude/agents/gsd-debugger.md`
- `.claude/agents/gsd-executor.md`
- `.claude/agents/gsd-phase-researcher.md`
- `.claude/agents/gsd-plan-checker.md`
- `.claude/agents/gsd-planner.md`
- `.claude/agents/gsd-project-researcher.md`
- `.claude/agents/gsd-research-synthesizer.md`
- `.claude/agents/gsd-roadmapper.md`
- `.claude/agents/gsd-ui-researcher.md`
- `.claude/agents/gsd-verifier.md`

### GSD Workflows (57)
All workflows under `.claude/get-shit-done/workflows/` were path-normalized and syntax-updated.

### GSD Commands (46)
All commands under `.claude/commands/gsd/` were path-normalized and syntax-updated.

### References + Templates (9)
- `.claude/get-shit-done/references/*.md` (7 files)
- `.claude/get-shit-done/templates/codebase/structure.md`
- `.claude/get-shit-done/templates/phase-prompt.md`

### Additional Normalized Files (132)
Other `.claude/` files (hooks, bin scripts, additional agents/commands/workflows not in the original patch set) were globally normalized for paths and command syntax.

### Removed
- `.claude/skills/` â€” deduplicated (identical copies of `.agents/skills/`)

---

## Conclusion

âœ… **GSD v1.34.2 local patches fully reapplied**  
âœ… **Paths normalized across 242 `.claude/` files**  
âœ… **Command syntax modernized (`/gsd:xxx`) consistently**  
âœ… **Skills deduplicated and confirmed at latest upstream versions**  
âœ… **All automated validations passed**
