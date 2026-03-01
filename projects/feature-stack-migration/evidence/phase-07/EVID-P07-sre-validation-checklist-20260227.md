# Supabase Platform Validation Checklist

**Project:** Khanect Omni Health - Hospital Management SaaS  
**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Platform:** Supabase on BLR1 DOKS  
**Document:** EVID-P07-sre-validation-checklist-20260227.md  
**Version:** 1.0  
**Last Updated:** 2026-02-27  
**Validation Date:** _______________  
**Validated By:** _________________  

---

## Executive Summary

This checklist validates the operational readiness of the self-hosted Supabase platform for Khanect Omni Health. All items must be verified before the platform is considered production-ready for healthcare workloads.

**Overall Status:** [ ] PASS / [ ] CONDITIONAL PASS / [ ] FAIL

---

## Section 1: Infrastructure Validation

### 1.1 Cluster Health

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 1.1.1 | All nodes ready | `kubectl get nodes` | All nodes Ready | [ ] | |
| 1.1.2 | Node resource capacity | `kubectl describe nodes` | Sufficient CPU/Mem | [ ] | |
| 1.1.3 | Node taints/tolerations | `kubectl get nodes -o yaml` | DB nodes tainted | [ ] | |
| 1.1.4 | Network connectivity | `ping` between nodes | 0% packet loss | [ ] | |
| 1.1.5 | DNS resolution | `nslookup kubernetes.default` | Resolves | [ ] | |
| 1.1.6 | Storage classes | `kubectl get sc` | Default SC exists | [ ] | |

### 1.2 Network Configuration

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 1.2.1 | Ingress controller | `kubectl get pods -n ingress-nginx` | Running | [ ] | |
| 1.2.2 | Load balancer IP | `kubectl get svc -n ingress-nginx` | External IP assigned | [ ] | |
| 1.2.3 | TLS certificates | `kubectl get certificates` | Ready | [ ] | |
| 1.2.4 | Network policies | `kubectl get netpol -n supabase` | Policies active | [ ] | |
| 1.2.5 | Service mesh (if used) | Check Istio/Linkerd | Healthy | [ ] | N/A if not used |

---

## Section 2: Core Services Validation

### 2.1 PostgreSQL Database

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 2.1.1 | Pod running | `kubectl get pods -l app=supabase-postgres` | 1/1 Running | [ ] | |
| 2.1.2 | Service endpoint | `kubectl get svc supabase-postgres` | ClusterIP assigned | [ ] | |
| 2.1.3 | Accepting connections | `psql -h supabase-postgres -U postgres -c \"SELECT 1\"` | Returns 1 | [ ] | |
| 2.1.4 | Database exists | `\l` in psql | supabase, postgres listed | [ ] | |
| 2.1.5 | Extensions enabled | `SELECT * FROM pg_extension` | pgcrypto, uuid-ossp, etc. | [ ] | |
| 2.1.6 | WAL archiving | `SHOW archive_mode` | on | [ ] | |
| 2.1.7 | Replication status | `SELECT * FROM pg_stat_replication` | Streaming (if replica) | [ ] | |
| 2.1.8 | Vacuum process | `SELECT * FROM pg_stat_activity WHERE query LIKE '%vacuum%'` | Active | [ ] | |
| 2.1.9 | Connection count | `SELECT count(*) FROM pg_stat_activity` | < 70% of max | [ ] | |
| 2.1.10 | Storage usage | `du -sh /var/lib/postgresql/data` | < 75% of limit | [ ] | |

### 2.2 PgBouncer Connection Pooler

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 2.2.1 | Pods running | `kubectl get pods -l app=supabase-pgbouncer` | 2/2 Running | [ ] | |
| 2.2.2 | Service endpoint | `kubectl get svc supabase-pgbouncer` | ClusterIP assigned | [ ] | |
| 2.2.3 | Accepting connections | `psql -h supabase-pgbouncer -p 6543 -U postgres` | Connected | [ ] | |
| 2.2.4 | Pool status | `SHOW POOLS` via psql | Active pools visible | [ ] | |
| 2.2.5 | Stats | `SHOW STATS` via psql | Metrics available | [ ] | |
| 2.2.6 | Config valid | Check configmap | Valid settings | [ ] | |

