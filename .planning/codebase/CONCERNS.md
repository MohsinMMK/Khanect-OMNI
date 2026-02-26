# Khanect Omni Health - Known Concerns & Technical Debt
Last Updated: 2026-02-26


## Version Mismatches

### Summary Table

| Dependency | Web | Mobile | Shared | Status |
|------------|-----|--------|--------|--------|
| Zod | ^4.3.6 | - | ^4.3.6 | ✅ **RESOLVED** |
| React | 19.2.3 | 18.3.1 | N/A | ⏸️ Deferred (Expo) |
| Tailwind | ^4.0.14 | 3.4.0 | N/A | ⏸️ Deferred (NativeWind) |

### Zod Version Divergence ✅ RESOLVED
- **Web**: Zod 4.3.6
- **Shared Package**: ~~Zod 3.22.4~~ → **Zod 4.3.6**

**Status**: ✅ **RESOLVED** (Feb 23, 2026) - Shared package upgraded to Zod ^4.3.6

**Resolution**: Updated `packages/shared/package.json` to use Zod ^4.3.6, matching the web app version.

**Rationale**: Zod v4 is largely backward compatible with v3 schemas, making this the safest upgrade path.

### React Version Divergence ⏸️ DEFERRED
- **Web**: React 19.2.3
- **Mobile**: React 18.3.1

**Why Deferred:**
- Expo SDK 54 pins React Native 0.81 which requires React 18.3.1
- Next.js 16 requires React 19 for optimal performance and features
- Forcing alignment would break mobile builds

**Resolution Path:**
- Monitor Expo SDK 55+ release for React 19 support
- Evaluate React Native 0.82+ compatibility when available
- Both mobile apps use `workspace:*` for shared - no runtime conflicts

**Impact**: Potential compatibility issues with shared components/hooks. Type definitions may conflict.

### Tailwind Version Divergence ⏸️ DEFERRED
- **Web**: Tailwind CSS v4.0.14 (with `@import "tailwindcss"` syntax)
- **Mobile**: Tailwind CSS v3.4.0

**Why Deferred:**
- NativeWind 4 (used by mobile apps) has Tailwind v4 support but requires migration
- Tailwind v4.0.14 is a major architectural change (PostCSS-based → standalone)
- Mobile styling is stable; forced migration risks UI regressions

**Resolution Path:**
- Wait for NativeWind 4 Tailwind v4 migration guides to mature
- Test migration on mobile-staff app first (smaller surface area)
- Consider token parity through shared CSS variables instead

**Impact**: Different configuration formats, plugin compatibility issues.

## Infrastructure

### Testing
- **Status**: ✅ **RESOLVED** - Vitest testing infrastructure added
- **Configuration**:
  - Root: `vitest.config.ts` with workspace support
  - `apps/web`: Vitest + React Testing Library + jsdom
  - `packages/shared`: Vitest for validator tests
- **Scripts**: `test`, `test:run`, `test:coverage` in root
- **Example Tests**:
  - `packages/shared/src/validators/example.test.ts` - Validator tests
  - `apps/web/src/lib/utils.test.ts` - Utility function tests

### Middleware ✅ RESOLVED
- **Status**: ✅ **RESOLVED** - Next.js middleware implemented

**Implementation**:
- `apps/web/src/middleware.ts` - Full auth/tenant middleware

