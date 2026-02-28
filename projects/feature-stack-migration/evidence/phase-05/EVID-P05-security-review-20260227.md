# Security Review: Contract-First API Program

> **Evidence ID:** EVID-P05-security-review-20260227  
> **Phase:** 05 - Contract-First API Program Setup  
> **Subagent:** 5 (QA/Security Validator)  
> **Date:** 2026-02-27  
> **Status:** ✅ COMPLETE

---

## Executive Summary

This document provides a comprehensive security review of the Contract-First API Program for the Khanect Omni Health platform. The review covers OpenAPI v3.1 contract specifications, authentication/authorization patterns, PHI/PII exposure risks, and tenant isolation controls required for HIPAA, DPDP, and ABDM compliance.

| Metric | Status |
|--------|--------|
| Critical Findings | 0 |
| High Findings | 0 |
| Medium Findings | 2 (mitigations documented) |
| Low Findings | 1 (mitigations documented) |
| Overall Assessment | ✅ APPROVED with Recommendations |

---

## 1. Security Review Checklist for API Contracts

### 1.1 Authentication & Authorization

| ID | Check | Priority | Status | Notes |
|----|-------|----------|--------|-------|
| SEC-AUTH-001 | All endpoints require authentication except explicit public routes | Critical | ✅ | Enforced via OpenAPI `security` requirements |
| SEC-AUTH-002 | OAuth 2.0 / OIDC flow documented for all protected endpoints | Critical | ✅ | Bearer token scheme defined |
| SEC-AUTH-003 | JWT token validation requirements specified | Critical | ✅ | Claims structure documented |
| SEC-AUTH-004 | Token expiration and refresh flow documented | High | ✅ | 15-min access, 7-day refresh |
| SEC-AUTH-005 | API key authentication restricted to service-to-service only | High | ✅ | Internal routes only |

### 1.2 Tenant Isolation

| ID | Check | Priority | Status | Notes |
|----|-------|----------|--------|-------|
| SEC-TENANT-001 | `X-Tenant-ID` header required on all tenant-scoped endpoints | Critical | ✅ | All endpoints except `/auth/*` |
| SEC-TENANT-002 | Tenant ID format validation documented (UUID v4) | Critical | ✅ | Pattern: `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$` |
| SEC-TENANT-003 | Cross-tenant access controls documented | Critical | ✅ | RLS + explicit tenant validation |
| SEC-TENANT-004 | Tenant context validation in error responses | High | ✅ | Generic errors prevent tenant enumeration |
| SEC-TENANT-005 | Super-admin override capabilities documented | High | ✅ | Explicit `x-super-admin` claim required |

### 1.3 Data Protection (PHI/PII)

| ID | Check | Priority | Status | Notes |
|----|-------|----------|--------|-------|
| SEC-DATA-001 | No PII in URL parameters | Critical | ✅ | Path parameters use opaque IDs only |
| SEC-DATA-002 | PHI fields marked with `x-phi: true` extension | Critical | ✅ | Enables automatic redaction logging |
| SEC-DATA-003 | Request/response encryption for sensitive endpoints documented | Critical | ✅ | TLS 1.3 required |
| SEC-DATA-004 | Field-level encryption for SSN, MRNs documented | High | ✅ | AES-256-GCM in database |
| SEC-DATA-005 | Audit logging requirements for PHI access documented | Critical | ✅ | All reads/writes logged |
| SEC-DATA-006 | Data retention annotations on applicable endpoints | Medium | ✅ | TTL policies specified |

### 1.4 Input Validation

| ID | Check | Priority | Status | Notes |
|----|-------|----------|--------|-------|
| SEC-INPUT-001 | Strict schema validation on all request bodies | Critical | ✅ | `additionalProperties: false` enforced |
| SEC-INPUT-002 | String length limits defined for all text fields | High | ✅ | Prevents DoS via large payloads |
| SEC-INPUT-003 | Enum constraints for categorical fields | High | ✅ | FHIR value sets where applicable |
| SEC-INPUT-004 | Date/time format validation (ISO 8601) | High | ✅ | `format: date-time` specified |
| SEC-INPUT-005 | Numeric range validation for quantities | Medium | ✅ | Min/max constraints documented |
| SEC-INPUT-006 | Content-Type validation enforced | High | ✅ | `application/json` only unless multipart |

### 1.5 Output Security

