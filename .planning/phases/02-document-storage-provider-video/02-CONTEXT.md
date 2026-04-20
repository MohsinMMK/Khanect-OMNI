---
phase: "02"
name: document-storage-provider-video
status: ready-for-planning
gathered: "2026-04-15"
---

# Phase 02: Document Storage & Provider Video - Context

**Gathered:** 2026-04-15
**Status:** Ready for planning

<domain>
## Phase Boundary

This phase delivers two capabilities:
1. **Real document storage for patient records** — Replace the metadata-only document upload with actual file upload to Supabase Storage, signed URL retrieval, and audit logging.
2. **LiveKit video calling in the provider workspace** — Enable providers to initiate video calls with patients directly from the patient workspace.

Scope is limited to:
- Patient document upload/download (not claim/invoice documents, which already exist)
- Provider-initiated video calls from the patient workspace (not patient-initiated)
- Basic call UI using existing LiveKit infrastructure

</domain>

<decisions>
## Implementation Decisions

### Document Storage
- **D-01:** Use a dedicated Supabase Storage bucket `patient-documents` (do not reuse `claim-documents` or `invoice-pdfs`).
- **D-02:** Upload flow goes through TanStack Start server functions (not direct browser-to-storage). This preserves tenant isolation, enables authorization middleware, and ensures `data_write` audit logging.
- **D-03:** Storage path format: `{tenantId}/{patientId}/{documentId}-{filename}`. This keeps tenant isolation at the object path level.
- **D-04:** Signed URLs expire after 1 hour (3600s), matching the existing invoice/claim pattern.
- **D-05:** File size limit: 10MB per file. Allowed types: PDF, images (JPEG, PNG), and common medical document formats.
- **D-06:** Update the existing `UploadDocumentDialog` to include an actual `<input type="file">` and wire it to the new server function.

### Provider Video Calls
- **D-07:** Video calls are initiated via a quick-action button in the patient workspace (not a permanent tab). This aligns with the action-oriented UX of the workspace.
- **D-08:** Reuse existing LiveKit components (`PreJoin`, `ActiveCall`, `CallControls`) with `videoEnabled: true`. Minimize new component creation.
- **D-09:** Create a `VideoCallDialog` or `VideoCallSheet` that opens over the patient workspace, using the existing `useLiveKit` hook.
- **D-10:** Room naming convention: `video:{tenantId}:{providerUserId}:{patientId}:{timestamp}` to ensure uniqueness and auditability.
- **D-11:** DPDP consent gate: Before joining, check patient consent for video recording (if recording is enabled). For Phase 02, recording is out of scope — only live calls. Still log the call start/end as audit events.
- **D-12:** Only providers can initiate video calls. Patients receive the room link (to be delivered out-of-band in a future phase).

### Claude's Discretion
- Loading states and error handling for file upload — follow existing dialog patterns.
- Exact styling of the video call button — match existing quick-action card style.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Document Storage
- `apps/web-vite/app/components/patient/modals/UploadDocumentDialog.tsx` — Existing metadata-only upload dialog
- `services/backend/billing/invoice.go` — Existing `UploadFile` / `CreateSignedURL` storage pattern
- `services/backend/billing/claim.go` — Existing claim document upload with audit logging
- `AGENTS.md` — Security rules (tenant isolation, audit logging, never bypass RLS)

### Video Calling
- `apps/web-vite/app/routes/_authenticated.voice.index.lazy.tsx` — Existing voice call page using LiveKit
- `apps/web-vite/app/lib/livekit/useLiveKit.ts` — Existing LiveKit hook
- `apps/web-vite/app/lib/server-fns/livekit.ts` — Existing token server functions
- `apps/web-vite/app/components/voice/PreJoin.tsx` — Pre-join component
- `apps/web-vite/app/components/voice/ActiveCall.tsx` — Active call component
- `apps/web-vite/app/components/voice/CallControls.tsx` — Call controls

### Workspace Integration
- `apps/web-vite/app/components/patient/workspace/PatientWorkspace.tsx` — Patient workspace where video button will be added
- `apps/web-vite/app/components/patient/workspace/PatientQuickActions.tsx` — Quick actions card

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `useLiveKit` hook already handles token fetching, connection state, and call lifecycle.
- `PatientQuickActions` component already renders action buttons; add a "Video call" button here.
- `UploadDocumentDialog` already has form structure; extend with a file input.
- Storage interface (`UploadFile`, `CreateSignedURL`) already exists in backend services.

### Established Patterns
- Server functions use `[jwtInterceptorMiddleware, tenantFunctionMiddleware]` chain.
- Mutations use `useMutation` from TanStack Query with `toast` success/error feedback.
- Audit logging uses `logAuditEvent` with action `"data_write"`.

### Integration Points
- Patient workspace right sidebar (`PatientQuickActions`) for video call entry point.
- Patient workspace modal layer for `UploadDocumentDialog` (already integrated).
- Backend patient service (or new server function) for document storage operations.
- LiveKit backend API at `/agent/livekit/token` for token generation.

</code_context>

<specifics>
## Specific Ideas

- Video call button should be prominent in quick actions but not primary (Record vitals and New note are higher frequency).
- Document upload should show a preview/thumbnail for images and PDFs after upload.
- Both features must enforce tenant isolation and emit audit events.

</specifics>

<deferred>
## Deferred Ideas

- Patient-initiated video calls — belongs in patient mobile app phase.
- Automatic call recording with cloud storage — requires consent management UI first.
- OCR/indexing of uploaded documents — belongs in AI operations phase.
- Bulk document upload — nice-to-have, defer until requested.

</deferred>

---

*Phase: 02-document-storage-provider-video*
*Context gathered: 2026-04-15*
