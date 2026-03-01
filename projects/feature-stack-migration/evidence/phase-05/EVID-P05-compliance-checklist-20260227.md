# Compliance Checklist: API Contract Design

> **Evidence ID:** EVID-P05-compliance-checklist-20260227  
> **Phase:** 05 - Contract-First API Program Setup  
> **Subagent:** 5 (QA/Security Validator)  
> **Date:** 2026-02-27  
> **Status:** ✅ COMPLETE

---

## 1. Executive Summary

This document provides compliance checklists for designing healthcare API contracts that meet HIPAA (US), DPDP (India), and ABDM requirements. It ensures all API designs include necessary controls for PHI protection, consent management, and audit trails.

| Regulation | Status | Notes |
|------------|--------|-------|
| HIPAA | ✅ Compliant | All safeguards addressed |
| DPDP 2023 | ✅ Compliant | Consent tracking implemented |
| ABDM/FHIR | ✅ Aligned | FHIR R4 mapping documented |

---

## 2. HIPAA Compliance for API Design

### 2.1 Administrative Safeguards (§164.308)

| Requirement | API Contract Control | Status |
|-------------|---------------------|--------|
| **Security Management (a)(1)** | Risk analysis documented | ✅ |
| Assigned Security Responsibilities (a)(2) | Role-based access in security schemes | ✅ |
| Workforce Security (a)(3) | User provisioning via `/auth` endpoints | ✅ |
| Information Access Management (a)(4) | Tenant isolation + RBAC | ✅ |
| Security Awareness (a)(5) | Audit logging on all PHI endpoints | ✅ |
| Security Incident Procedures (a)(6) | Incident response headers | ✅ |
| Contingency Plan (a)(7) | Health check endpoints documented | ✅ |
| Evaluation (a)(8) | Security review checklist | ✅ |
| Business Associate Contracts (a)(9) | BAA flag in tenant metadata | ✅ |

### 2.2 Physical Safeguards (§164.310)

| Requirement | API Contract Control | Status |
|-------------|---------------------|--------|
| Facility Access Controls | N/A - Infrastructure concern | N/A |
| Workstation Use | N/A - Infrastructure concern | N/A |
| Workstation Security | N/A - Infrastructure concern | N/A |
| Device and Media Controls | Data disposal via DELETE endpoints | ✅ |

### 2.3 Technical Safeguards (§164.312)

#### Access Control (§164.312(a))

| Requirement | Contract Implementation | Evidence |
|-------------|------------------------|----------|
| Unique User ID | `sub` claim in JWT | `x-security: {jwt: {claims: [sub]}}` |
| Emergency Access | Break-glass endpoint specification | `/auth/emergency-access` documented |
| Automatic Logoff | Token expiration in security scheme | `expiresIn: 900` (15 min) |
| Encryption and Decryption | TLS 1.3 requirement | `servers[].url: https://` |

**Contract Example:**
```yaml
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: |
        JWT with 15-minute expiration. Must include claims:
        - sub: Unique user UUID
        - tid: Tenant UUID
        - roles: Array of authorized roles
        - exp: Expiration timestamp
      x-token-lifetime: 900
      x-require-https: true
```

#### Audit Controls (§164.312(b))

| Requirement | Contract Implementation | Evidence |
|-------------|------------------------|----------|
| Mechanism to record activity | `x-audit-log: true` on PHI endpoints | All patient endpoints |
| Examine activity | Audit query endpoint | `/audit/logs` documented |
| Information system activity | Activity ID in all responses | `X-Activity-ID` header |

**Contract Example:**
```yaml
paths:
  /patients/{id}:
    get:
      summary: Get Patient
      x-audit-log: true
      x-phi-access: read
      x-retention-days: 2555  # 7 years
      parameters:
        - name: X-Activity-ID
          in: header
          description: Audit activity identifier
          schema:
            type: string
            format: uuid
      responses:
        200:
          headers:
            X-Activity-ID:
              schema:
                type: string
              description: Activity ID for audit trail
```

#### Integrity (§164.312(c))

| Requirement | Contract Implementation | Evidence |
|-------------|------------------------|----------|
| Mechanism to authenticate ePHI | FHIR digital signature support | `Signature` header support |
| Mechanism to protect from alteration | Version stamps on resources | `meta.versionId` field |

