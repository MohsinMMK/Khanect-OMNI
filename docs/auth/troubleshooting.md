# Auth Troubleshooting Runbook

## Overview

This runbook provides step-by-step guidance for diagnosing and resolving common authentication issues in the Khanect Omni Health platform.

---

## Quick Diagnostic Checklist

```
□ Is the token present? (Authorization header for API, session cookie for web)
□ Is the token format correct (Bearer <token>)?
□ Has the token expired?
□ Is the token signature valid?
□ Is the issuer (iss) claim correct?
□ Is the audience (aud) claim correct?
□ Is the user ID (sub) present in claims?
□ Does the user have a `profiles` row with tenant_id and role?
□ For Go backend: is tenant_id in app_metadata or top-level claims?
□ For public signup / anonymous RPCs: do `supabase-jwt`, `kong-config`, and `web-env` agree on the ANON key?
□ Is there a correlation ID for tracing?
```

---

## Common Issues

### 1. 401 Unauthorized - Missing Token

**Symptoms**:
```json
{
  "error": {
    "code": "Unauthorized",
    "message": "Authorization token required"
  }
}
```

**Diagnosis**:
```bash
# Check if header is present
curl -v -H "Authorization: Bearer $TOKEN" https://api.khanect.health/v1/patients

# Look for in response headers:
# < HTTP/1.1 401 Unauthorized
# < X-Correlation-ID: abc-123
```

**Resolution Steps**:

1. **Verify header is sent**:
   ```javascript
   // Check client code
   console.log('Headers:', {
     'Authorization': `Bearer ${token}`  // Must not be undefined
   });
   ```

2. **Check for proxy stripping headers**:
   ```nginx
   # nginx config - ensure auth header passes through
   proxy_pass_request_headers on;
   proxy_set_header Authorization $http_authorization;
   ```

3. **Verify CORS preflight**:
   ```javascript
   // Ensure Authorization is in allowed headers
   fetch(url, {
     headers: {
       'Authorization': `Bearer ${token}`
     }
   });
   ```

---

### 2. 401 Unauthorized - Token Expired

**Symptoms**:
```json
{
  "error": {
    "code": "Unauthorized",
    "message": "Token has expired"
  }
}
```
HTTP Header: `X-Token-Expired: true`

**Diagnosis**:
```bash
# Decode token to check expiration
# Paste token at https://jwt.io or use:
echo $TOKEN | cut -d'.' -f2 | base64 -d | jq '.exp'

# Check current time
 date +%s

# Compare - if exp < current time, token is expired
```

**Resolution Steps**:

1. **Implement token refresh**:
   ```javascript
   // Check if token is expired before request
   const isTokenExpired = (token) => {
     const payload = JSON.parse(atob(token.split('.')[1]));
     return payload.exp * 1000 < Date.now();
   };
   
   if (isTokenExpired(token)) {
     await refreshToken();
   }
   ```

2. **Handle 401 with retry**:
   ```javascript
   const fetchWithAuth = async (url, options) => {
     let response = await fetch(url, {
       ...options,
       headers: { ...options.headers, 'Authorization': `Bearer ${token}` }
     });
     
     if (response.status === 401 && response.headers.get('X-Token-Expired')) {
       const newToken = await refreshToken();
       response = await fetch(url, {
         ...options,
         headers: { ...options.headers, 'Authorization': `Bearer ${newToken}` }
       });
     }
     
     return response;
   };
   ```

3. **Check refresh token validity**:
   ```bash
   # Test refresh endpoint
   curl -X POST https://api.khanect.health/auth/refresh \
     -H "Content-Type: application/json" \
     -d '{"refresh_token": "-your-refresh-token"}'
   ```

---

### 3. 401 Unauthorized - Invalid Signature

**Symptoms**:
```json
{
  "error": {
    "code": "Unauthorized",
    "message": "Invalid token signature"
  }
}
```

**Diagnosis**:
```bash
# Decode token header to check key ID (kid)
echo $TOKEN | cut -d'.' -f1 | base64 -d | jq

# Fetch JWKS
curl https://your-project.supabase.co/auth/v1/certs | jq

# Compare kid from token with available keys
```

**Root Causes**:

1. **Wrong Supabase project**:
   - Token from different Supabase project
   - Check `iss` claim matches expected Supabase URL

2. **Key rotation**:
   - Supabase rotated signing keys
   - JWKS cache needs refresh

**Resolution Steps**:

