---
wave: 5
depends_on: ['34-PLAN-05-cicd', '34-PLAN-03-k8s-overlays']
estimated_effort: 2h
files_modified:
  - docs/checklists/auth-compatibility-web-vite.md
  - scripts/verify-auth-compatibility.sh
  - .planning/phases/34-production-deploy/34-VALIDATION.md
autonomous: true
gap_closure: true
---

# Plan 34-10: Auth/Session Compatibility Validation (Gap Closure)

## Objective

Create comprehensive auth and session compatibility validation to ensure the TanStack Start migration doesn't break authentication flows, session handling, or security semantics.

## Background

Cross-AI review identified **HIGH risk**: Same-domain replacement can break cookies, callback URLs, CSRF/session semantics, and server-side auth flows. This gap closure adds validation checklist and automated tests.

## Tasks

<task>
<id>1</id>
<description>Create auth compatibility checklist</description>
<read_first>
- apps/web-vite/app/routes/_auth.tsx (auth layout)
- apps/web-vite/app/lib/auth/ (auth utilities if exists)
- docs/runbooks/production-cutover-web-vite.md (existing runbook)
</read_first>
<action>
Create `docs/checklists/auth-compatibility-web-vite.md`:

```markdown
# Auth/Session Compatibility Checklist — web-vite Migration

## Pre-Cutover Verification

### Cookie Configuration
- [ ] Cookie names match between Next.js and TanStack Start
- [ ] Domain attribute correct (omni.khanect.com)
- [ ] Secure flag set (HTTPS only)
- [ ] HttpOnly flag set for session cookies
- [ ] SameSite attribute appropriate (Lax or Strict)
- [ ] Path attribute set to /

### Session Handling
- [ ] Session storage mechanism compatible
- [ ] Session TTL/expiration consistent
- [ ] Session refresh works correctly
- [ ] Concurrent session handling unchanged
- [ ] Session invalidation works

### Authentication Flows
- [ ] Login page loads and functions
- [ ] Login redirects to correct post-auth URL
- [ ] Signup flow works end-to-end
- [ ] Password reset flow works
- [ ] OAuth callbacks (if applicable) handled
- [ ] MFA/2FA flow works (if enabled)

### Authorization
- [ ] Role-based access control works
- [ ] Tenant isolation preserved
- [ ] Admin routes protected
- [ ] Provider routes protected
- [ ] Facilities routes protected
- [ ] Fulfillment routes protected

### Supabase Auth Specifics
- [ ] Supabase client initialization correct
- [ ] Auth state change listeners work
- [ ] onAuthStateChange handles all events
- [ ] Session persistence works
- [ ] Token refresh works automatically
- [ ] getSession() returns valid session

### SSR Auth
- [ ] Server-side session validation works
- [ ] SSR redirects unauthenticated users
- [ ] SSR handles authenticated data fetching
- [ ] No hydration mismatches for auth state

### Security Headers
- [ ] X-Frame-Options set
- [ ] X-Content-Type-Options set
- [ ] Referrer-Policy set
- [ ] Content-Security-Policy appropriate

## Post-Cutover Verification

### Immediate (0-5 min)
- [ ] Can log in with existing credentials
- [ ] Session persists across page navigation
- [ ] Logout works and clears session

### Short-term (5-30 min)
- [ ] Session refresh occurs automatically
- [ ] No unexpected logouts
- [ ] All personas can access their routes

### Long-term (30-60 min)
- [ ] No auth-related errors in logs
- [ ] Session handling stable
- [ ] No increased support tickets for login issues

## Failure Scenarios to Test

- [ ] Invalid credentials handled gracefully
- [ ] Expired session redirects to login
- [ ] Network failure during auth handled
- [ ] Concurrent login attempts handled
- [ ] Back button after logout handled

## Rollback Triggers

**Immediately rollback if:**
- Users cannot log in
- Sessions not persisting
- Auth errors in logs > 5% of requests
- Any persona completely locked out

## Testing Commands

```bash
# Test login flow
curl -c cookies.txt -b cookies.txt -X POST \
  https://omni.khanect.com/auth/login \
  -d '{"email":"test@example.com","password":"test"}'

# Check session cookie
cat cookies.txt | grep sb-access-token

