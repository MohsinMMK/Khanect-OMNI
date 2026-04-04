# Security Incident Response

## Overview

This runbook covers authentication-related security incidents for the live Khanect OMNI auth stack. The current code-backed sources are:

- Web auth/session handling in `apps/web-vite`
- Mobile auth/token storage in the Expo apps
- Backend JWT validation and replay protection in `services/backend/auth`
- Security metrics and alerts in `services/backend/observability/auth` (AlertManager, Logger, Prometheus metrics)
- JWT security validation in `services/backend/security/jwt` (SecurityValidator, ReplayCache, JTIValidator)

## Incident Severity

- P1: active replay attack, confirmed credential compromise, or mass revocation requirement
- P2: invalid signature spikes, suspicious refresh patterns, or elevated auth failure rates
- P3: isolated account anomalies, clock skew, or repeated login failures
- P4: single failed login or a client-side auth error

## Incident 1: Token Replay

Replay protection is real in backend code and keyed by `jti`.

**Signals**

- `replay_detected` in backend logs or metrics
- The same token used more than once
- Unexpected repeated refresh attempts

**Immediate response**

1. Confirm the event is real and not a duplicate log line.
2. Identify the affected user, tenant, and correlation ID.
3. Force sign-out and re-authentication for the affected session.
4. If the token service is in play, revoke the current token family and reissue only after verification.

**Investigation**

- Review `services/backend/auth/verifier.go` and `services/backend/security/jwt/replay.go`.
- Check `services/backend/observability/auth/alerts.go` for `DetectReplayAttack()` alerts.
- Check whether the replay came from the same device, a second device, or a proxy.
- Verify whether the token service or replay cache restarted.

## Incident 2: Brute Force or Credential Stuffing

**Signals**

- Elevated failed-auth counts
- Many login attempts against the same account or IP range
- Suspicious refresh failures or repeated invalid-token responses

**Immediate response**

1. Confirm the spike in the auth metrics.
2. Identify the source IPs and target accounts.
3. Increase monitoring on the affected accounts and tenants.
4. If needed, temporarily block the source at the edge or platform layer.

**Recovery**

- Ask affected users to change passwords if compromise is suspected.
- Watch for follow-on replay or refresh abuse.

## Incident 3: Invalid Signature, Issuer, or Claims

These are backend JWT validation failures from `services/backend/auth/verifier.go` and `services/backend/auth/errors.go`.

**Signals**

- `Invalid token signature`
- `Invalid token issuer`
- `Invalid token claims`
- `Malformed authorization token`

**Immediate response**

1. Check whether the backend is pointed at the correct Supabase project.
2. Check whether the JWT secret or JWKS source has drifted.
3. Re-authenticate users if the token appears to come from the wrong project or an old signing key.

**Recovery**

- Verify the active Supabase configuration before restoring service.
- Re-test a fresh sign-in flow from web and mobile.

## Incident 4: Refresh Failures Or Expired Tokens

`services/backend/auth/errors.go` maps expired-token responses and can set `X-Token-Expired: true`.

**Signals**

- Frequent `Token has expired`
- Refresh failures
- Users being bounced back to sign-in

**Immediate response**

1. Confirm that access tokens are expiring rather than being rejected for another reason.
2. Check whether refresh tokens still work.
3. Confirm the mobile and web clients are using the current auth flow.

**Recovery**

- Web users should re-authenticate through Supabase session handling.
- Mobile users should refresh their session or sign back in.

## Incident 5: Super Admin Access Regression

**Signals**

- A super admin cannot reach `/platform`
- A non-super admin reaches a platform route

**Immediate response**

1. Check `profiles.is_super_admin`.
2. Check the browser session resolution in `apps/web-vite/app/lib/auth/browser-session.ts`.
3. Check the route guard in `apps/web-vite/app/routes/_platform.tsx`.

## Response Workflow

1. Detect the anomaly from logs, metrics, or user report.
2. Confirm the impacted user, tenant, and route.
3. Contain by forcing sign-out, revoking access, or isolating the affected account.
4. Investigate the underlying auth source: web session, mobile token store, or backend JWT validation.
5. Recover by re-authenticating and validating the full path end to end.
6. Document the timeline and update any stale runbook assumptions.

## Communication

- Use safe, non-PHI language in user notifications.
- Include correlation IDs when you have them.
- Do not expose raw token contents in support chat or tickets.

## Notes On Current Implementation

- The backend auth service still has implementation-limited pieces in `services/backend/auth/service.go`; do not assume a durable database-backed refresh-token store unless the code changes.
- OpenFGA is present in the web-vite codebase, but authorization may fall back when unconfigured.
- The removed `apps/web` Next.js request boundary is not part of the current incident response path.
- `/login` does not auto-redirect authenticated users — it always shows the form. Users must explicitly sign out to clear their session.
