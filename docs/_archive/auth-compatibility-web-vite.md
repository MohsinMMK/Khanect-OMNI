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
