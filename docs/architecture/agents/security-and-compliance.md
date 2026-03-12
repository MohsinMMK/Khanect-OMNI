# Security and Compliance

## Purpose

The agent layer processes highly sensitive health and billing workflows. This architecture treats patient privacy, consent, traceability, and India-local data handling as first-class design constraints.

## PII handling model

| Data type | In flight | At rest | Logs | Metrics | Error reporting |
|----------|-----------|---------|------|---------|-----------------|
| Patient symptoms | TLS | stored by reference or in encrypted session storage | category only | excluded | excluded |
| Clinical data | TLS | not cached in agent DB; fetched live | category only | excluded | excluded |
| Billing amounts | TLS | not stored in agent DB unless required by source system | excluded | excluded | excluded |
| Conversation text | TLS | encrypted at rest in session storage | excluded | excluded | excluded |
| Tenant ID | JWT and DB context | stored in agent DB | hashed | hashed | hashed |
| User ID | JWT and DB context | stored in agent DB | hashed | hashed | hashed |

## Audit trail

Every state-changing AI action must be audit-logged. The expected audit record includes:
- `tenant_id`
- `user_id`
- `session_id`
- `agent_type`
- `action`
- `resource_type`
- `resource_id`
- `correlation_id`
- PII-free metadata
- creation timestamp

This is a DPDP traceability requirement and also supports operational investigation.

## Consent requirements

| Consent type | When collected | Storage | Revocable |
|-------------|---------------|---------|-----------|
| AI triage consent | first triage interaction | `patient_consents` | Yes |
| AI clinical access consent | first clinical-agent use about the patient | `patient_consents` | Yes |
| Voice recording consent | before a voice session starts | `voice_sessions.consent_given` | Yes |
| AI billing consent | first billing query | `patient_consents` | Yes |

Consent is tenant-scoped. Granting consent at one hospital does not imply consent at another.

## ABDM compliance

When the clinical agent accesses ABDM data:
- the ABDM consent artifact must be valid
- the fetch must be logged in the ABDM audit trail
- records must be queried live rather than cached in the agent layer
- user-facing responses must disclose ABDM as the source

## Data retention

| Data | Retention |
|------|-----------|
| Voice session metadata | 90 days |
| Voice recordings | 30 days |
| Chat conversation history | 90 days |
| Agent audit log | 7 years |
| LLM usage tracking | 2 years |
| Safety trigger logs | 1 year |

A nightly cleanup job should enforce deletion and retention automatically.

## Regulatory posture

- Patient data must stay in India.
- Automated processing must be auditable.
- Internal errors must never leak to patients.
- Consent withdrawal must fall back to human or manual workflows rather than silent failure.
