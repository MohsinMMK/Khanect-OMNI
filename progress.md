# Progress

## Status
In Progress — Wave 3A COMPLETE

## Tasks
- [x] Fix services/backend/mobile/migrations/004_patient_rls_policies.up.sql → NO-OP (tables don't exist in mobile DB)
- [x] Fix services/backend/mobile/migrations/004_patient_rls_policies.down.sql → NO-OP
- [x] Create services/backend/rbac/rls_negative_test.go (~100 lines, skipped with BYPASSRLS TODO)

## Files Changed
- services/backend/mobile/migrations/004_patient_rls_policies.up.sql
- services/backend/mobile/migrations/004_patient_rls_policies.down.sql
- services/backend/rbac/rls_negative_test.go

## Notes
- go build ./rbac/... passes
- go test -c ./rbac/... passes
- Migration retained for historical consistency (not dropped)
