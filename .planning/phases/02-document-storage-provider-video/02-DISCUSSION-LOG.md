# Phase 02: Document Storage & Provider Video - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-15
**Phase:** 02-document-storage-provider-video
**Areas discussed:** Document Storage, Provider Video Calls
**Mode:** auto (no interactive discussion — decisions inferred from codebase and project conventions)

---

## Document Storage

| Option | Description | Selected |
|--------|-------------|----------|
| Direct browser-to-Supabase Storage | Upload from browser using Supabase JS client | |
| Server-function mediated upload | Upload through TanStack Start server function, backend calls storage | ✓ |
| Reuse claim-documents bucket | Store patient docs in existing bucket | |
| New patient-documents bucket | Dedicated bucket for patient documents | ✓ |

**Decision:** Server-function mediated upload to a new `patient-documents` bucket.
**Rationale:** Consistent with existing invoice/claim patterns. Preserves tenant isolation, enables authorization middleware, and ensures audit logging.

---

## Provider Video Calls

| Option | Description | Selected |
|--------|-------------|----------|
| New "Video" tab in workspace | Permanent tab alongside Summary, Clinical, etc. | |
| Quick action button | Button in PatientQuickActions to open video call dialog | ✓ |
| Custom video components | Build new LiveKit video-specific UI | |
| Reuse existing voice components | Enable video in PreJoin/ActiveCall/CallControls | ✓ |

**Decision:** Quick action button that reuses existing LiveKit components with `videoEnabled: true`.
**Rationale:** Minimizes new code, leverages tested voice infrastructure, and keeps the workspace action-oriented.

---

## Claude's Discretion

- Loading states and error handling for file upload — follow existing dialog patterns.
- Exact styling of the video call button — match existing quick-action card style.

## Deferred Ideas

- Patient-initiated video calls
- Automatic call recording with cloud storage
- OCR/indexing of uploaded documents
- Bulk document upload
