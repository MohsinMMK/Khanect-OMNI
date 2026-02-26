# Feature: Patient Consent Management
Last Updated: 2026-02-26


## User Stories

### As a patient
- I want to provide digital consent for treatment
- I want to view my past consent records
- I want to revoke consent if needed

### As a clinician
- I want to verify consent before treatment
- I want to see consent history for a patient
- I want to capture consent digitally at bedside

## Acceptance Criteria

- [ ] Patient can sign consent form digitally
- [ ] Consent stored as FHIR Consent resource
- [ ] Audit trail captures who/when/where
- [ ] Works offline on mobile (syncs when online)
- [ ] Meets ABDM compliance requirements

## Compliance Requirements

- HIPAA: PHI handling, audit logging
- ABDM: Consent artifact format
- DPDP: Purpose limitation, data minimization