**Features**:
- Session validation using `@supabase/ssr` createServerClient
- Tenant context injection (adds x-tenant-id, x-user-id, x-user-role headers)
- Role-based route protection (admin, provider, fulfillment, facilities)
- Protected routes: /dashboard/*, /patients/*, /settings/*, /provider/*, /fulfillment/*, /facilities/*
- Public routes: /login, /signup, /auth/*
- Automatic redirects based on user role
- Super admin bypass for role restrictions

### Error Boundaries
- **Status**: ✅ **RESOLVED** - Error boundary components added
- **Configuration**:
  - `apps/web/src/app/error.tsx` - Root error boundary for the app
  - `apps/web/src/app/(dashboard)/error.tsx` - Dashboard layout error boundary
  - `apps/web/src/app/global-error.tsx` - Global error handler for entire app
  - `apps/web/src/components/error-fallback.tsx` - Reusable error components
- **Features**:
  - User-friendly error messages with 'Try Again' functionality
  - Safe error logging (no sensitive info exposure)
  - Error ID display for support reference
  - Design-matched styling (dark monochromatic theme)
  - Multiple variants: full, compact, and placeholder

## Code Organization Issues

### Missing Files (Referenced but not found)
- `apps/web/src/components/shared/layout/index.tsx` - Referenced in imports but doesn't exist
- `apps/web/src/hooks/` - Directory exists but empty
- ~~`apps/web/src/middleware.ts` - Not implemented~~ ✅ **RESOLVED**

### Feature Organization Inconsistencies
Some features have inconsistent internal structure:
- `patients/components/` has subdirectories (`clinical/`, `sidebar/`, `visit/`)
- Other features don't follow this nested pattern

**Recommendation**: Standardize feature folder structure.

## Security Concerns

### Environment Variable Validation
Current pattern throws at runtime:
```typescript
if (!supabaseUrl) {
  throw new Error('Missing required environment variable...')
}
```

**Concern**: App crashes on startup rather than graceful degradation.

**Recommendation**: Add validation at build time with `.env.example` and pre-build checks.

### API Route Error Handling
Some routes may leak internal error details:
```typescript
return NextResponse.json(
  { error: { code: 'QUERY_ERROR', message: error.message } },
  { status: 500 }
)
```

**Concern**: Database error messages may expose schema details.

**Recommendation**: Map internal errors to safe user-facing messages.

### Mobile API Authentication
Current mobile API client in `mobile-staff` doesn't show auth token handling:
```typescript
// apps/mobile-staff/src/lib/api.ts
const response = await fetch(`${API_BASE}${path}`, {
  headers: { 'Content-Type': 'application/json' }
})
```

**Concern**: No visible auth header injection.

**Recommendation**: Ensure auth tokens are properly passed from Supabase client.

## Performance Concerns

### Supabase Query Patterns
No evidence of:
- Query result caching
- Optimistic updates
- Request deduplication

**Recommendation**: Consider React Query/TanStack Query for web app.

### CSS Bundle Size
`globals.css` is 782 lines with multiple theme definitions.

**Concern**: Unused theme CSS may be bundled unnecessarily.

**Recommendation**: Implement theme CSS code-splitting.

### Image Optimization
```typescript
// next.config.ts
images: {
  remotePatterns: [
    { protocol: 'https', hostname: 'images.unsplash.com' }
  ]
}
```

**Concern**: External images may not have proper optimization.

## Database Concerns

### Migration Dependencies
Migrations reference each other (e.g., 010 references functions from 009).

**Concern**: Migration order is critical and not self-contained.

**Recommendation**: Make migrations idempotent and independent where possible.

### Index Proliferation
Tables have many indexes (consent_artifacts has 9 indexes).

**Concern**: Write performance may degrade with heavy indexing.

**Recommendation**: Monitor and benchmark write performance.

### Missing Migrations
Only found migrations 007-010. Earlier migrations (001-006) referenced in AGENTS.md not found.

**Concern**: Schema history incomplete.

## Mobile-Specific Concerns

### Patient Mobile Dependencies
Uses TanStack Query but Staff Mobile doesn't.

**Concern**: Inconsistent data fetching patterns across mobile apps.

### Secure Storage Error Handling
```typescript
getItem: async (key: string) => {
  try { return await SecureStore.getItemAsync(key); } 
  catch { return null; }
}
```

**Concern**: Silent failures may cause auth issues.

**Recommendation**: Add proper error logging and recovery.

## ABDM/Compliance Gaps

### Consent Verification
Consent verification is database-function based but may need:
- Caching layer for high-frequency checks
- Rate limiting on consent endpoints
- Additional purpose-binding validation

### Audit Log Retention
```sql
-- Function allows deletion of audit logs
cleanup_old_audit_logs(p_older_than_days INTEGER DEFAULT 365)
```

**Concern**: Compliance may require immutable audit trails.

**Recommendation**: Implement archiving instead of deletion.

## Documentation Gaps

### API Documentation
- No OpenAPI/Swagger specs found
- No API documentation generation

### Component Documentation
- No Storybook or component documentation
- No design system documentation

## Build & Deployment

### Missing Scripts
- ~~No `test` script in root package.json~~ ✅ RESOLVED
- No `db:migrate` or `db:generate` scripts
- No `lint:fix` script

### Environment Management
- No `.env.example` file found
- No environment validation schema

## Recommendations Priority

### High Priority
1. ~~Add testing infrastructure~~ ✅ RESOLVED
2. ~~Implement error boundaries~~ ✅ RESOLVED
3. ~~Add middleware for auth/tenant~~ ✅ RESOLVED
4. Fix version mismatches - **Partially Resolved**:
   - ✅ **Zod**: Upgraded shared package to ^4.3.6
   - ⏸️ **React**: Deferred (Expo SDK 52 requires React 18, will upgrade when Expo supports React 19)
   - ⏸️ **Tailwind**: Deferred (NativeWind 4 requires Tailwind v3, upgrade pending NativeWind v4 support)

### Medium Priority
1. Standardize feature organization
2. Add API documentation
3. Implement proper error logging
4. Add caching layer for consent checks

### Low Priority
1. CSS theme code-splitting
2. Component documentation
3. Database migration cleanup