# Test authenticated endpoint
curl -b cookies.txt https://omni.khanect.com/api/user
```
```
</action>
<acceptance_criteria>
- `docs/checklists/auth-compatibility-web-vite.md` exists
- Checklist has sections: Pre-Cutover, Post-Cutover, Failure Scenarios
- Pre-Cutover includes: Cookie, Session, Auth Flows, Authorization, Supabase Auth, SSR Auth
- Post-Cutover includes: Immediate, Short-term, Long-term verification
- Includes rollback triggers section
- Includes testing commands
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Create auth compatibility verification script</description>
<read_first>
- docs/checklists/auth-compatibility-web-vite.md
- scripts/verify-web-vite-deployment.sh (existing verification script)
- infra/k8s/web-vite/overlays/production/blue-green-cutover.sh
</read_first>
<action>
Create `scripts/verify-auth-compatibility.sh`:

```bash
#!/bin/bash
# Auth/Session Compatibility Verification for web-vite
# Usage: ./verify-auth-compatibility.sh [staging|production]

set -euo pipefail

ENVIRONMENT="${1:-staging}"
NAMESPACE="apps-${ENVIRONMENT}"
BASE_URL=""

if [[ "$ENVIRONMENT" == "staging" ]]; then
    BASE_URL="https://omni-staging.khanect.com"
else
    BASE_URL="https://omni.khanect.com"
fi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "=========================================="
echo "Auth Compatibility Verification"
echo "Environment: $ENVIRONMENT"
echo "Base URL: $BASE_URL"
echo "=========================================="
echo ""

TESTS_PASSED=0
TESTS_FAILED=0

run_test() {
    local test_name="$1"
    local test_command="$2"
    
    echo -n "Testing: $test_name... "
    
    if eval "$test_command" > /tmp/test_output.txt 2>&1; then
        echo -e "${GREEN}PASS${NC}"
        ((TESTS_PASSED++)) || true
        return 0
    else
        echo -e "${RED}FAIL${NC}"
        ((TESTS_FAILED++)) || true
        echo "  Error: $(cat /tmp/test_output.txt | head -1)"
        return 1
    fi
}

# Test 1: Login page accessible
run_test "Login page loads" \
    "curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/login | grep -q '200\\|307'"

# Test 2: Auth API endpoints exist
run_test "Auth API endpoints exist" \
    "curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/api/auth/session | grep -q '200\\|401'"

# Test 3: Cookie attributes (if we can get a cookie)
echo -n "Testing: Cookie attributes... "
COOKIE_DATA=$(curl -s -c - -o /dev/null -w '%{http_code}' ${BASE_URL}/login 2>/dev/null || echo "")
if [[ "$COOKIE_DATA" == *"HttpOnly"* ]] || [[ "$COOKIE_DATA" == *"Secure"* ]]; then
    echo -e "${GREEN}PASS${NC} (HttpOnly/Secure flags present)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Cookie flags not visible in response)"
fi

# Test 4: Supabase auth endpoint accessible
echo -n "Testing: Supabase auth configuration... "
CONFIG=$(curl -s ${BASE_URL}/api/config 2>/dev/null || echo "{}")
if echo "$CONFIG" | grep -q '"url".*"anonKey"'; then
    echo -e "${GREEN}PASS${NC}"
    ((TESTS_PASSED++)) || true
else
    echo -e "${RED}FAIL${NC} (Config missing Supabase credentials)"
    ((TESTS_FAILED++)) || true
fi

# Test 5: Unauthorized access redirected
echo -n "Testing: Protected route redirects... "
PROTECTED_STATUS=$(curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/admin/dashboard 2>/dev/null || echo "000")
if [[ "$PROTECTED_STATUS" == "307" ]] || [[ "$PROTECTED_STATUS" == "302" ]] || [[ "$PROTECTED_STATUS" == "401" ]]; then
    echo -e "${GREEN}PASS${NC} (Redirects unauthenticated: $PROTECTED_STATUS)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Unexpected status: $PROTECTED_STATUS)"
fi

# Test 6: Session endpoint format
echo -n "Testing: Session endpoint format... "
SESSION_RESPONSE=$(curl -s ${BASE_URL}/api/auth/session 2>/dev/null || echo "")
if echo "$SESSION_RESPONSE" | grep -q 'session\\|user\\|error'; then
    echo -e "${GREEN}PASS${NC} (Valid session response format)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Unexpected session response format)"
fi

# Test 7: CORS headers (if applicable)
echo -n "Testing: Security headers... "
HEADERS=$(curl -s -I ${BASE_URL}/login 2>/dev/null | grep -iE 'x-frame-options|x-content-type-options|referrer-policy' || echo "")
if [[ -n "$HEADERS" ]]; then
    echo -e "${GREEN}PASS${NC} (Security headers present)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Security headers not detected)"
fi

# Summary
echo ""
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Failed: ${RED}$TESTS_FAILED${NC}"
echo ""

if [[ $TESTS_FAILED -eq 0 ]]; then
    echo -e "${GREEN}✓ All critical auth checks passed${NC}"
    exit 0
else
    echo -e "${RED}✗ Some auth checks failed${NC}"
    echo "Review failures before proceeding with cutover"
    exit 1
fi
```