1. **Verify token issuer**:
   ```bash
   # Check iss claim
   echo $TOKEN | cut -d'.' -f2 | base64 -d | jq '.iss'
   # Should match: "https://your-project.supabase.co"
   ```

2. **Clear JWKS cache** (if running self-hosted):
   ```bash
   # Restart service to clear in-memory cache
   # Or call internal endpoint if available
   curl -X POST http://localhost:8080/_internal/refresh-jwks
   ```

3. **Re-authenticate user**:
   ```javascript
   // Force re-login
   await supabase.auth.signOut();
   window.location.href = '/login';
   ```

---

### 4. 401 Unauthorized - Invalid Claims

**Symptoms**:
```json
{
  "error": {
    "code": "Unauthorized",
    "message": "Invalid token claims"
  }
}
```

**Diagnosis**:
```bash
# Decode and inspect all claims
echo $TOKEN | cut -d'.' -f2 | base64 -d | jq

# Required claims checklist:
# - sub (subject/user ID)
# - iss (issuer)
# - aud (audience)
# - exp (expiration)
# - iat (issued at)
# - app_metadata.tenant_id (for Go backend)
# - app_metadata.role (for Go backend)
```

**Common Missing Claims**:

| Missing Claim | Cause | Fix |
|--------------|-------|-----|
| `sub` | Malformed token | Re-authenticate |
| `app_metadata.tenant_id` | User without tenant in app_metadata | Assign tenant via Supabase admin or ensure profiles row exists |
| `app_metadata.role` | No role in app_metadata | Assign role via Supabase admin |
| `iss` | Malformed token | Re-authenticate |

**Note**: The web tRPC layer does **not** rely on JWT custom claims for tenant/role -- it reads from the `profiles` table. Missing JWT claims primarily affect the Go backend. The live web request boundary in `apps/web/src/proxy.ts` also reads tenant/role from `profiles`.

---

### 5. 401 Unauthorized - Token Replay Detected

**Symptoms**:
```json
{
  "error": {
    "code": "Unauthorized",
    "message": "Token replay detected"
  }
}
```

**Severity**: HIGH - Security event triggered

**Diagnosis**:
```bash
# Check logs for replay attempts
grep "replay_detected" /var/log/khanect/auth.log

# Check security metrics
curl http://localhost:9090/metrics | grep khanect_auth_security_events_total
```

**Root Causes**:

1. **Legitimate replay**:
   - Client retry with same token
   - Network retry causing duplicate request

2. **Malicious replay**:
   - Token theft and reuse
   - Man-in-the-middle attack

**Resolution Steps**:

1. **Immediate Actions**:
   ```bash
   # Check for suspicious patterns
   # Multiple replays from same IP
   grep "replay" /var/log/khanect/auth.log | \
     jq -r '.correlation_id, .user_hash' | \
     sort | uniq -c | sort -rn | head -20
   ```

2. **If malicious activity suspected**:
   - Force password reset for affected user
   - Revoke all refresh tokens
   - Review access logs
   - Follow [Security Incident Response](./security-incident.md)

3. **If client issue**:
   ```javascript
   // Ensure token is not reused
   const pendingTokens = new Set();
   
   async function fetchWithToken(url, token) {
     if (pendingTokens.has(token)) {
       throw new Error('Token already in use');
     }
     pendingTokens.add(token);
     
     try {
       return await fetch(url, { headers: { 'Authorization': `Bearer ${token}` }});
     } finally {
       pendingTokens.delete(token);
     }
   }
   ```

---

### 6. 400 Bad Request - Malformed Token

**Symptoms**:
```json
{
  "error": {
    "code": "Bad Request",
    "message": "Malformed authorization token"
  }
}
```

**Diagnosis**:
```bash
# Check token structure
echo $TOKEN | tr '.' '\n' | wc -l
# Should output: 3

# Verify base64url encoding
echo $TOKEN | cut -d'.' -f1 | base64 -d 2>/dev/null | jq
# Should decode to valid JSON
```

**Common Causes**:

1. **Truncated token**:
   ```javascript
   // Wrong - substring
   const token = fullToken.substring(0, 100);  // Don't do this
   
   // Correct - use full token
   const token = fullToken;
   ```

2. **URL encoding issues**:
   ```javascript
   // Wrong - double encoding
   const token = encodeURIComponent(accessToken);
   
   // Correct - send as-is
   headers: { 'Authorization': `Bearer ${accessToken}` }
   ```

