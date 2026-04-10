# Authentication Documentation

Authentication and authorization guides for Khanect OMNI — covering web, mobile, and backend auth flows.

## Overview

This folder contains auth-related documentation for the live stack:

- **Web**: `apps/web-vite` with TanStack Start server functions
- **Mobile**: Expo apps with Supabase Auth + secure storage
- **Backend**: Go Encore with JWT validation and replay protection

---

## Use This When

| Situation | Start Here |
|-----------|------------|
| Understanding the auth architecture | [`architecture.md`](./architecture.md) |
| Implementing API authentication | [`api-guide.md`](./api-guide.md) |
| Working with server functions auth | [`server-functions.md`](./server-functions.md) |
| Debugging auth issues | [`troubleshooting.md`](./troubleshooting.md) |
| Responding to a security incident | [`security-incident.md`](./security-incident.md) |

---

## Document Map

| File | Purpose |
|------|---------|
| `architecture.md` | Auth architecture for web (TanStack), mobile (Expo), and backend (Go Encore) |
| `api-guide.md` | API authentication patterns, JWT usage, and client integration |
| `server-functions.md` | TanStack Start server functions with JWT interceptor middleware |
| `troubleshooting.md` | Diagnostic checklist and common auth issue resolution |
| `security-incident.md` | Incident response runbook for token replay, credential compromise, etc. |

---

## Quick Links

### Related Documentation

- [`docs/security/`](../security/) — Security controls, tenant isolation, secrets
- [`docs/reference/server-functions/`](../reference/server-functions/) — Server function patterns
- [`.planning/codebase/ARCHITECTURE.md`](../../.planning/codebase/ARCHITECTURE.md) — System architecture overview

### Code Anchors

| Component | Location |
|-----------|----------|
| Web auth routes | `apps/web-vite/app/routes/_auth.*` |
| Web session handling | `apps/web-vite/app/lib/auth/browser-session.ts` |
| Server function middleware | `apps/web-vite/app/lib/server-fns/middleware/` |
| Backend JWT verifier | `services/backend/auth/verifier.go` |
| Replay protection | `services/backend/security/jwt/replay.go` |

---

## Status

**Last Updated**: 2026-04-09

The auth stack is stable and production-ready. All route guards use TanStack Router `beforeLoad` hooks. Legacy Next.js tRPC references have been removed.