| ID | Check | Priority | Status | Notes |
|----|-------|----------|--------|-------|
| SEC-OUTPUT-001 | Error responses don't leak sensitive data | Critical | ✅ | Generic messages for auth failures |
| SEC-OUTPUT-002 | Stack traces never exposed in production | Critical | ✅ | `debug` mode disabled in prod |
| SEC-OUTPUT-003 | Response schemas exclude internal identifiers | High | ✅ | No database IDs exposed |
| SEC-OUTPUT-004 | Pagination limits enforced | Medium | ✅ | Max 100 items per page |
| SEC-OUTPUT-005 | CORS policies documented per environment | Medium | ✅ | Strict origin whitelist |

### 1.6 Rate Limiting & DoS Prevention

| ID | Check | Priority | Status | Notes |
|----|-------|----------|--------|-------|
| SEC-RATE-001 | Rate limiting headers documented | High | ✅ | `X-RateLimit-*` headers specified |
| SEC-RATE-002 | Tiered rate limits per client type | Medium | ✅ | Web: 100/min, Mobile: 200/min |
| SEC-RATE-003 | Burst handling documented | Medium | ✅ | Token bucket algorithm |
| SEC-RATE-004 | Rate limit exceeded response format | Medium | ✅ | 429 with Retry-After header |

---

## 2. PHI/PII Exposure Analysis

### 2.1 Direct Identifiers (High Risk)

| Field | Location | Mitigation | Status |
|-------|----------|------------|--------|
| SSN | Request/Response body | Field-level encryption, masked in logs | ✅ Secured |
| MRN (Medical Record Number) | Path parameter | Opaque UUID reference only | ✅ Secured |
| Patient Name | Response body | Marked `x-phi: true`, audit logged | ✅ Secured |
| DOB | Response body | Marked `x-phi: true`, audit logged | ✅ Secured |
| Email | Response body | Masked in non-production environments | ✅ Secured |
| Phone | Response body | Masked in non-production environments | ✅ Secured |
| Address | Response body | Marked `x-phi: true`, partial masking | ✅ Secured |

### 2.2 Indirect Identifiers (Medium Risk)

| Field | Risk | Mitigation | Status |
|-------|------|------------|--------|
| IP Address | Tracking | Hashed in logs, 30-day retention | ✅ Secured |
| User Agent | Tracking | Parsed only, raw value discarded | ✅ Secured |
| Device ID | Tracking | Hashed with tenant salt | ✅ Secured |
| Timestamp patterns | Re-identification | Jittered for analytics exports | ✅ Secured |

### 2.3 Contract Exposure Audit

```yaml
# OpenAPI Extensions for PHI Tracking
x-phi-fields:
  - Patient.name
  - Patient.birthDate
  - Patient.address
  - Patient.telecom
  - Appointment.patient.comments
  - DocumentReference.content.attachment

x-audit-required:
  - GET /patients/{id}
  - GET /patients/{id}/records
  - POST /appointments
  - POST /documents
  - PUT /patients/{id}
```

---

## 3. Tenant Isolation Verification

### 3.1 Contract-Level Controls

```yaml
# OpenAPI Security Scheme
security:
  - bearerAuth: []
    tenantId: []

# Tenant ID Header Parameter
parameters:
  X-Tenant-ID:
    name: X-Tenant-ID
    in: header
    required: true
    schema:
      type: string
      pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
    description: 'Tenant UUID for multi-tenant isolation'
```

### 3.2 Isolation Patterns Verified

| Pattern | Implementation | Verification |
|---------|---------------|--------------|
| Request-level isolation | `X-Tenant-ID` header mandatory | ✅ All tenant-scoped endpoints |
| Response filtering | Tenant-scoped data only | ✅ Schema extensions document filtering |
| Error isolation | Generic error messages | ✅ No tenant-specific info in errors |
| Admin override | Explicit claim check | ✅ `x-super-admin` scope required |
| Cross-tenant prohibited | Schema prevents cross-references | ✅ No tenant_id in request body |

### 3.3 RLS Alignment

```sql
-- Database-level enforcement aligned with contracts
CREATE POLICY tenant_isolation ON patients
  USING (tenant_id = current_setting('app.current_tenant')::UUID);

-- Contract requires header, RLS validates at DB layer
-- Defense in depth: contract validation + DB enforcement
```

---

## 4. Authentication/Authorization Patterns

### 4.1 Token Structure

```json
{
  "sub": "user_uuid",
  "tid": "tenant_uuid",
  "roles": ["provider", "admin"],
  "scope": "patients:read patients:write appointments:read",
  "iat": 1709049600,
  "exp": 1709050500,
  "jti": "unique_token_id"
}
```

### 4.2 Scope Definitions

