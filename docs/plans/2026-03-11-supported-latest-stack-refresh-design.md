# Supported-Latest Stack Refresh Design

**Problem:** The repository is close to current on the web surface, but dependency versions have drifted across the monorepo. The goal is to move the repo to the latest supportable versions without crossing platform boundaries that would turn the refresh into a multi-wave migration program.

**Approved approach:** Refresh dependencies by platform cluster. Keep web on the current Next.js 16 line, keep mobile on the Expo 55 / React Native 0.83 platform line unless a full Expo SDK migration is explicitly approved later, selectively refresh direct Go dependencies, and avoid speculative infra churn.

## Design

### Scope and upgrade policy

- Treat `apps/web`, `packages/shared`, and `packages/api-client` as a mostly safe refresh surface.
- Treat `apps/mobile-patient` and `apps/mobile-staff` as an Expo-managed platform cluster.
- Treat `services/backend` as a selective direct dependency refresh, not a blind transitive update.
- Leave Terraform, DOKS, and Redis version baselines unchanged unless a documented provider or runtime migration is required.

### Context7-backed constraints

- Next.js is already on `16.1.6`, which matches the current Context7-tracked line for this repository.
- Expo documentation states that each Expo SDK targets a specific React Native version, so `react-native` must not be upgraded independently of the owning Expo SDK.
- React Native upgrade guidance points to Upgrade Helper for native-template changes, but the mobile apps here are Expo-managed, so Expo remains the source of truth for the React Native line.
- Supabase SSR guidance continues to rely on `createServerClient` with explicit cookie handlers and early session refresh, so any `@supabase/ssr` upgrade must verify current Next.js App Router helpers and middleware behavior.

### Implementation shape

- Create an isolated git worktree before making dependency edits because the current `master` worktree is dirty.
- Update web and shared TypeScript dependencies that have supportable patch/minor movement.
- Update mobile dependencies only where they remain compatible with Expo SDK 55 and React Native 0.83.
- Update backend direct Go modules that have safe forward movement and keep the backend test suite green.
- Regenerate lockfiles and build artifacts only through the repo's normal package and Go tooling.

### Verification

- Run the repo gate: `pnpm nx run-many -t lint,typecheck,test,build --all`
- Run backend verification from `services/backend/`: `go test ./...`
- If mobile dependency changes require focused validation, run the mobile test targets explicitly in addition to the repo gate.

### Non-goals

- No forced Expo SDK 56+ migration in this batch.
- No independent React Native `0.84.x` jump while the apps remain on Expo SDK 55.
- No Terraform, Kubernetes, or DigitalOcean version migration.
- No attempt to make every transitive package match the newest registry version.