### 2.3 Auth Service (GoTrue)

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 2.3.1 | Pods running | `kubectl get pods -l app=supabase-auth` | 3/3 Running | [ ] | |
| 2.3.2 | Health endpoint | `curl http://auth:9999/health` | HTTP 200, healthy=true | [ ] | |
| 2.3.3 | DB connectivity | Health response | database_connected=true | [ ] | |
| 2.3.4 | JWT secret set | `kubectl get secret supabase-auth-jwt` | Secret exists | [ ] | |
| 2.3.5 | SMTP configured | Check auth env vars | SMTP settings present | [ ] | |
| 2.3.6 | API responds | `curl http://kong:8000/auth/v1/health` | HTTP 200 via Kong | [ ] | |
| 2.3.7 | Rate limiting | Test auth endpoints | Limits enforced | [ ] | |

### 2.4 Realtime Service

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 2.4.1 | Pods running | `kubectl get pods -l app=supabase-realtime` | 2/2 Running | [ ] | |
| 2.4.2 | Health endpoint | `curl http://realtime:4000/health` | HTTP 200 | [ ] | |
| 2.4.3 | DB pool healthy | Health response | db_pool_status=ok | [ ] | |
| 2.4.4 | Replication slot | `SELECT * FROM pg_replication_slots` | realtime slot active | [ ] | |
| 2.4.5 | WebSocket endpoint | `ws://realtime:4000/socket` | Accepts WS upgrade | [ ] | |
| 2.4.6 | API via Kong | `curl http://kong:8000/realtime/v1` | Routes correctly | [ ] | |

### 2.5 Storage Service

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 2.5.1 | Pods running | `kubectl get pods -l app=supabase-storage` | 2/2 Running | [ ] | |
| 2.5.2 | Health endpoint | `curl http://storage:5000/health` | HTTP 200 | [ ] | |
| 2.5.3 | Status endpoint | `curl http://storage:5000/status` | All services ok | [ ] | |
| 2.5.4 | DB connectivity | Status response | database=ok | [ ] | |
| 2.5.5 | S3 connectivity | Status response | storage=ok | [ ] | |
| 2.5.6 | S3 credentials | `kubectl get secret supabase-storage-s3` | Secret exists | [ ] | |
| 2.5.7 | Buckets exist | Query storage.buckets table | Default buckets | [ ] | |
| 2.5.8 | Upload test | POST to /storage/v1/object | Upload succeeds | [ ] | |
| 2.5.9 | Download test | GET uploaded object | Download succeeds | [ ] | |

### 2.6 Kong API Gateway

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 2.6.1 | Pods running | `kubectl get pods -l app=supabase-kong` | 2/2 Running | [ ] | |
| 2.6.2 | Admin API | `curl http://kong:8001/status` | HTTP 200 | [ ] | |
| 2.6.3 | Proxy endpoint | `curl http://kong:8000` | 404 (no route) | [ ] | |
| 2.6.4 | Auth route | `curl http://kong:8000/auth/v1/health` | Proxies to auth | [ ] | |
| 2.6.5 | REST route | `curl http://kong:8000/rest/v1/` | Proxies to postgREST | [ ] | |
| 2.6.6 | Realtime route | `curl http://kong:8000/realtime/v1` | Proxies to realtime | [ ] | |
| 2.6.7 | Storage route | `curl http://kong:8000/storage/v1/health` | Proxies to storage | [ ] | |
| 2.6.8 | Rate limiting | Check kong config | Plugins configured | [ ] | |
| 2.6.9 | JWT validation | Test with invalid token | 401 returned | [ ] | |

---

## Section 3: Monitoring and Observability