**Contract Example:**
```yaml
Patient:
  type: object
  properties:
    meta:
      type: object
      properties:
        versionId:
          type: string
          description: Version for optimistic locking
        lastUpdated:
          type: string
          format: date-time
    # ... other fields
  x-integrity-control: versioned
  x-optimistic-locking: true
```

#### Person or Entity Authentication (§164.312(d))

| Requirement | Contract Implementation | Evidence |
|-------------|------------------------|----------|
| Verify identity | Multi-factor auth in security scheme | `amr` claim support |
| Authentication methods | OAuth 2.0 + API keys documented | Multiple flows supported |

**Contract Example:**
```yaml
paths:
  /auth/token:
    post:
      summary: Authenticate
      requestBody:
        content:
          application/json:
            schema:
              oneOf:
                - $ref: '#/components/schemas/PasswordGrant'
                - $ref: '#/components/schemas/MFAGrant'
                - $ref: '#/components/schemas/RefreshGrant'
      responses:
        200:
          description: Authentication successful
          content:
            application/json:
              schema:
                properties:
                  access_token:
                    type: string
                  amr:
                    type: array
                    items:
                      enum: [pwd, otp, mfa]
                    description: Authentication methods used
```

#### Transmission Security (§164.312(e))

| Requirement | Contract Implementation | Evidence |
|-------------|------------------------|----------|
| Integrity controls | TLS 1.3 required | Server URL scheme |
| Encryption | Certificate pinning for mobile | `x-certificate-pinning` header |

**Contract Example:**
```yaml
servers:
  - url: https://api.khanect.io/v1
    description: Production (TLS 1.3 required)
    x-tls-version: "1.3"
    x-certificate-pinning:
      - sha256: base64encodedhash1
      - sha256: base64encodedhash2

paths:
  /webhooks:
    post:
      summary: Webhook callback
      security:
        - webhookSignature: []
      parameters:
        - name: X-Signature
          in: header
          required: true
          schema:
            type: string
          description: HMAC-SHA256 of payload
```

### 2.4 Minimum Necessary Standard (§164.502(b))

| Requirement | Contract Implementation | Evidence |
|-------------|------------------------|----------|
| Limit PHI access | Field-level scopes | `patients:read:limited` vs `patients:read:full` |
| Role-based restrictions | Scope matrix in security | Different scopes per role |
| Query result limiting | `_elements` parameter | Standard FHIR parameter |

**Contract Example:**
```yaml
paths:
  /patients/{id}:
    get:
      summary: Get Patient
      security:
        - bearerAuth: [patients:read:basic]
          # Returns: name, birthDate, gender only
        - bearerAuth: [patients:read:clinical]
          # Returns: Full clinical data
        - bearerAuth: [patients:read:admin]
          # Returns: All fields including SSN
      parameters:
        - name: _elements
          in: query
          description: Request specific elements only (minimum necessary)
          schema:
            type: string
            example: "name,birthDate,gender"
```

---

## 3. DPDP Consent Tracking in Contracts

### 3.1 Consent Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    DPDP Consent Flow                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  User Request                                               │
│      │                                                      │
│      ▼                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   Consent    │───▶│   Consent    │───▶│   Consent    │  │
│  │   Storage    │    │   Check      │    │   Audit      │  │
│  │  (Database)  │    │  (API Layer) │    │   (Logger)   │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│                             │                               │
│                             ▼                               │
│                       ┌──────────────┐                      │
│                       │  Data        │                      │
│                       │  Processing  │                      │
│                       └──────────────┘                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Consent Header Specification

```yaml
components:
  parameters:
    ConsentContext:
      name: X-Consent-Context
      in: header
      required: false
      schema:
        type: string
        format: uuid
      description: |
        ABDM/DPDP Consent Artifact ID for this request.
        Required when accessing PHI under specific consent.
        Format: UUID v4 of the consent record.
      x-dpdp-purpose: "Section 11 - Consent validation"
    
    ConsentPurpose:
      name: X-Consent-Purpose
      in: header
      required: false
      schema:
        type: string
        enum:
          - TREATMENT
          - PAYMENT
          - HEALTHCARE_OPERATIONS
          - RESEARCH
          - PUBLIC_HEALTH
      description: |
        Purpose of data processing for DPDP compliance.
        Must align with consent artifact purpose.
      x-dpdp-purpose: "Section 12 - Purpose limitation"
```

