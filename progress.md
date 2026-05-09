# v0.16 Patient Engagement & Portal — Progress

## Wave 1 — Parallel Workers

### Worker 1: Backend Schema ✅
- `services/backend/inpatient/migrations/012_patient_portal.up.sql` — 12 tables created
- `services/backend/inpatient/migrations/012_patient_portal.down.sql` — DROP statements
- Tables: portal_registrations, portal_bookings, portal_payments, portal_records, portal_prescription_renewals, portal_lab_notifications, portal_health_timeline, portal_dependents, portal_consents, portal_feedback, portal_health_articles, portal_analytics
- All tenant-scoped with indexes
- `go build ./inpatient/...` ✅
