# Progress Log

## v0.33 Cardiology — API Worker

### Task
Create v0.33 Cardiology API: migration, types, and 12 list endpoints.

### Files Created
- `services/backend/inpatient/migrations/032_cardiology.up.sql` — 12 tables with RLS, triggers, indexes
- `services/backend/inpatient/migrations/032_cardiology.down.sql` — cleanup
- `services/backend/inpatient/types_cardiology.go` — 12 structs + response wrappers
- `services/backend/inpatient/api_cardiology.go` — 12 list endpoints

### Tables
1. cardiology_ecg
2. cardiology_echo
3. cardiology_stress_tests
4. cardiology_cath_lab
5. cardiology_angiography
6. cardiology_pacemaker
7. cardiology_rehab
8. cardiology_catheterization
9. cardiology_holter
10. cardiology_surgery
11. cardiology_heart_failure
12. cardiology_arrhythmia

### Endpoints
- GET /inpatient/cardiology-ecg
- GET /inpatient/cardiology-echo
- GET /inpatient/cardiology-stress-tests
- GET /inpatient/cardiology-cath-lab
- GET /inpatient/cardiology-angiography
- GET /inpatient/cardiology-pacemaker
- GET /inpatient/cardiology-rehab
- GET /inpatient/cardiology-catheterization
- GET /inpatient/cardiology-holter
- GET /inpatient/cardiology-surgery
- GET /inpatient/cardiology-heart-failure
- GET /inpatient/cardiology-arrhythmia

### Frontend
- 12 lazy route shells under `/cardiology/*`
- Auth types: `cardiology.read`, `cardiology.write`
- OpenFGA tuples for cardiology domain

### Validation
- `go build ./...` ✅ clean
- `encore check --tests` ✅ clean
- `tsc --noEmit` ✅ clean
- `vp lint` ✅ 0 errors, 846 files

### Status
COMPLETE.
