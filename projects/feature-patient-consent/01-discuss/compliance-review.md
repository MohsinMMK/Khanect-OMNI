# Compliance Review: Patient Consent
Last Updated: 2026-02-26


> GSD Phase: 01-Discuss

## PHI Handling

| Field | Classification | Storage | Encryption |
|-------|---------------|---------|------------|
| Patient ID | PHI | Database | AES-256 |
| Consent Text | PHI | Database | AES-256 |
| Signature Image | PHI | Storage | AES-256 |
| IP Address | PII | Audit Log | Hashed |
| Timestamp | Metadata | Audit Log | N/A |

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Unauthorized access | Low | High | RLS + Auth |
| Data breach | Low | Critical | Encryption |
| Missing audit trail | Low | High | Auto-logging |

## Required Skills (Carl Analysis)

| Component | Carl Skill | Worktree |
|-----------|-----------|----------|
| FHIR Consent API | superpowers | backend |
| Audit Logging | superpowers | backend |
| Consent Form UI | frontend-design | mobile-app |
| Signature Pad | superdesign | shared-ui |

## Sign-off

- [ ] Security Review: APPROVED
- [ ] Compliance Review: APPROVED
- [ ] Product Owner: APPROVED

**Status**: ✅ Ready for Plan phase

