---
status: testing
phase: 02-document-storage-provider-video
source:
  - 02-SUMMARY-01.md
  - 02-SUMMARY-02.md
  - 02-SUMMARY-03.md
started: "2026-04-15T09:55:00.000Z"
updated: "2026-04-15T09:55:00.000Z"
---

## Current Test

number: 1
name: Document upload dialog
expected: |
  From the provider patient workspace, clicking "Upload document" opens a dialog with:
  - Name field
  - Type dropdown
  - File input (accepts PDF/JPG/PNG)
  - Notes field
  Selecting a file <= 10MB converts it to base64 and uploads it with the document metadata.
awaiting: user response

## Tests

### 1. Document upload dialog
expected: UploadDocumentDialog opens with file input; valid files upload and appear in the documents list
result: pending

### 2. Document download via signed URL
expected: In the Summary tab Documents card, clicking "Download" on a document opens a signed URL in a new tab
result: pending

### 3. Provider video call initiation
expected: Clicking "Start video" in the patient workspace opens a video call dialog with the patient name; the dialog connects to LiveKit and shows the video conference UI
result: pending

### 4. Audit logging for video call
expected: Starting and ending a video call creates audit log entries visible in the system (or verifiable in the server function code)
result: pending

## Summary

total: 4
passed: 0
issues: 0
skipped: 0
blocked: 0
