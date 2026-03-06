---
plan_id: 04-2
phase: 4
phase_name: Release Workflow Cleanup
gap_closure: false
objective: Make mobile store submission readiness explicit through EAS config cleanup, missing-prerequisite validation, and secret-handling guardrails.
req_ids: [RELEASE-01, DOC-01]
---

<context>
Dependencies: None
Blocks: 04-3
Autonomous: true
</context>

<execution>

## Files To Read

- `apps/mobile-patient/eas.json`
- `apps/mobile-staff/eas.json`
- `apps/mobile-patient/app.json`
- `apps/mobile-staff/app.json`
- `.gitignore`
- `package.json`
- any existing mobile README or release notes if present

## Task 1: Normalize What The Repo Can Safely Own

Prompt:
Tighten the mobile release config so it reflects real readiness without embedding secrets.

Examples:
- align placeholder fields and comments
- make blocked inputs obvious
- keep app identities and submission expectations consistent with `app.json`

Guardrails:
- do not commit Apple or Google credentials
- do not commit `google-services.json`
- do not pretend actual store submission is runnable without those credentials

## Task 2: Add Mobile Release Readiness Validation

Prompt:
Create the smallest useful validator or checklist surface for both mobile apps.

The validator should detect:
- missing `google-services.json`
- blank App Store Connect submit identifiers
- any other required submission prerequisites discoverable from repo config

Prefer:
- deterministic local checks
- actionable output naming the missing prerequisite
- a reusable script/command rather than ad hoc docs only

## Task 3: Add Secret-Handling Guardrails

Prompt:
Ensure the repo explicitly protects against accidental mobile credential commits and documents the expected handling path.

Examples:
- `.gitignore` additions for common mobile credential artifacts
- clear release checklist entries
- notes on local-only or CI-secret-managed files

</execution>

<verification>
- [ ] Mobile release readiness can be checked without requiring real submission credentials
- [ ] Missing mobile submission prerequisites are called out explicitly
- [ ] Sensitive mobile credential artifacts are protected from accidental commit
- [ ] EAS release setup is clearer after the change than before
</verification>
