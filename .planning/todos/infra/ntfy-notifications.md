---
gsd_version: 1.0
area: infra
status: pending
priority: high
created: "2026-03-24T16:40:00+05:30"
due: "2026-03-31"
---

# Deploy ntfy for Patient/Staff Notifications

## Description
Deploy ntfy (self-hosted notification service) on DOKS cluster for:
- Patient appointment reminders
- Staff emergency alerts
- Billing notifications
- Critical system alerts

## Why
- Free and open source
- Self-hosted (data stays in India - DPDP compliant)
- Simple HTTP API
- No dependency on Firebase/OneSignal

## Acceptance Criteria
- [ ] ntfy deployment YAML in `infra/k8s/observability/ntfy.yaml`
- [ ] Persistent volume for message cache
- [ ] Service exposed via ingress (ntfy.khanect.health)
- [ ] Integration with web backend for sending notifications
- [ ] Mobile app subscription handling

## References
- https://docs.ntfy.sh/
- Current infra: DOKS + self-hosted Supabase