3. **Wrong token format**:
   ```javascript
   // Wrong - sending refresh token as access token
   headers: { 'Authorization': `Bearer ${refreshToken}` }
   
   // Correct - use access token
   headers: { 'Authorization': `Bearer ${accessToken}` }
   ```

---

### 7. Clock Skew Issues

**Symptoms**:
- Token valid on one server, invalid on another
- Intermittent "token not yet valid" errors
- Tokens fail validation immediately after issuance

**Diagnosis**:
```bash
# Check server time on all nodes
for host in api-1 api-2 api-3; do
  echo "$host: $(ssh $host date -u)"
done

# Compare with NTP
timedatectl status
ntpq -p
```

**Resolution**:

```bash
# Sync time on all servers
sudo apt-get install ntp
timedatectl set-ntp true
systemctl restart ntp

# Verify
watch -n 1 'date -u +%s'
```

**Configuration Tolerance**:
```go
// Current tolerance: 5 minutes
config.ClockSkewTolerance = 5 * time.Minute

// If needed, temporarily increase:
config.ClockSkewTolerance = 10 * time.Minute  // During migration
```

---

### 8. JWKS Fetch Failures

**Symptoms**:
- High latency on first requests
- "JWKS not available" errors
- Intermittent validation failures

**Diagnosis**:
```bash
# Test JWKS endpoint
curl -w "@curl-format.txt" -o /dev/null \
  https://your-project.supabase.co/auth/v1/certs

# Check connectivity
dig +short your-project.supabase.co
ping -c 4 your-project.supabase.co

# Check SSL/TLS
openssl s_client -connect your-project.supabase.co:443
```

**Resolution**:

1. **Increase cache TTL** (temporary):
   ```go
   verifier := auth.NewTokenVerifier(supabaseURL, anonKey)
   verifier.SetJWKSCacheTTL(2 * time.Hour)
   ```

2. **Pre-warm cache**:
   ```go
   // On startup, fetch JWKS
   if err := verifier.WarmCache(); err != nil {
     log.Fatal("Failed to fetch JWKS:", err)
   }
   ```

3. **Circuit breaker pattern**:
   ```go
   // Fallback to cached keys if fetch fails
   if err := verifier.FetchJWKS(); err != nil {
     if !verifier.HasCachedKeys() {
       return err  // No cached keys available
     }
     log.Warn("Using cached JWKS due to fetch failure")
   }
   ```

---

### 9. High Auth Latency

**Symptoms**:
- P95 auth latency > 500ms
- User complaints about slow login
- Timeout errors

**Diagnosis**:
```bash
# Check metrics
curl http://localhost:9090/metrics | grep khanect_auth_latency_seconds

# Analyze distribution
# Look for outliers in histogram buckets
```

**Common Causes**:

| Cause | Indicator | Fix |
|-------|-----------|-----|
| JWKS fetch latency | Spikes correlate with cache expiry | Increase cache TTL, pre-warm |
| Redis latency | High replay cache lookup time | Check Redis connection pool |
| CPU saturation | High CPU usage | Scale horizontally |
| Network issues | Connection timeouts | Check firewall/DNS |

**Resolution**:

```bash
# Enable detailed latency logging
export AUTH_LOG_LEVEL=DEBUG

# Monitor sub-operation latencies
# Look for: jwks_fetch, signature_verify, claims_validate, replay_check
```

---

## Log Analysis

### Finding Related Logs

```bash
# By correlation ID
grep "corr-abc-123" /var/log/khanect/auth.log | jq

# By user (use hash)
grep '"user_hash":"a1b2c3"' /var/log/khanect/auth.log | jq

# By time range
jq 'select(.timestamp >= "2024-01-01T00:00:00Z")' /var/log/khanect/auth.log

# Failed auth attempts
grep '"event_type":"auth_failure"' /var/log/khanect/auth.log | jq
```

### Log Fields Reference

```json
{
  "timestamp": "2024-01-01T00:00:00Z",
  "level": "INFO|WARN|ERROR",
  "service": "auth-gateway",
  "correlation_id": "abc-123",
  "trace_id": "trace-456",
  "user_hash": "a1b2c3d4",      // SHA-256 hash of user ID
  "tenant_hash": "e5f6g7h8",    // SHA-256 hash of tenant ID
  "event_type": "auth_success|auth_failure|token_refresh...",
  "message": "Human-readable message",
  "error": {                     // Only on failures
    "code": "AUTH_ERROR",
    "message": "Safe error message"
  },
  "metadata": {                  // Additional context
    "reason": "expired",
    "duration_ms": 45
  }
}
```

