---
phase: "02"
status: approved
created: "2026-04-15"
---

# Phase 02 UI Design Contract

## Document Upload Dialog

- Reuse existing `UploadDocumentDialog` modal structure (Dialog + DialogContent + form)
- Add a file input row below the document name field
- Show selected file name and size after selection
- Primary action: "Upload document" (keeps existing button styling)
- Error state: inline text below file input for oversized or invalid type

## Video Call Dialog

- Open as a Dialog/Sheet overlay (not a full page route)
- Reuse `PreJoin` component for microphone/camera permission check
- Reuse `ActiveCall` component with `videoEnabled: true`
- Reuse `CallControls` for mute/end-call actions
- Dialog header shows "Video call with {patientName}"
- Close/end call returns to patient workspace

## Quick Action Button

- Add "Video call" button to `PatientQuickActions`
- Use Phosphor `VideoCamera` icon
- Button style matches existing quick-action cards (outline variant, full width)

## Document List

- In patient workspace Summary tab or Documents section
- Show document cards with: name, type badge, upload date, download link
- Download link opens signed URL in new tab