### 3.1 Prometheus

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 3.1.1 | Prometheus running | `kubectl get pods -l app=prometheus` | Running | [ ] | |
| 3.1.2 | UI accessible | `kubectl port-forward svc/prometheus 9090` | UI loads | [ ] | |
| 3.1.3 | Targets up | Check /targets in UI | All green | [ ] | |
| 3.1.4 | Postgres metrics | Query pg_up | Value = 1 | [ ] | |
| 3.1.5 | ServiceMonitors | `kubectl get servicemonitors` | All configured | [ ] | |
| 3.1.6 | Data retention | Check config | 15 days minimum | [ ] | |

### 3.2 Alertmanager

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 3.2.1 | Alertmanager running | `kubectl get pods -l app=alertmanager` | Running | [ ] | |
| 3.2.2 | Config valid | `kubectl get secret alertmanager` | Secret exists | [ ] | |
| 3.2.3 | PrometheusRules | `kubectl get prometheusrules` | Rules loaded | [ ] | |
| 3.2.4 | Alert routing | Check config | Routes defined | [ ] | |
| 3.2.5 | Notification channels | Test alert | Notification received | [ ] | |

### 3.3 Grafana

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 3.3.1 | Grafana running | `kubectl get pods -l app=grafana` | Running | [ ] | |
| 3.3.2 | UI accessible | Browse to Grafana URL | Login page loads | [ ] | |
| 3.3.3 | Data source | Check datasources | Prometheus connected | [ ] | |
| 3.3.4 | Dashboards | Check dashboards | Supabase overview exists | [ ] | |
| 3.3.5 | Alerts panel | Check alerting | Alerts visible | [ ] | |
| 3.3.6 | Dashboards ConfigMap | `kubectl get cm -l grafana_dashboard=1` | Dashboards present | [ ] | |

### 3.4 Kuberhealthy

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 3.4.1 | Kuberhealthy running | `kubectl get pods -n kuberhealthy` | Running | [ ] | |
| 3.4.2 | Checks defined | `kubectl get khcheck -n kuberhealthy` | All checks present | [ ] | |
| 3.4.3 | Postgres check | `kubectl get khcheck supabase-postgres-health` | Check passing | [ ] | |
| 3.4.4 | Auth check | `kubectl get khcheck supabase-auth-health` | Check passing | [ ] | |
| 3.4.5 | Realtime check | `kubectl get khcheck supabase-realtime-health` | Check passing | [ ] | |
| 3.4.6 | Storage check | `kubectl get khcheck supabase-storage-health` | Check passing | [ ] | |
| 3.4.7 | Kong check | `kubectl get khcheck supabase-kong-health` | Check passing | [ ] | |
| 3.4.8 | E2E check | `kubectl get khcheck supabase-e2e-api-health` | Check passing | [ ] | |

### 3.5 Metrics Flow Verification

| # | Check Item | Query | Expected Result | Status | Notes |
|---|------------|-------|-----------------|--------|-------|
| 3.5.1 | Postgres up | `pg_up{job=\"supabase-postgres\"}` | 1 | [ ] | |
| 3.5.2 | Connection count | `pg_stat_activity_count` | Values present | [ ] | |
| 3.5.3 | Auth up | `up{job=\"supabase-auth\"}` | 1 | [ ] | |
| 3.5.4 | Realtime up | `up{job=\"supabase-realtime\"}` | 1 | [ ] | |
| 3.5.5 | Storage up | `up{job=\"supabase-storage\"}` | 1 | [ ] | |
| 3.5.6 | Kong up | `up{job=\"supabase-kong\"}` | 1 | [ ] | |
| 3.5.7 | Alerts firing | `ALERTS{alertstate=\"firing\"}` | 0 or expected | [ ] | |

---

## Section 4: Security and Compliance