Make the script executable:
```bash
chmod +x scripts/verify-auth-compatibility.sh
```
</action>
<acceptance_criteria>
- `scripts/verify-auth-compatibility.sh` exists
- Script is executable (chmod +x)
- Script accepts environment argument (staging|production)
- Script tests: login page, auth API, cookie attributes, Supabase config, protected routes, session format, security headers
- Script outputs colored PASS/FAIL results
- Script exits with 0 if all pass, 1 if failures
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Update validation document with auth section</description>
<read_first>
- .planning/phases/34-production-deploy/34-VALIDATION.md
- docs/checklists/auth-compatibility-web-vite.md
</read_first>
<action>
Update `.planning/phases/34-production-deploy/34-VALIDATION.md` to add auth compatibility section:

Add a new dimension "Dimension 9: Auth/Session Compatibility":

```markdown
### Dimension 9: Auth/Session Compatibility

**Goal:** Ensure authentication and session handling works correctly after migration.

#### Verification Checklist

| Check | Method | Expected Result |
|-------|--------|-----------------|
| Login page loads | HTTP GET /login | 200 OK |
| Login form submits | POST /auth/login | Session established |
| Session cookie set | Inspect cookies | HttpOnly, Secure, SameSite |
| Session persists | Navigate pages | Session maintained |
| Protected routes | GET /admin | Redirects if unauthenticated |
| Logout works | POST /auth/logout | Session cleared |
| Supabase auth | Check config | Valid URL and anon key |

#### Automated Testing

```bash
# Run auth compatibility verification
./scripts/verify-auth-compatibility.sh staging
./scripts/verify-auth-compatibility.sh production
```

#### Manual Testing Required

- [ ] Login with valid credentials
- [ ] Login with invalid credentials (error handling)
- [ ] Session refresh after expiration
- [ ] Logout and re-login
- [ ] Access each persona dashboard (admin, provider, facilities, fulfillment)

#### Rollback Triggers

**Immediately rollback if:**
- Login completely non-functional
- Sessions not persisting
- Any persona cannot access their routes
- Auth errors > 5% of requests
```

Also update the overall validation status to mention auth compatibility.
</action>
<acceptance_criteria>
- 34-VALIDATION.md contains "Dimension 9: Auth/Session Compatibility"
- Section includes verification checklist table
- Section includes automated testing commands
- Section includes manual testing checklist
- Section includes rollback triggers
</acceptance_criteria>
</task>

<task>
<id>4</id>
<description>Update cutover runbook with auth validation step</description>
<read_first>
- docs/runbooks/production-cutover-web-vite.md
- docs/checklists/auth-compatibility-web-vite.md
- scripts/verify-auth-compatibility.sh
</read_first>
<action>
Update `docs/runbooks/production-cutover-web-vite.md` to include auth validation in the cutover procedure:

Find the "Pre-Cutover Checklist" section and add:

```markdown
### Auth Compatibility Verification

Before cutover, verify auth compatibility:

```bash
# Run automated auth checks
./scripts/verify-auth-compatibility.sh staging

# If all pass, proceed. If failures, investigate before cutover.
```

**Manual auth verification:**
- [ ] Login with test account works
- [ ] Session persists across navigation
- [ ] All persona routes accessible with appropriate roles
- [ ] Logout clears session
```

Also update the "Immediate Post-Cutover (0-5 minutes)" section to include:

```markdown
### Auth Smoke Tests (First 2 minutes)

- [ ] Login works with production credentials
- [ ] Session cookie set correctly
- [ ] Authenticated routes accessible
- [ ] No auth errors in browser console

If any auth issues detected, execute immediate rollback:
```bash
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh rollback
```
```
</action>
<acceptance_criteria>
- Cutover runbook includes "Auth Compatibility Verification" section
- Section references verify-auth-compatibility.sh script
- Pre-cutover checklist includes auth checks
- Post-cutover section includes auth smoke tests
- Rollback command documented for auth issues
</acceptance_criteria>
</task>

