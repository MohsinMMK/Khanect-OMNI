# ABDM Milestones & Compliance Guide

## Overview

This document defines the correct ABDM (Ayushman Bharat Digital Mission) milestone requirements for the Khanect OMNI platform. Accurate milestone definitions are critical for certification and interoperability with the National Digital Health Ecosystem (NDHE).

---

## ABDM Milestones

### M1 — Healthcare Professionals Registry (HPR)

The system integrates with HPR to verify and register healthcare professionals (doctors, nurses, allied health professionals). This creates a verified registry of medical practitioners who can access the system.

**Key capabilities:**
- Link medical council numbers and professional credentials
- Verify practitioner eligibility against the national registry
- Maintain an up-to-date roster of authorized clinical users

**Common misconception:** M1 is *not* about ABHA ID creation or identity provision. ABHA is a foundational capability that sits across all milestones, but M1 specifically refers to the Healthcare Professionals Registry.

---

### M2 — Health Facility Registry (HFR)

The system enables facility registration in HFR, obtaining a unique HFR ID for each healthcare facility.

**Key capabilities:**
- Register hospitals, clinics, labs, and diagnostic centers
- Obtain and persist a unique HFR ID per facility
- Map facility details to national standards

**Common misconception:** M2 is *not* about acting as a Health Information Provider (HIP). HIP capabilities are part of M3 (Health Records Exchange), not M2.

---

### M3 — Health Records Exchange

The system implements **both** HIP (Health Information Provider) and HIU (Health Information User) capabilities, enabling consent-based sharing and consumption of FHIR-compliant health records.

**Key capabilities:**
- ABHA ID verification and linking
- Consent request and management
- FHIR bundle creation for health records
- Bidirectional data exchange: share records (HIP) and fetch records (HIU)

**Common misconception:** M3 is *not* just HIU (consuming records). It requires full bidirectional exchange including HIP provisioning.

---

## ABHA Integration & Authentication

### API Authentication

The system uses **OAuth 2.0** for secure API authentication between the hospital system and the ABDM Gateway. This obtains session tokens (JWT) for API calls.

### Patient ABHA Verification

For patient ABHA verification, the system supports:
- **Mobile OTP** authentication
- **Aadhaar OTP** authentication
- **QR code scanning** for profile sharing (Scan & Share initiative)

**Important:** OAuth 2.0 is used for API authentication, *not* for patient identity verification.

---

## Scan & Share Initiative

The Scan & Share workflow allows patients to scan a facility's QR code using their PHR app (ABHA app, Aarogya Setu, etc.) to share their ABHA profile.

**Actual workflow:**
1. Facility generates a QR code with HIP ID and counter ID
2. Patient scans the QR code using their PHR app
3. Patient reviews and consents to share their profile
4. ABDM Gateway routes the profile to the facility's callback URL
5. Facility staff must:
   - Select the shared profile from a queue
   - Verify patient identity
   - Complete registration in HMIS
   - Link ABHA to the local patient record (requires additional authentication)

**Note:** This is *not* an automatic or instant process. It requires staff intervention and additional authentication steps.

---

## Required Standards

For full ABDM compliance, the following standards are mandatory:

| Standard | Purpose |
|----------|---------|
| **SNOMED CT** | Clinical terminology for diagnoses and procedures |
| **LOINC** | Laboratory observations and test results |
| **Fidelius** | Encryption for secure data exchange |
| **FHIR R4** | Health data exchange format |

These requirements must be implemented for both sandbox testing and production certification.

---

## Sandbox Exit Process

Before production deployment, the following steps are required:

1. **Functional testing** by NHA-empaneled agencies
2. **Security testing** by STQC / CERT-IN
3. Obtain a **"Safe-to-Host" certificate**

**Current status:** ABDM callback implementation exists (`services/backend/abdm/`), but verification is blocked pending sandbox credentials. See:
- `docs/operations/abdm/phase-21-callback-smoke.md`
- `services/backend/abdm/callbacks.go`
- `services/backend/abdm/security.go`

---

## Reference Quick Links

- NRCES FHIR IG: `https://nrces.in/ndhm/fhir/r4/`
- ABDM Sandbox documentation
- `docs/operations/abdm/phase-21-callback-smoke.md`
