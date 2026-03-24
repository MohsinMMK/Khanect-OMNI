---
gsd_version: 1.0
area: infra
status: pending
priority: medium
created: "2026-03-24T16:40:00+05:30"
due: "2026-04-15"
---

# Implement KEDA for Cost Optimization

## Description
Deploy KEDA (Kubernetes Event-Driven Autoscaling) to optimize costs:
- Scale backend pods to zero during low traffic
- Scale based on PostgreSQL connection count
- Reduce DOKS node count during off-hours

## Why
- 40-60% cost reduction potential
- Hospital has peak hours (9-6) and quiet hours
- Currently running 3+ nodes 24/7

## Acceptance Criteria
- [ ] KEDA installed on DOKS cluster
- [ ] ScaledObject for Encore backend deployment
- [ ] PostgreSQL scaler configuration
- [ ] Cron scaler for business hours scaling
- [ ] Cost monitoring dashboard

## Expected Savings
- Current: ~$200-300/month for cluster
- Target: ~$100-150/month with autoscaling

## References
- https://keda.sh/
- Current: Static 3-node DOKS cluster