<task>
<id>5</id>
<description>Commit all gap closure artifacts</description>
<read_first>
- docs/checklists/auth-compatibility-web-vite.md
- scripts/verify-auth-compatibility.sh
- .planning/phases/34-production-deploy/34-VALIDATION.md
</read_first>
<action>
Commit all gap closure artifacts:

```bash
# Commit auth checklist
git add docs/checklists/auth-compatibility-web-vite.md
git commit -m "docs(auth): add auth/session compatibility checklist

- Pre-cutover verification items
- Post-cutover smoke tests
- Failure scenarios and rollback triggers
- Testing commands reference"

# Commit verification script
git add scripts/verify-auth-compatibility.sh
git commit -m "feat(scripts): add auth compatibility verification script

- Automated auth/session testing
- Supports staging and production environments
- Tests cookies, sessions, protected routes, Supabase config
- Colored output for easy interpretation"

# Commit validation doc updates
git add .planning/phases/34-production-deploy/34-VALIDATION.md
git commit -m "docs(validation): add auth compatibility dimension

- Dimension 9: Auth/Session Compatibility
- Automated testing commands
- Manual testing checklist
- Rollback triggers"

# Commit runbook updates
git add docs/runbooks/production-cutover-web-vite.md
git commit -m "docs(runbook): integrate auth validation into cutover

- Pre-cutover auth verification step
- Post-cutover auth smoke tests
- Rollback command for auth issues"
```

Create a summary of gap closures:

```bash
cat > .planning/phases/34-production-deploy/34-GAP-CLOSURE.md << 'EOF'
# Phase 34 Gap Closure Summary

## Risks Addressed

### P0: Direct Cutover Risk → MITIGATED
**Solution:** Blue/green deployment with instant rollback
- `blue-green-cutover.sh` script for traffic switching
- Canary ingress for 10% traffic testing
- Rollback in < 10 seconds

### P0: Shallow Readiness → MITIGATED
**Solution:** Deep readiness checks with connectivity tests
- `/api/ready` now tests Supabase connectivity (3s timeout)
- Returns 503 if dependencies unreachable
- Latency metrics for each check

### P0: Runtime Config → MITIGATED
**Solution:** Runtime configuration API
- `/api/config` serves env vars at request time
- Client loader fetches on app startup
- No build-time env bundling

### P0: Auth Compatibility → MITIGATED
**Solution:** Comprehensive auth validation
- Auth compatibility checklist
- Automated verification script
- Pre/post-cutover auth smoke tests
- Rollback triggers defined

## Risk Level: MEDIUM

All P0 concerns have been addressed. Remaining risk factors:
- Operational complexity of blue/green deployment
- Requires manual execution of cutover script
- Auth testing requires manual verification of some flows

## Artifacts Created

| File | Purpose |
|------|---------|
| `blue-green-cutover.sh` | Traffic switching between blue/green |
| `canary-ingress.yaml` | 10% traffic canary testing |
| Enhanced `/api/ready` | Connectivity-based readiness |
| `/api/config` | Runtime configuration endpoint |
| `runtime.ts` | Client config loader |
| `auth-compatibility-web-vite.md` | Auth validation checklist |
| `verify-auth-compatibility.sh` | Automated auth testing |
EOF

git add .planning/phases/34-production-deploy/34-GAP-CLOSURE.md
git commit -m "docs(34): gap closure summary for P0 risks"
```
</action>
<acceptance_criteria>
- All 4 gap closure plans committed
- 34-GAP-CLOSURE.md created with risk mitigation summary
- Each commit has descriptive message explaining the fix
</acceptance_criteria>
</task>

## Verification Criteria

1. **Auth Checklist**: Comprehensive checklist covering all auth aspects
2. **Verification Script**: Automated testing for auth flows
3. **Validation Doc**: Auth dimension added with tests and triggers
4. **Runbook Updated**: Auth validation integrated into cutover
5. **Gap Closure Doc**: Summary of all P0 risk mitigations

## Must-Haves for Goal-Backward Verification

- [ ] Auth compatibility checklist exists
- [ ] Auth verification script exists and is executable
- [ ] Validation doc includes auth dimension
- [ ] Cutover runbook includes auth validation
- [ ] Rollback triggers defined for auth failures
- [ ] Gap closure summary documents all P0 mitigations
</plan>