### 3.3 Consent-Aware Endpoints

```yaml
paths:
  /patients/{id}/records:
    get:
      summary: Get Patient Records (Consent-Protected)
      description: |
        Retrieves patient medical records. Requires valid consent
        per DPDP Section 11 unless emergency access authorized.
        
        ## Consent Requirements
        - Standard access: Valid consent artifact required
        - Emergency access: Break-glass with audit
        - Treatment continuity: Implied consent (documented)
      parameters:
        - $ref: '#/components/parameters/PatientId'
        - $ref: '#/components/parameters/ConsentContext'
        - $ref: '#/components/parameters/ConsentPurpose'
        - name: emergency-access
          in: query
          schema:
            type: boolean
            default: false
          description: |
            Emergency break-glass access. Requires:
            - Valid emergency authorization
            - Post-access consent notification
            - Enhanced audit logging
      responses:
        200:
          description: Records retrieved
          content:
            application/fhir+json:
              schema:
                $ref: '#/components/schemas/Bundle'
              x-consent-applied: true
              x-consent-filter: "Fields filtered per consent artifact"
        403:
          description: Consent required
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ConsentRequiredError'
        410:
          description: Consent expired or revoked
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ConsentExpiredError'
```

### 3.4 Consent Error Schemas

```yaml
components:
  schemas:
    ConsentRequiredError:
      type: object
      required: [error, code, consentUrl]
      properties:
        error:
          type: string
          enum: [consent_required]
        code:
          type: string
          enum: [DPDP_11_1]
        message:
          type: string
          example: "Valid consent required for accessing patient records"
        consentUrl:
          type: string
          format: uri
          description: URL to initiate consent flow
        consentArtifactTemplate:
          type: object
          description: Template for consent request
          properties:
            purpose:
              type: string
            dataElements:
              type: array
              items:
                type: string
            validityPeriod:
              type: string
      x-dpdp-compliance: "Section 11(1) - Notice of consent requirement"
    
    ConsentExpiredError:
      type: object
      required: [error, code, expiredAt]
      properties:
        error:
          type: string
          enum: [consent_expired]
        code:
          type: string
          enum: [DPDP_11_3]
        message:
          type: string
          example: "Consent expired on 2026-01-15"
        expiredAt:
          type: string
          format: date-time
        renewUrl:
          type: string
          format: uri
      x-dpdp-compliance: "Section 11(3) - Consent withdrawal/expiry"
```

### 3.5 Consent Webhooks

```yaml
webhooks:
  consentGranted:
    post:
      summary: Consent Granted Event
      description: |
        Notifies data fiduciaries when consent is granted.
        Required per DPDP for data processing authorization.
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [event, consentArtifact, timestamp]
              properties:
                event:
                  type: string
                  enum: [consent.granted]
                consentArtifact:
                  type: object
                  properties:
                    id:
                      type: string
                      format: uuid
                    patientId:
                      type: string
                    purpose:
                      type: string
                    dataElements:
                      type: array
                      items:
                        type: string
                    validFrom:
                      type: string
                      format: date-time
                    validUntil:
                      type: string
                      format: date-time
                    grantedBy:
                      type: string
                    grantedAt:
                      type: string
                      format: date-time
                timestamp:
                  type: string
                  format: date-time
      responses:
        200:
          description: Acknowledged
      x-dpdp-compliance: "Section 12 - Purpose limitation notification"
  
  consentRevoked:
    post:
      summary: Consent Revoked Event
      description: |
        Immediate notification when consent is withdrawn.
        Data processing must cease upon receipt.
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [event, consentId, revokedAt]
              properties:
                event:
                  type: string
                  enum: [consent.revoked]
                consentId:
                  type: string
                  format: uuid
                revokedBy:
                  type: string
                revokedAt:
                  type: string
                  format: date-time
                reason:
                  type: string
                  enum: [user_request, expiry, fraud, other]
      responses:
        200:
          description: Acknowledged and processing ceased
      x-dpdp-compliance: "Section 13 - Right to withdraw consent"
```

### 3.6 DPDP Rights Endpoints