---

## Metrics Investigation

### Key Metrics Dashboard

```promql
# Auth success rate
sum(rate(khanect_auth_attempts_total{outcome="success"}[5m]))
/
sum(rate(khanect_auth_attempts_total[5m]))

# Auth latency p95
histogram_quantile(0.95,
  sum(rate(khanect_auth_latency_seconds_bucket[5m])) by (le)
)

# Failure reasons
sum by (reason) (rate(khanect_auth_attempts_total{outcome="failure"}[5m]))

# Security events
sum by (event_type) (rate(khanect_auth_security_events_total[5m]))
```

### Alerting Thresholds

| Metric | Warning | Critical |
|--------|---------|----------|
| Auth failure rate | > 10% | > 50% |
| P95 latency | > 200ms | > 1s |
| Security events | Any replay | > 10/min |
| JWKS fetch errors | > 1% | > 10% |

---

## Debugging Tools

### Token Decoder Script

```bash
#!/bin/bash
# decode-jwt.sh

TOKEN=$1

echo "=== JWT Header ==="
echo $TOKEN | cut -d'.' -f1 | base64 -d 2>/dev/null | jq

echo ""
echo "=== JWT Payload ==="
echo $TOKEN | cut -d'.' -f2 | base64 -d 2>/dev/null | jq

echo ""
echo "=== Expiration Check ==="
EXP=$(echo $TOKEN | cut -d'.' -f2 | base64 -d 2>/dev/null | jq '.exp')
NOW=$(date +%s)
if [ $EXP -gt $NOW ]; then
  echo "✓ Token valid for $((EXP - NOW)) seconds"
else
  echo "✗ Token expired $((NOW - EXP)) seconds ago"
fi
```

### Test Authentication Script

```bash
#!/bin/bash
# test-auth.sh

API_URL="https://api.khanect.health"
TOKEN=$1

echo "Testing authentication..."

RESPONSE=$(curl -s -w "\n%{http_code}" \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Correlation-ID: test-$(date +%s)" \
  "${API_URL}/v1/health/auth")

BODY=$(echo "$RESPONSE" | head -n1)
STATUS=$(echo "$RESPONSE" | tail -n1)

echo "Status: $STATUS"
echo "Response: $BODY"

if [ "$STATUS" = "200" ]; then
  echo "✓ Authentication successful"
else
  echo "✗ Authentication failed"
fi
```

---

## Escalation Procedures

### When to Escalate

| Issue | Escalate To | When |
|-------|-------------|------|
| Replay attacks | Security Team | Any confirmed replay |
| >50% auth failure | On-call Engineer | Sustained > 5 min |
| JWKS outage | Backend Team | > 10 min unavailable |
| Data breach | Security + Legal | Confirmed token theft |

### Emergency Contacts

```
Security On-Call:  security-oncall@khanect.health
Backend On-Call:  backend-oncall@khanect.health
Incident Channel: #incidents-khanect
```

---

### 10. Super Admin Access Issues

**Symptoms**:
- Super admin cannot access `/platform` routes
- Super admin stuck on `/dashboard` redirect loop
- `FORBIDDEN: Super admin access required` from tRPC

**Diagnosis**:

1. **Check `profiles` table**:
   ```sql
   SELECT id, role, is_super_admin, tenant_id
   FROM profiles
   WHERE id = '<user-uuid>';
   -- is_super_admin must be true
   ```

2. **Check JWT `app_metadata`**:
   ```bash
   # Decode token and check app_metadata.is_super_admin
   echo $TOKEN | cut -d'.' -f2 | base64 -d | jq '.app_metadata.is_super_admin'
   # Should be true for /platform route access
   ```

**Root Causes**:

| Issue | Cause | Fix |
|-------|-------|-----|
| Request boundary blocks `/platform` | `profiles.is_super_admin` is `false` and role is not `super_admin` | Update the `profiles` row |
| tRPC returns FORBIDDEN | `profiles.is_super_admin` is `false` | Update profiles table |
| Redirect loop | `proxy.ts` and tRPC disagree on resolved role/super-admin state | Ensure the `profiles` row is correct and review the active consolidation plan in `docs/plans/` |

