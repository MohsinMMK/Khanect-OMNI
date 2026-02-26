# Phase 21: India Compliance & ABDM Integration Layer - Design Document
Last Updated: 2026-02-26


> **Status:** Design Complete → Ready for Implementation

## Goal

Implement India enterprise readiness with DPDP controls and ABDM-aligned interoperability for healthcare data exchange.

## Context

- India's Digital Personal Data Protection (DPDP) Act compliance
- Ayushman Bharat Digital Mission (ABDM) interoperability standards
- Consent artifact lifecycle management
- Data minimization and purpose-binding controls

## Key Design Decisions

### 1. Consent Management
- Consent artifacts stored with cryptographic verification
- Granular consent (what, why, how long, who)
- Consent revocation with cascade effects
- Audit trail for all consent operations

### 2. ABDM Adapter Layer
- FHIR R4 compliant resource mapping
- HIU (Health Information User) endpoints
- HIP (Health Information Provider) endpoints
- Gateway integration points

### 3. Data Minimization
- Purpose-based data access restrictions
- Automatic data purging based on retention policies
- Pseudonymization for analytics
- Encryption at rest and in transit

### 4. Compliance Evidence
- Immutable audit logs
- Data processing records
- Consent verification APIs
- Breach notification workflows

## API Structure

```
/api/v1/abdm/
  ├── /consent
  │   ├── POST /request      # Request consent
  │   ├── GET  /:id          # Get consent status
  │   ├── POST /:id/revoke   # Revoke consent
  │   └── GET  /:id/verify   # Verify consent
  ├── /health-records
  │   ├── GET  /discover     # Discover linked records
  │   ├── POST /fetch        # Fetch records (with consent)
  │   └── GET  /:id          # Get specific record
  └── /gateway
      ├── POST /notify       # Handle gateway notifications
      └── POST /callback     # Gateway callbacks
```

## Exit Criteria

1. ✅ Consent checks mandatory before exchange endpoints
2. ✅ Audit trails include actor, reason, and data category
3. ✅ Policy controls are testable and documented
4. ✅ DPDP compliance mapping documented

## Trade-offs

| Approach | Pros | Cons | Decision |
|----------|------|------|----------|
| Full ABDM gateway | Complete integration | Complex | ❌ Start with adapter |
| Adapter pattern | Flexible, incremental | Manual mapping | ✅ Current approach |
| External consent service | Specialized | Another dependency | ❌ Built-in for now |

---

**Next Step:** Create implementation plan