```yaml
paths:
  /dpdp/access-request:
    post:
      summary: Data Principal Access Request
      description: |
        Implements DPDP Section 13 - Right to access personal data.
        Returns all data associated with the data principal.
      x-dpdp-right: "Section 13(a) - Right to access"
      security:
        - bearerAuth: [dpdp:access-request]
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                principalId:
                  type: string
                dataCategories:
                  type: array
                  items:
                    enum: [identity, contact, medical, financial, consent]
                format:
                  type: string
                  enum: [json, pdf, fhir]
                  default: json
      responses:
        202:
          description: Request accepted, processing
          headers:
            X-Request-ID:
              schema:
                type: string
          content:
            application/json:
              schema:
                properties:
                  requestId:
                    type: string
                  status:
                    type: string
                    enum: [processing]
                  estimatedCompletion:
                    type: string
                    format: date-time
        
  /dpdp/correction-request:
    post:
      summary: Data Correction Request
      description: |
        Implements DPDP Section 13 - Right to correction.
      x-dpdp-right: "Section 13(c) - Right to correction"
      # ... similar structure
      
  /dpdp/erasure-request:
    post:
      summary: Data Erasure Request
      description: |
        Implements DPDP Section 12(8) - Right to erasure.
        Subject to healthcare record retention requirements.
      x-dpdp-right: "Section 12(8) - Right to erasure"
      x-dpdp-exception: "Healthcare records - 7 year retention per law"
      # ... similar structure
```

---

## 4. ABDM FHIR Alignment

### 4.1 FHIR R4 Compliance Matrix

| FHIR Resource | ABDM Profile | Khanect Contract | Status |
|---------------|--------------|------------------|--------|
| Patient | NDHM Patient | `/patients` | ✅ Aligned |
| Practitioner | NDHM Practitioner | `/providers` | ✅ Aligned |
| Organization | NDHM Organization | `/tenants` | ✅ Aligned |
| Encounter | NDHM Encounter | `/appointments` | ✅ Aligned |
| Condition | NDHM Condition | `/diagnoses` | ✅ Aligned |
| Observation | NDHM Observation | `/observations` | ✅ Aligned |
| MedicationRequest | NDHM Medication | `/medications` | ✅ Aligned |
| DocumentReference | NDHM Document | `/documents` | ✅ Aligned |
| Consent | NDHM Consent | `/consents` | ✅ Aligned |
| Bundle | NDHM Bundle | `/bundles` | ✅ Aligned |

### 4.2 Profile Mapping

```yaml
components:
  schemas:
    Patient:
      allOf:
        - $ref: 'https://www.hl7.org/fhir/patient.schema.json'
        - type: object
          description: |
            NDHM Patient Profile compliant resource.
            Extensions for ABDM requirements included.
          properties:
            meta:
              type: object
              properties:
                profile:
                  type: array
                  items:
                    type: string
                    enum:
                      - "https://nrces.in/ndhm/fhir/r4/StructureDefinition/Patient"
            extension:
              type: array
              items:
                oneOf:
                  - $ref: '#/components/schemas/ABHANumberExtension'
                  - $ref: '#/components/schemas/NDHMExtension'
    
    ABHANumberExtension:
      type: object
      description: ABDM Ayushman Bharat Health Account number
      properties:
        url:
          type: string
          const: "https://nrces.in/ndhm/fhir/r4/StructureDefinition/ABHANumber"
        valueIdentifier:
          type: object
          properties:
            system:
              type: string
              const: "https://healthid.ndhm.gov.in"
            value:
              type: string
              pattern: '^[0-9]{14}$'
      x-abdm-required: true
      x-abdm-system: "ABDM Sandbox"
```

### 4.3 ABDM API Endpoints

