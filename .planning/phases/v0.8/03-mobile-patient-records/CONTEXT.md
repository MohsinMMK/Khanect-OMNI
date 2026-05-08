# Phase 03: Mobile Patient Records — Context

> Synthesized from parallel research, local codebase audit, and risk assessment.  
> Date: 2026-05-08 | Milestone: v0.8

---

## Goal

Implement patient-facing clinical record viewing for `apps/mobile-patient` with:
- Vitals history with charts and reference ranges
- Lab results with contextualized bars and disclaimers
- Health timeline (appointments, vitals, labs chronologically)
- Fix critical patient-isolation gaps in backend clinical tables

**Out of scope for this phase:** documents/upload, imaging/DICOM, diagnoses list, medications list, clinical notes. These require additional backend services and will be addressed in Phase 04.

---

## Current State

### Mobile App
| Component | Status | Gap |
|-----------|--------|-----|
| Records tab | ⚠️ Basic | Shows offline mock data only |
| Clinical summary | ⚠️ Partial | tRPC `clinicalSummary` works but limited data |
| Vitals view | ❌ Missing | No backend endpoint, no UI |
| Lab results | ❌ Missing | No backend endpoint, no UI |
| Health timeline | ❌ Missing | No aggregated endpoint, no UI |
| Document upload | ❌ Missing | Route `/records/upload` has no file |

### Backend
| Endpoint | Status | Gap |
|----------|--------|-----|
| `POST /mobile/patients/:id/vitals` | ✅ Staff-only | No patient self-access |
| `GET /mobile/patients/:id/diagnoses` | ✅ Staff-only | No patient self-access |
| `GET /mobile/patients/:id/medications` | ✅ Staff-only | No patient self-access |
| Patient vitals list | ❌ Missing | No endpoint for patient to fetch own vitals |
| Patient lab results | ❌ Missing | No endpoint for patient to fetch own labs |
| Patient timeline | ❌ Missing | No aggregated chronological endpoint |

### Critical Security Gaps
1. **Clinical tables have tenant-only RLS**: `patient_vitals`, `patient_lab_results`, `patient_diagnoses`, `patient_clinical_notes` — no `patient_id` scoping
2. **No patient-facing endpoints**: All clinical record APIs require staff RBAC (`PermRecordView`)
3. **AsyncStorage caches PHI in plaintext**: `contentRepository.ts` stores mock medical records unencrypted

---

## Requirements (REQ-IDs)

### Backend
- **REQ-BE01**: Create `GET /mobile/patients/me/vitals` — returns patient's own vitals history, sorted by recorded_at desc
- **REQ-BE02**: Create `GET /mobile/patients/me/lab-results` — returns patient's own lab results, sorted by resulted_at desc
- **REQ-BE03**: Create `GET /mobile/patients/me/timeline` — returns aggregated chronological events (appointments, vitals, labs) for past 90 days
- **REQ-BE04**: All patient-self endpoints verify `patient_id` from JWT `user_metadata` matches requested resource
- **REQ-BE05**: Add patient-scoped RLS policies to `patient_vitals` and `patient_lab_results`
- **REQ-BE06**: Backend tests for patient isolation on new endpoints

### Vitals View
- **REQ-V01**: List vitals history (BP, pulse, temp, SpO2, respiratory rate)
- **REQ-V02**: Line chart for each vital type with reference range band
- **REQ-V03**: Timeframe selector: D/W/M/3M/6M/Y
- **REQ-V04**: Anomaly markers (shape-coded: circle=normal, triangle=high, square=low)
- **REQ-V05**: Tap data point to see value, date, and reference range
- **REQ-V06**: Offline: show cached vitals with last-synced timestamp

### Lab Results
- **REQ-L01**: List lab results grouped by date
- **REQ-L02**: Contextualized bar showing value relative to reference range
- **REQ-L03**: Show value, unit, reference range as plain text
- **REQ-L04**: Disclaimer: "Reference ranges are general guidelines only. Consult your doctor for interpretation."
- **REQ-L05**: NO automated normal/abnormal color badges (liability risk)
- **REQ-L06**: Offline: show cached lab results with last-synced timestamp

