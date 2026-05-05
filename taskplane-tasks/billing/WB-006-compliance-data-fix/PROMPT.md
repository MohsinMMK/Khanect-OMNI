# Task: Fix compliance data layer

## Problem
1. `compliance.ts` queries `compliance_items` table which does NOT exist in any migration → runtime crash
2. `compliance-extended.ts` write endpoints (createConsent, updateConsent, generateReport, createAnonymizationJob) return fake success without persisting data
3. `AuditLogViewer` component (tested, real hook) is ORPHANED — the audit-logs route uses its own inline MOCK_ENTRIES instead

## Fixes Required
1. In `apps/web-vite/app/lib/server/compliance-data.ts` and `compliance.ts`: Change the query from `compliance_items` to `compliance_alerts` table (which exists per migration `020_compliance_alerts.sql`). OR add a Supabase migration to create `compliance_items` if it's genuinely needed. Prefer changing the query to use existing `compliance_alerts` table if the schema fits.
2. In `compliance-extended.ts`: Add `// TODO(v0.8): Replace with real backend call` to all mock handlers AND change write endpoints to throw `new Error("Not yet implemented — backend service pending")` instead of returning fake success. Never return `{success: true}` or `{id: crypto.randomUUID()}` for a no-op.
3. In `routes/_authenticated._admin.compliance.audit-logs.lazy.tsx`: Replace the inline `AuditLogsPage` component with the real `AuditLogViewer` component from `app/components/compliance/AuditLogViewer.tsx`. Remove MOCK_ENTRIES.
4. In `AnonymizationManager.tsx` and `ConsentManager.tsx`: Add banner: `<Badge variant="outline">Backend pending — display only</Badge>` since these are pure mock UIs.

## Verification
- `cd apps/web-vite && pnpm exec vp lint`
- `cd apps/web-vite && pnpm exec tsc --noEmit -p tsconfig.json --skipLibCheck`
- `cd apps/web-vite && pnpm exec vp build`
