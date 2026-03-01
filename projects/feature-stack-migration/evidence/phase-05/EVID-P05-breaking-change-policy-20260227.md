# Breaking Change Policy for API Contracts

> **Evidence ID:** EVID-P05-breaking-change-policy-20260227  
> **Phase:** 05 - Contract-First API Program Setup  
> **Subagent:** 5 (QA/Security Validator)  
> **Date:** 2026-02-27  
> **Version:** 1.0.0  
> **Status:** ✅ APPROVED

---

## 1. Purpose

This document defines the semantic versioning policy for Khanect Omni Health API contracts, establishes what constitutes a breaking vs. non-breaking change, and specifies the deprecation timeline and sunset policy for healthcare API consumers.

**Scope:** All OpenAPI v3.1 contracts across backend services, AI services, and integration APIs.

---

## 2. Semantic Versioning Policy

### 2.1 Version Format

API contracts follow [Semantic Versioning 2.0.0](https://semver.org/) with healthcare-specific adaptations:

```
MAJOR.MINOR.PATCH

Example: 1.3.2
```

### 2.2 Version Path Strategy

Major versions are exposed in URL paths to allow parallel operation:

| Version | Path | Status | Sunset Date |
|---------|------|--------|-------------|
| v1 | `/api/v1/*` | Current | TBD |
| v2 | `/api/v2/*` | Beta | - |
| v0 | `/api/v0/*` | Deprecated | 2026-05-27 |

### 2.3 Version Negotiation

Clients may request specific versions via:
- **URL Path** (preferred): `/api/v1/patients`
- **Accept Header** (alternative): `Accept: application/vnd.khanect.v1+json`
- **Query Parameter** (deprecated): `?api-version=1`

---

## 3. Breaking vs Non-Breaking Changes

### 3.1 Breaking Changes (MAJOR Version Bump)

Breaking changes require a new major version and full deprecation cycle.

#### 3.1.1 Schema Changes

| Change Type | Example | Impact |
|-------------|---------|--------|
| Remove required field | Removing `patient.mrn` | Client deserialization fails |
| Change field type | `age: integer` → `age: string` | Type mismatch in clients |
| Rename field | `dob` → `birthDate` | Existing mappings break |
| Change enum values | Remove `status: "pending"` | Validation failures |
| Change field format | `date` → `date-time` | Parsing errors |
| Add required field | New required `consentId` | Existing requests fail |
| Remove enum value | Remove `gender: "unknown"` | Validation failures |
| Change default value | Default `limit: 20` → `limit: 10` | Unexpected results |
| Change array to single | `tags: []` → `tag: string` | Serialization fails |

#### 3.1.2 Endpoint Changes

| Change Type | Example | Impact |
|-------------|---------|--------|
| Remove endpoint | DELETE `/appointments/{id}` | 404 errors for existing clients |
| Change HTTP method | POST → PUT | Method not allowed |
| Change path structure | `/patients/{id}` → `/users/{id}/patient` | URL construction breaks |
| Remove query parameter | Remove `?include=history` | Missing data in responses |
| Make parameter required | Optional `tenantId` → Required | Missing parameter errors |
| Change authentication | Add OAuth where none existed | Authentication failures |
| Remove response status | Remove 204 option | Handling logic breaks |

#### 3.1.3 Security Changes

| Change Type | Example | Impact |
|-------------|---------|--------|
| Add required scope | New `patients:delete` required | Authorization failures |
| Change token format | JWT structure change | Token parsing fails |
| Remove grant type | Remove `password` grant | Authentication failures |
| Add mandatory header | New `X-Consent-Context` required | Request failures |

### 3.2 Non-Breaking Changes (MINOR/PATCH Version Bump)

These changes are backward compatible and don't require client updates.

#### 3.2.1 Safe Additions (MINOR)

| Change Type | Example | Compatibility |
|-------------|---------|---------------|
| Add optional field | New `middleName` field | Ignored by old clients |
| Add new endpoint | POST `/patients/{id}/notes` | No impact on existing code |
| Add enum value | Add `status: "rescheduled"` | Old values still valid |
| Add query parameter | New optional `?sort=name` | Ignored if not provided |
| Add response header | New `X-Request-ID` | Additional info, no impact |
| Add response status | New 202 Accepted option | Existing 200 still works |
| Add webhook event | New `patient.updated` event | No impact on existing handlers |

#### 3.2.2 Bug Fixes (PATCH)

| Change Type | Example | Compatibility |
|-------------|---------|---------------|
| Fix validation | Correct `maxLength` value | Stricter validation may catch invalid data |
| Fix documentation | Update description | No runtime impact |
| Fix example | Correct sample JSON | No runtime impact |
| Relax constraints | Make field optional | More permissive, not breaking |
| Correct error codes | 500 → 400 for validation | Better error handling |

### 3.3 Gray Area Changes (Case-by-Case Review)

| Change Type | Default Classification | Review Criteria |
|-------------|----------------------|-----------------|
| Change pagination | Breaking | Review client impact |
| Add rate limiting | Non-breaking | If graceful degradation |
| Change error format | Breaking | If clients parse errors |
| Add webhook signature | Non-breaking | If verification optional |
| Change ID format | Breaking | If clients validate format |
| Add FHIR compliance | Non-breaking | If backward compatible |

---

## 4. Deprecation Timeline

### 4.1 Standard Deprecation Cycle

```
Day 0:    Change announced, new version available
Day 30:   Deprecation notice added to responses
Day 60:   Email notification to registered consumers
Day 75:   Warning logs in client SDKs
Day 90:   Sunset date - old version retired
```

### 4.2 Deprecation Annotations

#### OpenAPI Extension

```yaml
paths:
  /v1/patients:
    get:
      deprecated: true
      x-deprecation:
        announced: "2026-02-27"
        sunset: "2026-05-27"
        migrationGuide: "https://docs.khanect.io/migrations/v1-to-v2"
        alternative: "/v2/patients"
        contact: "api-support@khanect.io"
```

#### Response Headers

```http
HTTP/1.1 200 OK
Deprecation: true
Sunset: Wed, 27 May 2026 00:00:00 GMT
Link: </v2/patients>; rel="successor-version"
Link: <https://docs.khanect.io/migrations/v1-to-v2>; rel="migration-guide"
```

### 4.3 Extended Deprecation (Healthcare)

For healthcare integrations requiring longer migration periods:

| Consumer Type | Standard Sunset | Extended Sunset |
|--------------|-----------------|-----------------|
| Internal services | 90 days | 90 days |
| Partner integrations | 90 days | 180 days |
| Hospital EMR systems | 90 days | 365 days |
| Government/ABDM | 90 days | 365 days |

Extended deprecation requires:
- Signed agreement with consumer
- Technical support allocation
- Migration assistance commitment

---

## 5. Sunset Policy

### 5.1 Sunset Process

1. **T-90 days**: Announce deprecation with sunset date
2. **T-60 days**: Add deprecation headers to all responses
3. **T-30 days**: Direct notification to active consumers
4. **T-14 days**: Final warning to remaining consumers
5. **T-0 (Sunset)**: 
   - Return 410 Gone or redirect to documentation
   - Maintain error response for 30 days
   - Log all attempts for consumer outreach

### 5.2 Post-Sunset Support

After sunset, the following remain available:
- Migration documentation (indefinite)
- SDK compatibility layers (6 months)
- Support tickets for migration assistance (30 days)

### 5.3 Emergency Extension

In exceptional circumstances, sunset may be extended:

| Reason | Extension | Approval Required |
|--------|-----------|-------------------|
| Consumer hardship | 30 days | Engineering Manager |
| Regulatory requirement | As needed | Legal + CTO |
| Critical bug in new version | Until fixed | Engineering Manager |
| Force majeure | Case by case | CTO |

---

## 6. Migration Guide Requirements

### 6.1 Required Documentation

Every breaking change must include:

1. **What's Changing**: Clear description of the change
2. **Why**: Business or technical justification
3. **Impact Assessment**: Who is affected and how
4. **Migration Steps**: Code examples for common scenarios
5. **Timeline**: Key dates for the deprecation cycle
6. **Support**: How to get help with migration

### 6.2 Migration Guide Template

```markdown
# Migrating from v1 to v2: Patient API

## Overview
The Patient API v2 introduces FHIR R4 compliance and improved tenant isolation.

## Breaking Changes
- `patient.dob` renamed to `patient.birthDate` (FHIR alignment)
- `patient.mrn` moved to `patient.identifier` array
- Authentication now requires `X-Tenant-ID` header

## Migration Steps

### 1. Update Field References
```typescript
// Before (v1)
const dob = patient.dob;
const mrn = patient.mrn;

// After (v2)
const dob = patient.birthDate;
const mrn = patient.identifier.find(i => i.system === 'urn:khanect:mrn')?.value;
```

### 2. Add Tenant Header
```typescript
// Before (v1)
headers: {
  'Authorization': `Bearer ${token}`
}

// After (v2)
headers: {
  'Authorization': `Bearer ${token}`,
  'X-Tenant-ID': tenantId
}
```

## Timeline
- Announcement: February 27, 2026
- Deprecation: March 27, 2026
- Sunset: May 27, 2026

## Support
Contact api-support@khanect.io for migration assistance.
```

### 6.3 SDK Migration Support

For official SDKs, provide:
- Compatibility layer for deprecated fields
- Migration codemods (automated refactoring)
- Deprecation warnings with stack traces
- Dual-version support during transition

---

## 7. Breaking Change Approval Process

### 7.1 Change Classification

```
┌─────────────────────────────────────────────────────────┐
│  Developer proposes change                              │
└─────────────────────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────┐
│  Automated check: Breaking change detected?             │
│  (oasdiff CI check)                                     │
└─────────────────────────────────────────────────────────┘
                           │
              ┌────────────┴────────────┐
              ▼                         ▼
        ┌─────────┐                ┌─────────┐
        │   No    │                │   Yes   │
        └────┬────┘                └────┬────┘
             │                          │
             ▼                          ▼
    ┌─────────────────┐      ┌─────────────────────────┐
    │ Standard PR     │      │ Breaking Change Review  │
    │ Review          │      │ Required                │
    └─────────────────┘      └─────────────────────────┘
                                         │
                                         ▼
                            ┌────────────────────────────┐
                            │ Impact Assessment          │
                            │ - Consumer count           │
                            │ - Revenue impact           │
                            │ - Compliance implications  │
                            └────────────────────────────┘
                                         │
                                         ▼
                            ┌────────────────────────────┐
                            │ Architecture Review Board  │
                            │ (API Guild)                │
                            └────────────────────────────┘
                                         │
                          ┌──────────────┼──────────────┐
                          ▼              ▼              ▼
                     ┌────────┐    ┌────────┐    ┌────────┐
                     │Reject  │    │Approve │    │Defer   │
                     │        │    │+ Sunset│    │        │
                     └────────┘    └────────┘    └────────┘
```

### 7.2 Required Approvals

| Change Type | Approvals Required |
|-------------|-------------------|
| Breaking field removal | API Architect, Product Owner |
| Breaking endpoint removal | API Architect, Product Owner, Engineering Manager |
| Breaking auth change | API Architect, Security Lead, CTO |
| New major version | API Guild, CTO |
| Emergency breaking fix | Security Lead (with post-hoc review) |

### 7.3 Change Advisory Board

The API Change Advisory Board (CAB) meets weekly to review:
- Pending breaking changes
- Deprecation timeline adjustments
- Consumer migration status
- Policy violations

Members:
- API Architect (Chair)
- Product Owner
- Engineering Manager
- Security Lead
- Customer Success Representative

---

## 8. Contract Evolution Guidelines

### 8.1 Adding New Fields

```yaml
# ✅ CORRECT: Add optional field
Patient:
  type: object
  properties:
    name:
      type: string
    email:          # New optional field
      type: string
      format: email
    # Existing fields...
  required:
    - name
    # email NOT required - safe addition
```

### 8.2 Deprecating Fields

```yaml
# ✅ CORRECT: Deprecate with timeline
Patient:
  type: object
  properties:
    dob:            # Deprecated field
      type: string
      format: date
      deprecated: true
      x-deprecation:
        reason: "Renamed to birthDate for FHIR compliance"
        sunset: "2026-05-27"
        alternative: "birthDate"
    birthDate:      # New field
      type: string
      format: date
```

### 8.3 Changing Field Types

```yaml
# ❌ INCORRECT: Direct type change
# age: integer  →  age: number

# ✅ CORRECT: Add new field, deprecate old
Patient:
  type: object
  properties:
    age:            # Deprecated
      type: integer
      deprecated: true
      x-deprecation:
        reason: "Changed to support decimal ages"
        alternative: "ageYears"
    ageYears:       # New field
      type: number
      format: float
```

### 8.4 Removing Endpoints

```yaml
# ❌ INCORRECT: Direct removal

# ✅ CORRECT: Deprecation cycle
paths:
  /v1/legacy-endpoint:
    get:
      deprecated: true
      x-deprecation:
        sunset: "2026-05-27"
        alternative: "/v2/modern-endpoint"
      responses:
        200:
          description: Success
          headers:
            Deprecation:
              schema:
                type: string
              description: "true"
            Sunset:
              schema:
                type: string
              description: "Wed, 27 May 2026 00:00:00 GMT"
```

---

## 9. Version Compatibility Matrix

### 9.1 Client-Server Compatibility

| Client Version | Server v1 | Server v2 | Server v3 |
|---------------|-----------|-----------|-----------|
| v1.x | ✅ Full | ⚠️ Read-only | ❌ Incompatible |
| v2.x | ⚠️ Partial | ✅ Full | ⚠️ Read-only |
| v3.x | ❌ Incompatible | ⚠️ Partial | ✅ Full |

### 9.2 SDK Support Policy

| SDK Version | Support Level | End of Support |
|-------------|--------------|----------------|
| Current (n) | Full support, new features | Until next major |
| Previous (n-1) | Security fixes only | 6 months after n+1 |
| Legacy (n-2) | Critical security only | 12 months after n+1 |
| Older (< n-2) | Unsupported | - |

---

## 10. Communication Plan

### 10.1 Announcement Channels

| Channel | Purpose | Timing |
|---------|---------|--------|
| API Changelog | Detailed change log | Immediately |
| Developer Newsletter | Summary of upcoming changes | Monthly |
| Direct Email | Critical breaking changes | T-60, T-30, T-14 days |
| Status Page | Degradation warnings | Real-time |
| SDK Release Notes | Migration guides | With SDK releases |

### 10.2 Consumer Notification Registry

Maintain registry of API consumers for targeted notifications:

```yaml
consumer_registry:
  - name: "Apollo Hospitals"
    contact: "api-team@apollo.com"
    endpoints: ["/patients/*", "/appointments/*"]
    versions: ["v1"]
    notification_required: true
    extended_support: true
    
  - name: "Internal Web App"
    contact: "#web-team"
    endpoints: ["*"]
    versions: ["v2"]
    notification_required: false
```

---

## 11. Compliance Considerations

### 11.1 Healthcare-Specific Requirements

| Regulation | Requirement | Policy Alignment |
|------------|-------------|------------------|
| HIPAA | Audit trail maintenance | All changes logged |
| DPDP | Consent mechanism stability | Breaking changes preserve consent context |
| ABDM | FHIR compliance | Versions align with FHIR releases |
| FDA (SaMD) | Validation documentation | Breaking changes require re-validation |

### 11.2 Audit Requirements

All breaking changes must be auditable:
- Change approval records
- Consumer notification logs
- Migration completion status
- Sunset enforcement logs

---

## 12. Appendix

### 12.1 Change Classification Quick Reference

```
Breaking Changes (MAJOR):
  ❌ Remove required field
  ❌ Change field type
  ❌ Rename field
  ❌ Remove enum value
  ❌ Add required field
  ❌ Remove endpoint
  ❌ Change HTTP method
  ❌ Remove response status
  ❌ Add required auth scope

Non-Breaking Changes (MINOR/PATCH):
  ✅ Add optional field
  ✅ Add new endpoint
  ✅ Add enum value
  ✅ Add optional parameter
  ✅ Add response header
  ✅ Fix validation bug
  ✅ Update documentation
```

### 12.2 Tools and Automation

| Tool | Purpose | Integration |
|------|---------|-------------|
| oasdiff | Breaking change detection | CI pipeline |
| Spectral | Contract linting | CI pipeline |
| OpenAPI Generator | Client generation | CI pipeline |
| API Portal | Consumer communication | Documentation site |

### 12.3 References

- [EVID-P05-security-review-20260227.md](./EVID-P05-security-review-20260227.md)
- [EVID-P05-compliance-checklist-20260227.md](./EVID-P05-compliance-checklist-20260227.md)
- [EVID-P05-ci-contract-gates-20260227.yaml](./EVID-P05-ci-contract-gates-20260227.yaml)
- [Semantic Versioning 2.0.0](https://semver.org/)
- [OpenAPI Specification v3.1.0](https://spec.openapis.org/oas/v3.1.0)

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-02-27 | Subagent 5 | Initial release |

**Next Review Date:** 2026-05-27

**Approvers:**
- [ ] API Architect
- [ ] Security Lead
- [ ] Product Owner
- [ ] CTO