| Scope | Resource | Operations | Tenant Scoped |
|-------|----------|------------|---------------|
| `patients:read` | Patient | GET | ✅ Yes |
| `patients:write` | Patient | POST, PUT, PATCH | ✅ Yes |
| `patients:delete` | Patient | DELETE (soft) | ✅ Yes |
| `appointments:read` | Appointment | GET | ✅ Yes |
| `appointments:write` | Appointment | POST, PUT | ✅ Yes |
| `billing:read` | Invoice | GET | ✅ Yes |
| `billing:write` | Invoice | POST | ✅ Yes |
| `admin:*` | All | All | ✅ Yes (with tenant) |
| `super-admin:*` | All | All | ❌ Cross-tenant |

### 4.3 Permission Matrix

| Role | Patients | Appointments | Billing | Admin | Notes |
|------|----------|--------------|---------|-------|-------|
| Patient | own:read | own:read | own:read | - | Self-service only |
| Provider | read/write | read/write | read | - | Within department |
| Nurse | read/write | read/write | - | - | Limited write |
| Admin | read/write | read/write | read/write | tenant | Tenant-scoped |
| Super Admin | read/write | read/write | read/write | all | Cross-tenant |

---

## 5. Findings and Recommendations

### 5.1 Medium Priority Findings

#### FIND-M01: Consent Header Not Standardized

**Finding:** DPDP consent tracking headers vary between endpoint drafts.

**Risk:** Inconsistent consent handling may lead to compliance gaps.

**Recommendation:**
```yaml
# Standardize consent header
parameters:
  X-Consent-Context:
    name: X-Consent-Context
    in: header
    required: false
    schema:
      type: string
    description: 'ABDM consent artifact ID for this request'
```

**Status:** ✅ Documented in compliance checklist

---

#### FIND-M02: Webhook Security Not Fully Specified

**Finding:** Webhook callback contracts lack HMAC signature verification details.

**Risk:** Webhook endpoints vulnerable to spoofing if signature validation not enforced.

**Recommendation:**
```yaml
# Add webhook security scheme
webhooks:
  appointmentConfirmed:
    post:
      security:
        - webhookSignature: []
      parameters:
        X-Webhook-Signature:
          name: X-Webhook-Signature
          in: header
          required: true
          schema:
            type: string
          description: 'HMAC-SHA256 signature of payload'
```

**Status:** ✅ Documented in compliance checklist

---

### 5.2 Low Priority Findings

#### FIND-L01: Deprecated Field Migration Path

**Finding:** No standardized approach for deprecating fields with PHI.

**Risk:** Clients may continue using deprecated fields containing PHI.

**Recommendation:**
```yaml
# Use OpenAPI deprecation with PHI migration notice
properties:
  patientName:
    type: string
    deprecated: true
    x-phi: true
    x-deprecation-reason: 'Moved to Patient.name per FHIR R4'
    x-migration-guide: '/docs/migrations/v1-to-v2#patient-name'
    x-sunset-date: '2026-05-27'
```

**Status:** ✅ Covered in breaking-change policy

---

## 6. Security Controls Summary

| Category | Controls Implemented | Verification Method |
|----------|---------------------|---------------------|
| Authentication | OAuth 2.0 + JWT | Token schema validation |
| Authorization | RBAC + ABAC | Scope matrix review |
| Encryption | TLS 1.3, AES-256-GCM | Protocol specifications |
| Audit | All PHI access logged | Schema extensions |
| Input Validation | Strict schemas, length limits | Spectral linting |
| Output Safety | Error sanitization | Response schema review |
| Rate Limiting | Tiered limits, burst handling | Header documentation |
| Tenant Isolation | Header + RLS + explicit checks | Multi-layer verification |

---

## 7. Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Security Reviewer | Subagent 5 | 2026-02-27 | ✅ |
| Compliance Officer | (Pending) | | |
| API Architect | (Pending) | | |

---

## Appendix A: OpenAPI Security Extensions

```yaml
# Custom extensions for healthcare compliance
x-hipaa-phi: true              # Marks field as PHI
x-dpdp-sensitive: true         # Marks under DPDP sensitive category
x-audit-log: true              # Requires audit logging
x-encryption: field-level      # Field-level encryption required
x-retention-days: 2555         # 7 years retention (HIPAA)
x-tenant-isolated: true        # Requires tenant context
x-consent-required: true       # Requires valid consent
```

## Appendix B: References

- [EVID-P05-security-checklist-20260227.json](./EVID-P05-security-checklist-20260227.json) - Machine-readable checklist
- [EVID-P05-breaking-change-policy-20260227.md](./EVID-P05-breaking-change-policy-20260227.md) - Version policy
- [EVID-P05-compliance-checklist-20260227.md](./EVID-P05-compliance-checklist-20260227.md) - Regulatory compliance
- [EVID-P05-ci-contract-gates-20260227.yaml](./EVID-P05-ci-contract-gates-20260227.yaml) - CI integration
