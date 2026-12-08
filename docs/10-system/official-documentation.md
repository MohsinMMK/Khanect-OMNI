# Official Documentation Index

Routing index of **authoritative first-party docs** for Khanect OMNI’s **current** stack. Versions are from repo manifests/config on this tree; **always re-check the listed local path** before implementing.

**How to use (agents):** open this file → pick only the relevant row(s) → open the deep link(s) → confirm version/API against local SoT → then code. Do not treat this index as architecture guidance (see `docs/10-system/architecture.md` and `graphify-out/`).

**Out of scope:** transitive dependency dumps, blog posts, aggregators, and GitHub README mirrors when a first-party docs site exists.

---

## Runtimes & languages

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Node.js | engines `>=24.18.0`; CI Node 24 | `package.json` (`engines`), `.github/workflows/ci.yaml` | [Node 24 API](https://nodejs.org/docs/latest-v24.x/api/) |
| pnpm | `11.13.1` (`packageManager`) | `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` | [pnpm](https://pnpm.io/) · [Workspaces](https://pnpm.io/workspaces) |
| TypeScript | `7.0.2` | root / app / package `package.json`, `tsconfig.base.json` | [TS handbook](https://www.typescriptlang.org/docs/) · [7.0 announce](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) |
| Go | language `1.26`; CI `1.26.5` | `services/backend/go.mod`, `.github/workflows/ci.yaml` | [Go docs](https://go.dev/doc/) · [Go 1.26 notes](https://go.dev/doc/go1.26) |
| React (web) | `19.2.7` | `apps/web-vite/package.json`, `pnpm-lock.yaml` | [React](https://react.dev/) · [React Compiler](https://react.dev/learn/react-compiler) · [Compiler config](https://react.dev/reference/react-compiler/configuration) |
| React (mobile) | `19.2.3` | `apps/mobile-patient/package.json`, `apps/mobile-staff/package.json` | [React](https://react.dev/) |
| React Native | `0.86.0` | mobile app `package.json` files | [RN docs](https://reactnative.dev/docs/getting-started) |

---

## Web app (TanStack + Vite+)

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| TanStack Start | `1.168.28` | `apps/web-vite/package.json` | [Start overview](https://tanstack.com/start/latest/docs/framework/react/overview) · [Start hub](https://tanstack.com/start/latest) |
| TanStack Router | `1.170.18` | `apps/web-vite/package.json` | [Router overview](https://tanstack.com/router/latest/docs/overview) · [Router hub](https://tanstack.com/router/latest) |
| TanStack Query | `5.101.0` | web + mobile + `packages/data-layer/package.json` | [Query React overview](https://tanstack.com/query/latest/docs/framework/react/overview) · [Query hub](https://tanstack.com/query/latest) |
| TanStack Table | `^8.21.3` | `apps/web-vite/package.json` | [Table hub](https://tanstack.com/table/latest) |
| TanStack Form | `1.33.2` | `apps/web-vite/package.json` | [Form hub](https://tanstack.com/form/latest) |
| TanStack Virtual | `3.14.6` | `apps/web-vite/package.json` | [Virtual hub](https://tanstack.com/virtual/latest) |
| Vite+ (`vp`) | `vite-plus` / `@voidzero-dev/vite-plus-core` `0.2.4` | root + `apps/web-vite/package.json`, `pnpm-workspace.yaml` overrides | [Vite+ guide](https://viteplus.dev/guide/) · [Migrate](https://viteplus.dev/guide/migrate) |
| Vite (via Vite+) | `8.x` family (lock resolves `vite@8.0.7` under Vite+) | `pnpm-lock.yaml`, Vite+ override | [Vite](https://vite.dev/) |
| Vitest | `4.1.10` | `pnpm-workspace.yaml` override, mobile/web tooling | [Vitest](https://vitest.dev/) |
| Rolldown / Oxc | bundled by Vite+ `0.2.4` | `node_modules/vite-plus/package.json` (oxlint/oxfmt pins) | [Rolldown](https://rolldown.rs/) · [Oxlint](https://oxc.rs/docs/guide/usage/linter.html) · [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) |
| Tailwind CSS (web) | `4.3.1` | `apps/web-vite/package.json` | [Tailwind docs](https://tailwindcss.com/docs) |
| shadcn/ui (Base Luma) | CLI `4.x` (`shadcn` `4.11.0` web / `4.13.0` UI pkg); style `base-luma` | `packages/ui/components.json`, `apps/web-vite/components.json` | [shadcn docs](https://ui.shadcn.com/docs) · [Install](https://ui.shadcn.com/docs/installation) · [Components](https://ui.shadcn.com/docs/components) |
| Base UI | `@base-ui/react` `1.6.0` | `packages/ui/package.json` | [Base UI quick start](https://base-ui.com/react/overview/quick-start) · [Button](https://base-ui.com/react/components/button) |
| Hugeicons | `@hugeicons/react` `^1.1.7`, core-free `^4.2.1` | web + `packages/ui/package.json`, `app/components/icons/hugeicons.tsx` | [Hugeicons docs](https://hugeicons.com/docs) |
| Valibot | `1.4.1` | web + `packages/data-layer` + `packages/shared` | [Valibot](https://valibot.dev/) · [Introduction](https://valibot.dev/guides/introduction/) |

---

## Mobile (Expo)

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Expo SDK | `~57.0.6` | mobile `package.json`, `app.json` | [Expo docs](https://docs.expo.dev/) · [SDK 57](https://docs.expo.dev/versions/v57.0.0/) |
| Expo Router | `~57.0.6` | mobile `package.json`, `app.json` plugins | [Expo Router](https://docs.expo.dev/router/introduction/) |
| EAS Build / Update | EAS CLI `>=15.0.0`; `appVersionSource: remote` | `apps/mobile-*/eas.json`, `.github/workflows/eas-build.yaml` | [EAS](https://docs.expo.dev/eas/) · [EAS Build](https://docs.expo.dev/build/introduction/) · [EAS Update](https://docs.expo.dev/eas-update/introduction/) |
| NativeWind | `^4.2.5` | mobile `package.json` | [NativeWind](https://www.nativewind.dev/) · [Install](https://www.nativewind.dev/docs/getting-started/installation) |
| WatermelonDB | `0.28.0` | mobile `package.json` | [WatermelonDB docs](https://watermelondb.dev/docs) |
| Zustand | `^5.0.14` → `5.0.14` | mobile `package.json` | [Zustand](https://zustand.docs.pmnd.rs/) |
| tRPC client | `11.18.0` | mobile + `packages/api-client/package.json` | [tRPC](https://trpc.io/docs) · [Client](https://trpc.io/docs/client/vanilla) |
| Zod | `4.4.3` | mobile + `packages/api-client` + `packages/shared` | [Zod](https://zod.dev/) |
| Tailwind (mobile) | `^3.4.19` | mobile `package.json` (NativeWind v4 stack) | [Tailwind v3 docs](https://v3.tailwindcss.com/docs) |
| AsyncStorage | `2.2.0` (`@react-native-async-storage/async-storage`) | mobile `package.json`, `pnpm-lock.yaml` | [Expo AsyncStorage (SDK 57)](https://docs.expo.dev/versions/v57.0.0/sdk/async-storage/) · [package repo](https://github.com/react-native-async-storage/async-storage) |
| Expo SecureStore | `57.0.1` (`expo-secure-store` `~57.0.1`) | mobile `package.json`, `app.json` plugins | [SecureStore (SDK 57)](https://docs.expo.dev/versions/v57.0.0/sdk/securestore/) |
| Maestro | CI-installed CLI | `.github/workflows/mobile-e2e.yaml` | [Maestro](https://docs.maestro.dev/) · [Quickstart](https://docs.maestro.dev/get-started/quickstart) |

---

## Backend (Encore + Go libs)

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Encore.go | `v1.57.5` | `services/backend/go.mod`, CI install pin | [Encore Go](https://encore.dev/docs/go) · [Services](https://encore.dev/docs/go/primitives/services) |
| pgx | `v5.10.0` | `services/backend/go.mod` | [pgx/v5 module](https://pkg.go.dev/github.com/jackc/pgx/v5) |
| go-redis | `v9.21.0` | `services/backend/go.mod` | [go-redis](https://redis.uptrace.dev/) · [module](https://pkg.go.dev/github.com/redis/go-redis/v9) |
| golang-jwt | `v5.3.1` | `services/backend/go.mod` | [jwt/v5](https://pkg.go.dev/github.com/golang-jwt/jwt/v5) |
| Sentry (Go) | `v0.48.0` | `services/backend/go.mod` | [Sentry Go](https://docs.sentry.io/platforms/go/) · [module](https://pkg.go.dev/github.com/getsentry/sentry-go) |
| Prometheus client | `v1.23.2` | `services/backend/go.mod` | [Prometheus docs](https://prometheus.io/docs/introduction/overview/) · [client_golang](https://pkg.go.dev/github.com/prometheus/client_golang) |
| OpenTelemetry (Go) | `otel` `v1.44.0` (indirect) | `services/backend/go.mod` | [OpenTelemetry](https://opentelemetry.io/docs/) |

---

## Auth, authorization & data platforms

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Supabase JS | `2.110.6` | root + web + mobile + shared `package.json` | [Supabase docs](https://supabase.com/docs) · [JS reference](https://supabase.com/docs/reference/javascript/introduction) |
| Supabase SSR | `0.12.3` | `apps/web-vite/package.json` | [Supabase docs](https://supabase.com/docs) · [Auth JWTs](https://supabase.com/docs/guides/auth/jwts) |
| Supabase Auth (GoTrue) | image `supabase/gotrue:v2.189.0` | `infra/k8s/supabase/gotrue.yaml` | [Auth guides](https://supabase.com/docs/guides/auth) · [GoTrue repo](https://github.com/supabase/auth) |
| Supabase RLS | PG 16 policies | `supabase/migrations/`, `infra/k8s/supabase/cloudnative-pg.yaml` | [RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security) · [PG 16 RLS](https://www.postgresql.org/docs/16/ddl-rowsecurity.html) |
| OpenFGA server | image `openfga/openfga:v1.18.1` | `infra/k8s/auth/openfga.yaml` | [OpenFGA docs](https://openfga.dev/docs/) · [Getting started](https://openfga.dev/docs/getting-started) · [API](https://openfga.dev/api/service) · [Config](https://openfga.dev/docs/getting-started/setup-openfga/configuration) |
| OpenFGA model | store/model IDs in lifecycle | `config/openfga/authorization-model.fga`, `config/openfga/lifecycle.json` | [Modeling](https://openfga.dev/docs/modeling) · [Modeling start](https://openfga.dev/docs/modeling/getting-started) · [Interacting](https://openfga.dev/docs/interacting) |
| OpenFGA JS SDK | `0.9.6` | `apps/web-vite/package.json` | [OpenFGA docs](https://openfga.dev/docs/) · [JS SDK repo](https://github.com/openfga/js-sdk) |
| PostgreSQL | `16.8` image (`ghcr.io/cloudnative-pg/postgresql:16.8`) | `infra/k8s/supabase/cloudnative-pg.yaml` | [PostgreSQL 16](https://www.postgresql.org/docs/16/) |
| CloudNativePG | install path `cnpg-1.25.1` / `release-1.25` | `infra/k8s/supabase/cloudnative-pg.yaml` comments | [CNPG 1.25](https://cloudnative-pg.io/documentation/1.25/) |
| PostgREST | `v14.12` | `infra/k8s/supabase/postgrest.yaml` | [PostgREST v14](https://docs.postgrest.org/en/v14/) · [API ref](https://docs.postgrest.org/en/v14/references/api.html) |
| Supabase Realtime | `v2.102.3` | `infra/k8s/supabase/realtime.yaml` | [Realtime repo](https://github.com/supabase/realtime) · [Supabase Realtime](https://supabase.com/docs/guides/realtime) |
| Kong Gateway | `3.9.1` | `infra/k8s/supabase/kong.yaml` | [Kong Gateway](https://developer.konghq.com/gateway/) · [Configuration](https://developer.konghq.com/gateway/configuration/) |
| Redis (in-cluster) | `7.4.9-alpine` | `infra/k8s/base/redis.yaml` | [Redis docs](https://redis.io/docs/latest/) |
| Upstash Redis REST | env-configured (no app package pin) | `.env.example` (`UPSTASH_REDIS_REST_*`) | [Upstash Redis](https://upstash.com/docs/redis/overall/getstarted) |

---

## Storage & filesystems

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Supabase Storage (buckets + object policies) | buckets `claim-documents`, `invoice-pdfs`, `patient-documents` + tenant path policies on `storage.objects` | `supabase/migrations/20260415000000_billing_storage_buckets.sql`, `supabase/migrations/20260415020000_patient_documents_bucket.sql` | [Storage](https://supabase.com/docs/guides/storage) · [Buckets](https://supabase.com/docs/guides/storage/buckets/fundamentals) · [Access control](https://supabase.com/docs/guides/storage/security/access-control) · [Helper functions](https://supabase.com/docs/guides/storage/schema/helper-functions) |
| DigitalOcean Block Storage (`do-block-storage`) | StorageClass `do-block-storage` on CNPG + Redis PVCs | `infra/k8s/supabase/cloudnative-pg.yaml`, `infra/k8s/base/redis.yaml` | [DO Volumes](https://docs.digitalocean.com/products/volumes/) · [DOKS add volumes](https://docs.digitalocean.com/products/kubernetes/how-to/add-volumes/) · [DOKS storage feature](https://docs.digitalocean.com/products/kubernetes/details/features/#storage) |
| Kubernetes PersistentVolumes / StorageClasses | PVC + `volumeClaimTemplates` using `do-block-storage` | same CNPG + Redis manifests | [Persistent Volumes](https://kubernetes.io/docs/concepts/storage/persistent-volumes/) · [Storage Classes](https://kubernetes.io/docs/concepts/storage/storage-classes/) · [CNPG storage](https://cloudnative-pg.io/documentation/1.25/storage/) |

---

## AI & voice

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Genkit Go | `v1.10.0` | `services/backend/go.mod`, `services/backend/agent/` | [Genkit Go start](https://genkit.dev/docs/go/get-started/) · [Models](https://genkit.dev/docs/go/models/) · [Flows](https://genkit.dev/docs/go/flows/) · [module v1.10.0](https://pkg.go.dev/github.com/firebase/genkit/go@v1.10.0) |
| LiveKit Server (Helm) | chart `livekit/livekit-server` `v1.9.0` | `infra/livekit/values.production.yaml` | [LiveKit docs](https://docs.livekit.io/intro/overview/) · [K8s self-host](https://docs.livekit.io/transport/self-hosting/kubernetes/) · [Deployment](https://docs.livekit.io/transport/self-hosting/deployment/) |
| LiveKit JS client | `2.20.1` | `apps/web-vite/package.json` | [JS client SDK](https://docs.livekit.io/reference/client-sdk-js/) |
| LiveKit React components | `2.9.23` | `apps/web-vite/package.json` | [LiveKit docs](https://docs.livekit.io/intro/overview/) |
| LiveKit React Native | `^2.11.1` / webrtc `^144.1.1` | `apps/mobile-patient/package.json` | [RN client SDK](https://docs.livekit.io/reference/client-sdk-react-native/) |
| LiveKit server-sdk-go | `v2.18.1` (+ protocol `v1.49.0`) | `services/backend/go.mod` | [server-sdk-go/v2](https://pkg.go.dev/github.com/livekit/server-sdk-go/v2) |

---

## Deployment, orchestration & platform

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| DigitalOcean Kubernetes (DOKS) | Terraform default `1.32.13-do.0`; region `blr1` | `infra/terraform/variables.tf`, `infra/terraform/doks.tf` | [DOKS](https://docs.digitalocean.com/products/kubernetes/) · [Connect](https://docs.digitalocean.com/products/kubernetes/how-to/connect-to-cluster/) · [doctl](https://docs.digitalocean.com/reference/doctl/) |
| DigitalOcean Container Registry | `registry.digitalocean.com/khanect-omni` | deploy workflows, `infra/k8s/**/deployment*.yaml` | [DOCR](https://docs.digitalocean.com/products/container-registry/) |
| Kubernetes | DOKS-managed; manifests under `infra/k8s/` | `infra/k8s/`, deploy workflows | [Kubernetes docs](https://kubernetes.io/docs/home/) |
| Helm | LiveKit chart install path | `infra/livekit/values.production.yaml` | [Helm](https://helm.sh/docs/) |
| Terraform | required `>= 1.15.5, < 1.16.0`; DO provider `>= 2.87.0, < 3.0.0` | `infra/terraform/main.tf` | [Terraform](https://developer.hashicorp.com/terraform/docs) |
| GitHub Actions | workflows + self-hosted runners | `.github/workflows/`, `infra/k8s/ci/actions-runner.yaml` | [Actions](https://docs.github.com/en/actions) |
| Gotenberg | `8.34.0` | `infra/k8s/billing/gotenberg.yaml` | [Gotenberg](https://gotenberg.dev/docs/getting-started/introduction) · [Install](https://gotenberg.dev/docs/getting-started/installation) |

---

## Monorepo, CI, test & quality tooling

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Nx | `23.1.0` | root `package.json`, `nx.json` | [Nx docs](https://nx.dev/docs/getting-started/intro) · [Affected](https://nx.dev/docs/features/ci-features/affected) |
| Playwright | `1.61.0` | root + `apps/web-vite/package.json` | [Playwright](https://playwright.dev/docs/intro) |
| MSW | `2.14.6` | `apps/web-vite/package.json` | [MSW](https://mswjs.io/docs/) · [Quick start](https://mswjs.io/docs/quick-start) |
| Testing Library | React `^16.3.2`; RN `^14.0.0` | web + mobile `package.json` | [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) |
| happy-dom | `20.10.6` | web + mobile `package.json` | [happy-dom repo](https://github.com/capricorn86/happy-dom) |

---

## Observability

| Label | Version (evidenced) | Local source of truth | Official docs |
|-------|---------------------|-----------------------|---------------|
| Prometheus (scrape/alerts) | LiveKit metrics port `6789`; `PrometheusRule` manifests | `infra/observability/livekit/`, `infra/livekit/values.production.yaml` | [Prometheus](https://prometheus.io/docs/introduction/overview/) |
| Sentry | Go SDK `v0.48.0` | `services/backend/go.mod` | [Sentry](https://docs.sentry.io/) · [Go SDK](https://docs.sentry.io/platforms/go/) |
| OpenTelemetry | Go OTel `v1.44.0` (indirect) | `services/backend/go.mod` | [OpenTelemetry](https://opentelemetry.io/docs/) |

---

## Version refresh checklist

When bumping a dependency or image, update:

1. The **local source-of-truth** file listed above (manifest/config).
2. The **Version** cell in this index if the family/pin changes.
3. Any deep link that is version-scoped (e.g. Expo SDK major, PostgREST major, CNPG minor docs path, PostgreSQL major).

Repo version guards: `pnpm audit:versions:strict`, `scripts/audit-versions.mjs`.