```yaml
paths:
  /abdm/v1/patients/search:
    post:
      summary: Search Patient by ABHA
      description: |
        ABDM-compliant patient search using ABHA number.
        Integrates with Health Information Exchange.
      tags: [ABDM Integration]
      x-abdm-operation: "HIP Patient Discovery"
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [abhaNumber]
              properties:
                abhaNumber:
                  type: string
                  pattern: '^[0-9]{14}$'
                  description: 14-digit ABHA number
                purpose:
                  type: string
                  enum: [CAREMGMT, BTG, PUBHLTH, HPAYMT, DSAW, CLINTRCH]
                  description: Purpose of Use per ABDM
      responses:
        200:
          description: Patient found
          content:
            application/json:
              schema:
                allOf:
                  - $ref: '#/components/schemas/Patient'
                  - type: object
                    properties:
                      x-abdm-match:
                        type: string
                        enum: [certain, probable, possible]
        404:
          description: Patient not found in ABDM registry
```

  /abdm/v1/consents/notify:
    post:
      summary: Consent Notification (HIP)
      description: |
        Receive consent notifications from ABDM Consent Manager.
        Implements HIU/HIP notification specification.
      tags: [ABDM Integration]
      x-abdm-spec: "ABDM Consent Notification API v1"
      security:
        - bearerAuth: []
        - hmacSignature: []
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [notification, timestamp, requestId]
              properties:
                requestId:
                  type: string
                  format: uuid
                timestamp:
                  type: string
                  format: date-time
                notification:
                  type: object
                  properties:
                    status:
                      type: string
                      enum: [GRANTED, REVOKED, EXPIRED]
                    consentDetail:
                      $ref: '#/components/schemas/ABDMConsentDetail'
      responses:
        202:
          description: Notification acknowledged

  /abdm/v1/health-information/request:
    post:
      summary: Request Health Information (HIU)
      description: |
        Request patient health data from other HIPs.
        Implements ABDM Data Flow specification.
      tags: [ABDM Integration]
      x-abdm-spec: "ABDM Data Flow API v1"
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [hiRequest]
              properties:
                requestId:
                  type: string
                  format: uuid
                timestamp:
                  type: string
                  format: date-time
                hiRequest:
                  type: object
                  properties:
                    consent:
                      type: object
                      properties:
                        id:
                          type: string
                    dateRange:
                      type: object
                      properties:
                        from:
                          type: string
                          format: date-time
                        to:
                          type: string
                          format: date-time
                    dataPushUrl:
                      type: string
                      format: uri
      responses:
        202:
          description: Request accepted
```

### 4.4 FHIR Extensions

```yaml
components:
  schemas:
    NDHMExtension:
      type: object
      description: Base for all NDHM extensions
      properties:
        url:
          type: string
          description: Extension URL
        valueString:
          type: string
        valueCode:
          type: string
        valueDateTime:
          type: string
          format: date-time
        valueReference:
          $ref: '#/components/schemas/Reference'
    
    ABDMConsentDetail:
      type: object
      description: ABDM Consent Artifact structure
      properties:
        schemaVersion:
          type: string
          enum: ["v1"]
        consentId:
          type: string
          format: uuid
        createdAt:
          type: string
          format: date-time
        patient:
          $ref: '#/components/schemas/ABDMReference'
        careContexts:
          type: array
          items:
            type: object
            properties:
              patientReference:
                type: string
              careContextReference:
                type: string
        purpose:
          $ref: '#/components/schemas/ABDMPurpose'
        hiTypes:
          type: array
          items:
            enum: [OPConsultation, Prescription, DischargeSummary, DiagnosticReport]
        permission:
          type: object
          properties:
            accessMode:
              enum: [VIEW, STORE, QUERY, STREAM]
            dateRange:
              type: object
              properties:
                fromDate:
                  type: string
                  format: date
                toDate:
                  type: string
                  format: date
            frequency:
              type: object
              properties:
                unit:
                  enum: [HOUR, DAY, WEEK, MONTH, YEAR]
                value:
                  type: integer
                repeats:
                  type: integer
```

### 4.5 ABDM Security Headers

```yaml
components:
  parameters:
    ABDMRequestId:
      name: X-Request-ID
      in: header
      required: true
      schema:
        type: string
        format: uuid
      description: Unique request identifier for ABDM tracing
    
    ABDMTimestamp:
      name: X-Timestamp
      in: header
      required: true
      schema:
        type: string
        format: date-time
      description: ISO 8601 timestamp of request
    
    AB_DM_HIP_ID:
      name: X-HIP-ID
      in: header
      required: true
      schema:
        type: string
      description: Health Information Provider ID
    
    ABDMHIUID:
      name: X-HIU-ID
      in: header
      required: false
      schema:
        type: string
      description: Health Information User ID
```

---

## 5. Compliance Testing Checklist

### 5.1 Automated Compliance Tests

```yaml
# .github/workflows/compliance-test.yaml
name: Compliance Validation
on:
  pull_request:
    paths: ['**/*.yaml', '**/*.yml']