### Health Timeline
- **REQ-T01**: Chronological list of events (appointments, vitals recorded, lab results)
- **REQ-T02**: Event type icon and color
- **REQ-T03**: Filter by event type (All, Appointments, Vitals, Labs)
- **REQ-T04**: Tap event to navigate to detail screen
- **REQ-T05**: Past 90 days default, scroll to load more

### Tests
- **REQ-TEST01**: Backend tests for patient-self endpoints (isolation, data correctness)
- **REQ-TEST02**: Component tests for vitals chart
- **REQ-TEST03**: Component tests for lab results list
- **REQ-TEST04**: Component tests for timeline

---

## Architecture Decisions

1. **Patient-self endpoints**: Create new `GET /mobile/patients/me/*` endpoints in `services/backend/mobile/` that extract `patient_id` from JWT `user_metadata` and query only that patient's records. Reuse existing DB tables.
2. **No staff RBAC for self endpoints**: Patient-self endpoints use JWT patient_id claim instead of `PermRecordView`. Staff access continues via existing endpoints.
3. **Vitals chart**: Use `recharts` (already in web-vite) if tree-shakeable, or lightweight `react-native-chart-kit` if adding dep. Decision: check if `recharts` works in React Native via `react-native-web` compatibility. If not, use simple SVG-based sparkline.
4. **Lab result bars**: Custom React Native components (View with percentage width), no external chart lib needed.
5. **Timeline**: FlatList with section headers by month. No external timeline lib.
6. **Offline cache**: Use `expo-secure-store` for small JSON payloads (vitals list, lab list) instead of unencrypted AsyncStorage. Document migration path.
7. **RLS policies**: Add `patient_vitals_select_own` and `patient_lab_results_select_own` policies via Supabase migration.

---

## External Research Highlights

- Reference range overlays mandatory for clinically meaningful charts
- Anomaly markers must use shape coding, not color alone (WCAG + colorblind)
- 65% of patients underestimate lab urgency even with visual cues → no auto-normal flags
- Horizontal contextualized bars outperform tables for lab results
- Health timelines need deliberate density reduction on mobile (stacked cards)

---

## Risks (Ranked)

| # | Risk | Severity | Mitigation in Plan |
|---|------|----------|-------------------|
| 1 | Clinical tables lack patient-scoped RLS | HIGH | Add RLS policies in Wave 1 (REQ-BE05) |
| 2 | No patient-facing backend endpoints | HIGH | Create `/mobile/patients/me/*` endpoints in Wave 1 (REQ-BE01-03) |
| 3 | PHI cached in plaintext AsyncStorage | HIGH | Move to SecureStore for offline cache (REQ-V06, REQ-L06) |
| 4 | Lab result auto-interpretation liability | MEDIUM | NO normal/abnormal badges; only reference ranges + disclaimer (REQ-L04-05) |
| 5 | Vitals chart outlier handling | MEDIUM | Reference range bands + shape-coded markers (REQ-V02, REQ-V04) |
| 6 | Scope creep (documents, imaging, diagnoses) | LOW | Explicitly out of scope; defer to Phase 04 |

---

## Non-Goals

- Document upload / download / viewer
- DICOM / imaging studies
- Diagnoses list
- Medications list
- Clinical notes
- FHIR conversion
- AI-powered result interpretation
- Wearable data integration

---

## Verification Gate

Before marking complete:
1. Patient can view own vitals history (chart renders, reference ranges visible)
2. Patient can view own lab results (contextualized bars, disclaimer visible)
3. Patient can view health timeline (events chronological, filters work)
4. Patient A cannot access patient B vitals/labs (backend test)
5. RLS policies prevent cross-patient access at database level
6. Offline cache uses encrypted storage
7. All new tests pass
8. `git diff --stat` shows planned files only

---

*Next step: PLAN — create implementation plan with DAG and wave breakdown*
