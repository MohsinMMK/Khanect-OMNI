# EVID-P01 PHI/PII Policy Draft

> Date: 2026-02-27
>
> Owner: Owner (Acting Security Lead)
>
> Status: Draft

## Policy Baseline
- Logs must be allowlist-only.
- No raw PHI/PII in logs, tickets, or evidence attachments.
- Sensitive values must be redacted or hashed.
- Access to operational/audit logs is RBAC + audited.

## Enforcement
- CI check for banned log fields.
- Runtime DLP alerts for PHI/PII patterns.
- Incident workflow on accidental exposure.

