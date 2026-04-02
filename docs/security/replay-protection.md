# Replay Protection Strategy

Replay protection is implemented in the backend, but it is not a distributed, cluster-wide nonce service yet.

## What Exists Today

### 1. Short token lifetime

The live auth flow still relies on short-lived JWTs as the first line of defense.

### 2. JWT `jti` tracking in the backend verifier

`services/backend/auth/verifier.go` parses `jti` into `claims.TokenID` and checks it against an in-memory `seenTokens` cache:

- if the token has no `jti`, replay checking is skipped
- if the `jti` has already been seen, verification returns `ErrReplayDetected`
- if the `jti` is new, it is stored until token expiry
- expired entries are cleaned up by a background goroutine

That means replay protection is active, but it is process-local unless the verifier is wired to a shared cache.

### 3. Shared replay-cache abstractions exist

`services/backend/security/jwt/replay.go` defines reusable cache implementations:

- `RedisReplayCache`
- `InMemoryReplayCache`
- `NoOpReplayCache`

Those types are available for a distributed deployment, but the live verifier path still uses the in-memory `seenTokens` map by default.

## Current Deployment Reality

- Replays are detected by the backend auth verifier, not by the web app.
- The protection is strongest within a single running backend process.
- A backend restart clears the in-memory replay cache.
- Multiple backend instances do not share replay state unless the verifier is connected to a shared cache.

## Related Token Checks

Replay protection is separate from the other JWT checks the backend performs:

- signature verification
- issuer validation
- audience validation
- expiration validation
- not-before validation where applicable

## What This Is Not

- It is not a Redis-backed distributed nonce service in production today.
- It is not request signing.
- It is not a client-side browser token binding mechanism.

## Operational Guidance

- Keep access tokens short-lived.
- Preserve `jti` if the issuer provides it.
- Treat missing `jti` as a reduced-security path.
- If the deployment needs cross-instance replay protection, wire the verifier to a shared `ReplayCache` implementation.

## References

- [OWASP JWT Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
- [RFC 7519 - JWT](https://tools.ietf.org/html/rfc7519)
- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
