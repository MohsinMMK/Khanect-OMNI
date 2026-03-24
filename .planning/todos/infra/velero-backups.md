---
gsd_version: 1.0
area: infra
status: pending
priority: high
created: "2026-03-24T16:40:00+05:30"
due: "2026-03-28"
---

# Setup Velero for Automated Backups

## Description
Implement Velero backup solution for:
- CloudNativePG databases (patient data, critical)
- Kubernetes cluster state
- DO Spaces as backup target

## Why
- Hospital data compliance requirement
- Disaster recovery capability
- Automated daily backups
- Point-in-time recovery

## Acceptance Criteria
- [ ] Velero installed on DOKS cluster
- [ ] DO Spaces bucket configured as backup target
- [ ] Scheduled backups for all 9 CloudNativePG databases
- [ ] Backup verification/restore testing
- [ ] Alerting for backup failures

## References
- https://cloudnative-pg.io/documentation/1.22/backup_recovery/
- https://velero.io/docs/
- Current: CloudNativePG running on DOKS