### 4.1 Network Security

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 4.1.1 | Network policies active | `kubectl get netpol -n supabase` | Policies exist | [ ] | |
| 4.1.2 | Postgres not exposed | `kubectl get svc supabase-postgres` | Type=ClusterIP | [ ] | |
| 4.1.3 | PgBouncer not exposed | `kubectl get svc supabase-pgbouncer` | Type=ClusterIP | [ ] | |
| 4.1.4 | TLS on ingress | `curl -v https://api.khanect.health` | TLS 1.2+ | [ ] | |
| 4.1.5 | Certificate valid | Check cert expiry | > 30 days | [ ] | |

### 4.2 Authentication and Authorization

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 4.2.1 | JWT validation | Test with/without token | Proper enforcement | [ ] | |
| 4.2.2 | Service accounts | `kubectl get sa -n supabase` | Minimal privileges | [ ] | |
| 4.2.3 | RBAC policies | `kubectl get roles,rolebindings -n supabase` | Defined | [ ] | |
| 4.2.4 | Secrets encrypted | Check etcd encryption | Encryption enabled | [ ] | |
| 4.2.5 | API keys rotated | Check key age | < 90 days | [ ] | |

### 4.3 Database Security

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 4.3.1 | RLS enabled | `\d+ table_name` | RLS enabled on tables | [ ] | |
| 4.3.2 | SSL required | `SHOW ssl` | on | [ ] | |
| 4.3.3 | Superuser restricted | Check pg_authid | No unauthorized | [ ] | |
| 4.3.4 | Audit logging | `SHOW log_connections` | on | [ ] | |
| 4.3.5 | pgaudit installed | `SELECT * FROM pg_extension WHERE extname='pgaudit'` | Row exists | [ ] | |

---

## Section 5: Backup and Recovery

### 5.1 Backup Configuration

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 5.1.1 | Backup jobs exist | `kubectl get cronjobs` | backup jobs present | [ ] | |
| 5.1.2 | Full backup schedule | Check CronJob | Daily at 02:00 | [ ] | |
| 5.1.3 | WAL archiving | `SHOW archive_command` | Configured | [ ] | |
| 5.1.4 | Backup storage | Check backup PVC/S3 | Accessible | [ ] | |
| 5.1.5 | Backup encryption | Check backup files | Encrypted | [ ] | |
| 5.1.6 | Retention policy | Check retention | 30 days minimum | [ ] | |

### 5.2 Recovery Testing

| # | Check Item | Command/Method | Expected Result | Status | Notes |
|---|------------|----------------|-----------------|--------|-------|
| 5.2.1 | Backup integrity | `pg_verifybackup` | Valid | [ ] | |
| 5.2.2 | Point-in-time recovery | Test PITR | Successful | [ ] | |
| 5.2.3 | Restore procedure | Documented | Exists | [ ] | |
| 5.2.4 | RTO defined | Check SLA | Documented | [ ] | |
| 5.2.5 | RPO defined | Check SLA | Documented | [ ] | |

---

## Section 6: Performance Validation

### 6.1 Load Testing Results

| # | Test Scenario | Target | Result | Status | Notes |
|---|---------------|--------|--------|--------|-------|
| 6.1.1 | Auth login (100 req/s) | < 200ms p95 | _____ | [ ] | |
| 6.1.2 | REST API read (500 req/s) | < 100ms p95 | _____ | [ ] | |
| 6.1.3 | REST API write (100 req/s) | < 300ms p95 | _____ | [ ] | |
| 6.1.4 | Storage upload (10 req/s) | < 2s p95 | _____ | [ ] | |
| 6.1.5 | WebSocket connections | 1000 concurrent | _____ | [ ] | |
| 6.1.6 | Realtime broadcasts | 100 msg/sec | _____ | [ ] | |

### 6.2 Stress Testing Results

| # | Test Scenario | Target | Result | Status | Notes |
|---|---------------|--------|--------|--------|-------|
| 6.2.1 | Connection limit | 100 connections | _____ | [ ] | |
| 6.2.2 | Concurrent users | 500 users | _____ | [ ] | |
| 6.2.3 | Large query result | 10000 rows | _____ | [ ] | |
| 6.2.4 | Large file upload | 100MB file | _____ | [ ] | |

