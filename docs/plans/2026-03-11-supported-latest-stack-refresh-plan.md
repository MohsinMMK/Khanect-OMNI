# Supported-Latest Stack Refresh Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Refresh the monorepo to the latest supportable dependency versions without crossing platform boundaries that would require a broader migration program.

**Architecture:** Execute the refresh by platform cluster instead of package-by-package. Web and shared packages get safe dependency bumps, mobile stays coherent with Expo SDK 55, backend direct Go dependencies move selectively, and every batch is validated against the repo's existing gates.

**Tech Stack:** pnpm workspaces, Nx, Next.js 16, Expo 55, React Native 0.83, Go 1.24, Encore, Vitest

---

### Task 1: Create an isolated upgrade worktree and baseline

**Files:**
- Create: a new git worktree outside the dirty `master` checkout
- Modify: none
- Test: none

**Step 1: Create the isolated worktree**

Run: `git worktree add ..\\khanect-omni-supported-latest-refresh -b chore/supported-latest-refresh`
Expected: a new worktree is created on a dedicated branch

**Step 2: Confirm the new worktree is clean**

Run: `git status --short --branch`
Expected: clean branch state inside the new worktree

**Step 3: Re-read the relevant manifests in the new worktree**

Run: `rg --files -g 'package.json' -g 'go.mod' -g '*.tf'`
Expected: only repo-managed manifests are inspected, not `node_modules`

**Step 4: Commit the planning docs if appropriate**

Run: `git status --short`
Expected: only the new plan/design docs appear if they were created in the worktree

### Task 2: Write the failing dependency inventory tests and capture target versions

**Files:**
- Modify: `package.json`
- Modify: `apps/web/package.json`
- Modify: `apps/mobile-patient/package.json`
- Modify: `apps/mobile-staff/package.json`
- Modify: `packages/shared/package.json`
- Modify: `packages/api-client/package.json`
- Modify: `services/backend/go.mod`
- Test: use existing verification commands as the failure signal for incompatible upgrades

**Step 1: Capture the current upgrade candidates**

Run: `pnpm outdated -r`
Expected: identifies JS/TS dependency candidates and known major-version jumps

**Step 2: Capture current Go direct dependency candidates**

Run: `go list -m -u all`
Expected: identifies direct and transitive Go updates before editing `go.mod`

**Step 3: Define the allowed version policy**

- Allow web/shared patch and minor bumps on the current framework line.
- Allow mobile only on Expo SDK 55-compatible package versions.
- Allow backend direct dependency updates that do not force a Go or Encore platform migration.

**Step 4: Record the blocked candidates**

- `react-native@0.84.x` is blocked unless Expo SDK is migrated.
- Terraform/DOKS/Redis version changes are blocked in this batch.
- Any dependency that forces a failing gate without a clear migration path is blocked from this pass.

### Task 3: Update the web and shared TypeScript surface

**Files:**
- Modify: `package.json`
- Modify: `apps/web/package.json`
- Modify: `packages/shared/package.json`
- Modify: `packages/api-client/package.json`
- Modify: `pnpm-lock.yaml`

**Step 1: Make the smallest safe manifest edits**

- Bump web/shared packages that have supportable patch/minor movement.
- Do not upgrade `next` or `eslint-config-next` off `16.1.6`.
- Do not force unsupported dev-tool jumps if Next.js integration is uncertain.

**Step 2: Install and refresh the lockfile**

Run: `pnpm install`
Expected: lockfile updates cleanly without dependency resolution errors

**Step 3: Run focused web/shared verification and watch for failures**

Run: `pnpm --filter @khanect/web run lint`
Expected: pass

Run: `pnpm --filter @khanect/web exec next typegen`
Expected: pass

Run: `pnpm --filter @khanect/web run typecheck`
Expected: pass

Run: `pnpm --filter @khanect/web exec vitest run`
Expected: pass

Run: `pnpm --filter @khanect/web run build`
Expected: pass

**Step 4: Revert or reduce any unsafe bump**

- If a package upgrade causes integration or type failures without a clear patch-level fix, drop that package from this batch rather than broadening scope.

### Task 4: Update the mobile dependency surface without leaving Expo SDK 55

**Files:**
- Modify: `apps/mobile-patient/package.json`
- Modify: `apps/mobile-staff/package.json`
- Modify: `pnpm-lock.yaml`

**Step 1: Apply only Expo 55-compatible dependency updates**

- Keep `expo`, `expo-router`, `react`, and `react-native` on the Expo 55 line.
- Update only package versions that remain compatible with the Expo 55 platform.
- Do not force `tailwindcss@4` into the NativeWind mobile apps unless the mobile toolchain explicitly supports it.

**Step 2: Refresh the lockfile**

Run: `pnpm install`
Expected: lockfile updates without forcing a platform migration

**Step 3: Run focused mobile verification**

Run: `pnpm --dir apps/mobile-patient run typecheck`
Expected: pass

Run: `pnpm --dir apps/mobile-patient run test:run`
Expected: pass

Run: `pnpm --dir apps/mobile-staff run typecheck`
Expected: pass

Run: `pnpm --dir apps/mobile-staff run test:run`
Expected: pass

**Step 4: Stop if Expo platform drift appears**

- If `pnpm install` or the type/tests imply an Expo SDK migration, stop and move that work to a separate migration wave.

### Task 5: Update direct backend Go dependencies conservatively

**Files:**
- Modify: `services/backend/go.mod`
- Modify: `services/backend/go.sum`

**Step 1: Update only direct modules with safe forward movement**

- Prefer direct module bumps such as JWT, Anthropic SDK, Google GenAI, and related direct dependencies.
- Do not force a new Go toolchain or an Encore platform jump in this batch.

**Step 2: Tidy the module graph**

Run: `go mod tidy`
Expected: `go.mod` and `go.sum` settle without unresolved modules

**Step 3: Run backend verification**

Run: `go test ./...`
Expected: pass

**Step 4: Reduce scope if failures indicate a platform migration**

- If a dependency bump requires broader code or platform changes, revert that specific module from this batch.

### Task 6: Run the full repo gate and finalize

**Files:**
- Modify: `pnpm-lock.yaml`
- Modify: `services/backend/go.sum`
- Modify: any manifests changed in prior tasks

**Step 1: Run the full repo verification gate**

Run: `pnpm nx run-many -t lint,typecheck,test,build --all`
Expected: pass

**Step 2: Run any missing focused verification again if needed**

- Re-run the web, mobile, or backend focused commands if the full gate output is ambiguous for a touched surface.

**Step 3: Review the final diff**

Run: `git diff --stat`
Expected: only manifest, lockfile, and required compatibility changes are present

**Step 4: Prepare the branch for review**

Run: `git status --short`
Expected: clean understanding of every modified file before review or commit
