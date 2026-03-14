# Omni Temporary Hostinger Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make `omni.khanect.com` available now using a temporary Hostinger-served web deployment while keeping the backend on a separate future-ready path for DigitalOcean.

**Architecture:** The Next.js web app remains the only component bound to `omni.khanect.com` during the temporary phase. The backend stays independent and will be exposed via a dedicated API hostname once a live target exists. This keeps the public web URL stable and avoids forcing the Encore backend into an unsuitable hosting model.

**Tech Stack:** Hostinger DNS and website hosting, Next.js 16 app in `apps/web`, Go Encore backend in `services/backend`, Supabase-backed web runtime configuration, GitHub Actions workflows.

---

### Task 1: Capture the temporary deployment contract in repo docs

**Files:**
- Create: `docs/plans/2026-03-13-omni-temporary-hostinger-design.md`
- Create: `docs/plans/2026-03-13-omni-temporary-hostinger-plan.md`
- Reference: `apps/web/.env.example`

**Step 1: Verify the current runtime contract**

Run: `rg -n "NEXT_PUBLIC_SITE_URL|NEXT_PUBLIC_API_URL|NEXT_PUBLIC_SUPABASE_URL|NEXT_PUBLIC_SUPABASE_ANON_KEY" apps/web/.env.example`
Expected: matching entries in the web env example.

**Step 2: Confirm the design and plan docs exist**

Run: `Get-ChildItem docs/plans/2026-03-13-omni-temporary-hostinger-*`
Expected: both the design and plan files are present.

**Step 3: Commit**

```bash
git add docs/plans/2026-03-13-omni-temporary-hostinger-design.md docs/plans/2026-03-13-omni-temporary-hostinger-plan.md
git commit -m "docs: add temporary omni hostinger rollout plan"
```

### Task 2: Provision the temporary subdomain in Hostinger

**Files:**
- Modify: Hostinger dashboard configuration for `khanect.com`
- Reference: `docs/plans/2026-03-13-omni-temporary-hostinger-design.md`

**Step 1: Create the site target**

Action: create an addon or subdomain website for `omni.khanect.com` in Hostinger.
Expected: Hostinger recognizes `omni.khanect.com` as a managed site target.

**Step 2: Confirm DNS**

Action: ensure the `omni` DNS record points to the Hostinger-managed website target for the temporary phase.
Expected: DNS lookup resolves for `omni.khanect.com`.

**Step 3: Confirm TLS**

Action: wait for or issue SSL for `omni.khanect.com`.
Expected: `https://omni.khanect.com` loads with a valid certificate.

### Task 3: Prepare the web app for the temporary hostname

**Files:**
- Reference: `apps/web/.env.example`
- Modify: Hostinger runtime environment configuration for the deployed app

**Step 1: Set required public runtime values**

Action: configure these web runtime variables in the temporary deployment:

```text
NEXT_PUBLIC_SITE_URL=https://omni.khanect.com
NEXT_PUBLIC_SUPABASE_URL=<real value>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<real value>
NEXT_PUBLIC_API_URL=<reachable backend URL or temporary placeholder>
```

Expected: the deployment environment has every required public variable.

**Step 2: Decide backend readiness mode**

Action: if a live backend exists, set `NEXT_PUBLIC_API_URL` to that endpoint. If not, explicitly treat the deployment as partial functionality.
Expected: no ambiguity about whether the temporary web app is fully functional or shell-only.

### Task 4: Deploy the Next.js web app to the temporary Hostinger target

**Files:**
- Reference: `apps/web/package.json`
- Reference: root `package.json`
- Modify: deployment procedure outside the repo or hosting-specific build settings

**Step 1: Build the web app with deploy preflight**

Run: `pnpm --filter @khanect/web run build:deploy`
Expected: a successful build with deploy preflight passing.

**Step 2: Publish to the Hostinger temporary site**

Action: deploy the built web app using the Hostinger-compatible method chosen for this hosting plan.
Expected: the web app is served from the `omni.khanect.com` site target.

**Step 3: Smoke test the public hostname**

Run: open `https://omni.khanect.com`
Expected: the app shell loads over HTTPS.

### Task 5: Validate end-to-end temporary behavior

**Files:**
- Reference: `apps/web/playwright.config.ts`
- Optional Test: `apps/web/e2e/*`

**Step 1: Verify readiness endpoint if present**

Run: `https://omni.khanect.com/api/ready`
Expected: healthy response if all required environment variables are configured.

**Step 2: Verify one critical browser flow**

Action: run a manual or automated smoke path against `https://omni.khanect.com`.
Expected: at least one user-critical screen loads without mixed-content, DNS, TLS, or runtime configuration failures.

**Step 3: Record temporary limitations**

Action: if backend-dependent flows are not live, document the exact limitation before broader sharing.
Expected: stakeholders understand whether the temporary deployment is full or partial.

### Task 6: Prepare the later DigitalOcean cutover

**Files:**
- Reference: `docs/plans/2026-03-13-omni-temporary-hostinger-design.md`
- Optional future docs: infrastructure or deployment runbook files

**Step 1: Reserve the final routing shape**

Action: plan for:

```text
omni.khanect.com -> frontend target
api.khanect.com -> backend target
```

Expected: frontend and backend hostnames are separated before migration.

**Step 2: Cut over with minimal blast radius**

Action: when DigitalOcean is ready, repoint only the affected DNS target and update runtime env if needed.
Expected: the public app URL remains unchanged for users.

**Step 3: Commit**

```bash
git add <any deployment docs updated during execution>
git commit -m "docs: document omni temporary hosting rollout"
```
