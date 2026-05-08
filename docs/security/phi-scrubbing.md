# PHI Scrubbing for Crash Reporting

## Requirement
Under HIPAA and DPDP Act 2023, no Protected Health Information (PHI)
or Personally Identifiable Information (PII) may be transmitted to
third-party crash reporting services.

## Implementation
Sentry `beforeSend` hook strips:
- Local variables from stack traces
- User identifiers (email, phone, id, username)
- Request bodies (replaced with `[REDACTED]`)
- Extra context (cleared entirely)
- Breadcrumb data for xhr/fetch categories

## Verification
Before enabling Sentry in production:
1. Trigger a test crash with patient data in scope
2. Inspect payload in Sentry dashboard
3. Confirm no patient names, IDs, or clinical data present
4. Run `pnpm run test:sentry-scrubbing` (to be added in v0.9)

## Whitelist
Safe to include:
- Error type and message (without patient data in message)
- Stack trace file names and line numbers
- App version, OS version, device model
- Timestamp