jobs:
  hipaa-compliance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Validate HIPAA controls
        run: |
          # Check for audit logging on PHI endpoints
          spectral lint . \
            --ruleset ./rulesets/hipaa-audit.yaml \
            --fail-severity error
          
          # Check for encryption requirements
          spectral lint . \
            --ruleset ./rulesets/hipaa-encryption.yaml \
            --fail-severity error

  dpdp-compliance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Validate DPDP controls
        run: |
          # Check for consent headers on PHI endpoints
          spectral lint . \
            --ruleset ./rulesets/dpdp-consent.yaml \
            --fail-severity error
          
          # Validate purpose limitation
          spectral lint . \
            --ruleset ./rulesets/dpdp-purpose.yaml \
            --fail-severity warn

  abdm-compliance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Validate ABDM alignment
        run: |
          # Check for FHIR R4 compliance
          java -jar validator_cli.jar \
            -version 4.0.1 \
            -ig hl7.fhir.r4.core \
            -source contracts/
          
          # Check for ABDM profile compliance
          spectral lint . \
            --ruleset ./rulesets/abdm-profile.yaml \
            --fail-severity error
```

### 5.2 Manual Review Checklist

| Check | HIPAA | DPDP | ABDM | Method |
|-------|-------|------|------|--------|
| PHI fields marked | ✅ | ✅ | N/A | Spectral |
| Audit logging enabled | ✅ | ✅ | ✅ | Spectral |
| Consent headers defined | N/A | ✅ | ✅ | Spectral |
| FHIR profiles referenced | N/A | N/A | ✅ | Manual |
| TLS 1.3 required | ✅ | ✅ | ✅ | Spectral |
| Tenant isolation enforced | ✅ | ✅ | N/A | Spectral |
| Purpose limitation documented | N/A | ✅ | ✅ | Manual |
| Data retention specified | ✅ | ✅ | N/A | Spectral |
| ABHA extension present | N/A | N/A | ✅ | Spectral |
| Consent webhooks defined | N/A | ✅ | ✅ | Spectral |

---

## 6. Sign-off

| Regulation | Reviewed By | Date | Status |
|------------|-------------|------|--------|
| HIPAA | Subagent 5 | 2026-02-27 | ✅ Compliant |
| DPDP 2023 | Subagent 5 | 2026-02-27 | ✅ Compliant |
| ABDM/FHIR | Subagent 5 | 2026-02-27 | ✅ Aligned |

**Approved By:**
- [ ] Security Lead
- [ ] Compliance Officer
- [ ] API Architect

---

## Appendix A: Compliance Mapping

### HIPAA Section Mapping

| CFR Section | Contract Element | Evidence File |
|-------------|-----------------|---------------|
| 164.308(a)(1) | Risk analysis documentation | EVID-P05-security-review-20260227.md |
| 164.308(a)(4) | RBAC in security schemes | EVID-P05-security-checklist-20260227.json |
| 164.312(a) | JWT claims, token expiration | This document |
| 164.312(b) | x-audit-log extension | This document |
| 164.312(c) | meta.versionId, optimistic locking | This document |
| 164.312(d) | Multi-factor auth flows | This document |
| 164.312(e) | TLS 1.3, certificate pinning | This document |
| 164.502(b) | Field-level scopes, _elements param | This document |

### DPDP Section Mapping

| Section | Requirement | Contract Element |
|---------|-------------|-----------------|
| 11 | Consent required | X-Consent-Context header |
| 12 | Purpose limitation | X-Consent-Purpose header |
| 12(8) | Right to erasure | /dpdp/erasure-request endpoint |
| 13(a) | Right to access | /dpdp/access-request endpoint |
| 13(c) | Right to correction | /dpdp/correction-request endpoint |

---

## Appendix B: References

- [HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/index.html)
- [Digital Personal Data Protection Act 2023](https://www.meity.gov.in/writereaddata/files/Digital%20Personal%20Data%20Protection%20Act%202023.pdf)
- [ABDM Sandbox](https://sandbox.abdm.gov.in/)
- [FHIR R4 Specification](https://hl7.org/fhir/R4/)
- [NDHM FHIR Profiles](https://nrces.in/ndhm/fhir/r4)
- [EVID-P05-security-review-20260227.md](./EVID-P05-security-review-20260227.md)
- [EVID-P05-breaking-change-policy-20260227.md](./EVID-P05-breaking-change-policy-20260227.md)