**Important**: The active web request boundary (`apps/web/src/proxy.ts`) and the tRPC context both depend on the `profiles` table today, but they still resolve that state in separate layers. See `docs/plans/2026-03-23-frontend-auth-tenant-context-consolidation.md` for the planned cleanup.

---

### 11. OpenFGA / Authorization Issues

**Current State**: OpenFGA is **not enforced** in production. No OpenFGA server is deployed. If you see OpenFGA-related errors, the system should gracefully fall back to allow-all.

**Symptoms**:
- `authorizeAccess()` returning unexpected results
- Slow responses due to OpenFGA timeout

**Diagnosis**:

```bash
# Check enforcement mode
echo $OPENFGA_ENFORCEMENT_MODE
# Should be 'disabled' or unset

# Check if OpenFGA is configured
echo $OPENFGA_API_URL
# Should be empty in current deployment
```

**If OpenFGA errors appear in shadow/enforce mode**:

1. **Timeout**: OpenFGA server unreachable. Check `OPENFGA_API_URL` connectivity.
2. **HTTP 4xx/5xx**: Authorization model mismatch. Verify `OPENFGA_AUTHORIZATION_MODEL_ID`.
3. **Fallback**: In `shadow` mode, errors fall back to allow. In `enforce` mode, errors deny access.

**Emergency: Disable OpenFGA**:
```bash
# Set enforcement mode to disabled
OPENFGA_ENFORCEMENT_MODE=disabled
# Restart the web app
```

---

### 12. tRPC Context / Tenant Resolution Issues

**Symptoms**:
- `FORBIDDEN: Tenant context is required` from tRPC
- User authenticated but `tenantId` is null

**Diagnosis**:

```sql
-- Check user profile has tenant assignment
SELECT id, tenant_id, role, is_super_admin
FROM profiles
WHERE id = '<user-uuid>';
```

**Root Causes**:

| Issue | Cause | Fix |
|-------|-------|-----|
| `tenantId` null | User has no `tenant_id` in profiles | Assign user to a tenant |
| `role` null | User has no role in profiles | Assign a role |
| Profile not found | User authenticated but no profile row | Insert profile row |

**Note**: The tRPC context resolves auth from the `profiles` table, not from JWT claims. Ensure the profile row exists and has `tenant_id` and `role` populated.

---

### 13. 401 Unauthorized - Public Signup / Supabase Gateway Drift

**Symptoms**:

- Public signup page shows `Unauthorized`
- `https://db.khanect.com/rest/v1/rpc/list_signup_tenants` returns `401`
- `/api/ready` may still report healthy app env while signup RPCs fail

**Typical Cause**:

The public web app and Supabase gateway no longer agree on the anonymous key. This usually happens after reapplying `infra/k8s/supabase` without re-syncing Kong, or after web runtime env drift from the live `supabase-jwt` secret.

**Diagnosis**:

```bash
# Live Supabase anon key
kubectl -n supabase get secret supabase-jwt -o jsonpath='{.data.ANON_KEY}' | base64 -d

# Web runtime anon key (staging example)
kubectl -n apps-staging get secret web-env -o jsonpath='{.data.NEXT_PUBLIC_SUPABASE_ANON_KEY}' | base64 -d
```

If those values differ, the web app is using a stale public anon key.

Also inspect the live Kong config if Supabase was recently reapplied:

```bash
kubectl -n supabase get configmap kong-config -o yaml
```

If Kong still has placeholder or stale key-auth credentials, anonymous REST RPCs will be rejected even if `supabase-jwt` is correct.

**Resolution Steps**:

1. Re-sync the live Supabase JWT and Kong credentials:
   ```bash
   bash scripts/generate-supabase-jwt.sh
   ```
2. Re-run the staging or production deploy workflow so it repatches `web-env` from the live `supabase-jwt` secret.
3. Re-test the failing public RPC:
   ```bash
   curl -i https://db.khanect.com/rest/v1/rpc/list_signup_tenants
   ```

**Prevention**:

- Treat `supabase-jwt` as the source of truth for public Supabase auth values.
- Do not hand-edit checked-in Kong key-auth credentials.
- Let the deploy workflows patch `web-env` instead of storing `NEXT_PUBLIC_SUPABASE_ANON_KEY` as a standalone GitHub secret.

---

## Related Documentation

- [Architecture Documentation](./architecture.md) - System design
- [API Authentication Guide](./api-guide.md) - Client integration
- [Security Incident Response](./security-incident.md) - Security procedures
- [Service README](../../services/backend/auth/README.md) - Service details