---

## Section 7: Documentation and Runbooks

| # | Item | Status | Location |
|---|------|--------|----------|
| 7.1 | Architecture diagram | [ ] | `.planning/phase-07/architecture.md` |
| 7.2 | Operations runbook | [ ] | `EVID-P07-sre-runbook-supabase-ops-20260227.md` |
| 7.3 | Capacity planning guide | [ ] | `EVID-P07-sre-capacity-planning-20260227.md` |
| 7.4 | Monitoring manifests | [ ] | `EVID-P07-sre-monitoring-supabase-20260227.yaml` |
| 7.5 | Health probe manifests | [ ] | `EVID-P07-sre-health-probes-20260227.yaml` |
| 7.6 | Disaster recovery plan | [ ] | `docs/dr-plan.md` |
| 7.7 | Security incident response | [ ] | `docs/security-incident-response.md` |
| 7.8 | On-call rotation | [ ] | PagerDuty/Opsgenie configured |

---

## Section 8: Sign-off

### Validation Results

| Category | Items Checked | Items Passed | Status |
|----------|---------------|--------------|--------|
| Infrastructure | 11 | ___ | _____ |
| Core Services | 40 | ___ | _____ |
| Monitoring | 23 | ___ | _____ |
| Security | 14 | ___ | _____ |
| Backup/Recovery | 8 | ___ | _____ |
| Performance | 10 | ___ | _____ |
| Documentation | 8 | ___ | _____ |
| **TOTAL** | **114** | **___** | **_____** |

### Required Approvals

| Role | Name | Signature | Date |
|------|------|-----------|------|
| SRE Engineer | _________________ | _________________ | _______ |
| Platform Lead | _________________ | _________________ | _______ |
| Security Lead | _________________ | _________________ | _______ |
| Compliance Officer | _________________ | _________________ | _______ |

### Final Determination

- [ ] **APPROVED FOR PRODUCTION** - All critical checks passed
- [ ] **APPROVED WITH CONDITIONS** - Minor issues documented below
- [ ] **NOT APPROVED** - Critical issues must be resolved

### Conditions or Exceptions

```
[Document any conditions for approval or exceptions to requirements]

1. 
2. 
3. 

```

### Remediation Items (if any)

| # | Item | Severity | Owner | Due Date | Status |
|---|------|----------|-------|----------|--------|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |

---

## Appendix: Quick Validation Commands

```bash
# All-in-one health check script
#!/bin/bash
echo "=== Supabase Platform Validation ==="
echo ""

echo "[1] Checking cluster..."
kubectl get nodes

echo "[2] Checking supabase namespace..."
kubectl get pods -n supabase

echo "[3] Checking services..."
kubectl get svc -n supabase

echo "[4] Checking postgres..."
kubectl exec -it svc/supabase-postgres -n supabase -- psql -U postgres -c "SELECT version();"

echo "[5] Checking auth..."
curl -s http://supabase-auth.supabase.svc.cluster.local:9999/health | jq .

echo "[6] Checking realtime..."
curl -s http://supabase-realtime.supabase.svc.cluster.local:4000/health | jq .

echo "[7] Checking storage..."
curl -s http://supabase-storage.supabase.svc.cluster.local:5000/health | jq .

echo "[8] Checking kong..."
curl -s http://supabase-kong.supabase.svc.cluster.local:8001/status | jq .

echo "[9] Checking monitoring..."
kubectl get servicemonitors -n supabase

echo "[10] Checking alerts..."
kubectl get prometheusrules -n monitoring

echo ""
echo "=== Validation Complete ==="
```

---

**Document Control:**
- Version: 1.0
- Next Review: 2026-03-27
- Owner: SRE Team
- Distribution: Platform Team, Security Team, Compliance Team
