# HIPAA Compliance Checklist
Last Updated: 2026-02-26


> **GSD Phase Gate**: Must be completed before Execute phase

## PHI Handling

- [ ] **Data Classification**: Identified all PHI fields in this feature
- [ ] **Minimum Necessary**: Only collecting required PHI
- [ ] **Data Masking**: PHI masked in logs and error messages
- [ ] **Encryption at Rest**: All PHI encrypted in database
- [ ] **Encryption in Transit**: TLS 1.3 for all data transmission

## Access Controls

- [ ] **Authentication**: User identity verified before PHI access
- [ ] **Authorization**: Role-based access controls implemented
- [ ] **Tenant Isolation**: RLS policies prevent cross-tenant access
- [ ] **Session Management**: Secure session handling with timeout

## Audit & Logging

- [ ] **Access Logging**: Every PHI read logged with user/timestamp
- [ ] **Modification Logging**: Every PHI change logged with before/after
- [ ] **Audit Immutability**: Logs cannot be modified or deleted
- [ ] **Audit Query**: Can generate audit reports for compliance

## Data Integrity

- [ ] **Input Validation**: All user inputs validated
- [ ] **Schema Validation**: Zod schemas enforce data structure
- [ ] **Transaction Safety**: Database transactions prevent corruption

## Consent & Rights

- [ ] **Consent Capture**: Patient consent recorded before data use
- [ ] **Right to Access**: Patient can view their data
- [ ] **Right to Correction**: Patient can request corrections
- [ ] **Right to Deletion**: Patient data can be soft-deleted

## Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Security Lead | | | |
| Compliance Officer | | | |
| Product Owner | | | |

---

**Status**: Γ¼£ BLOCKED | Γ¼£ APPROVED for Execute phase

