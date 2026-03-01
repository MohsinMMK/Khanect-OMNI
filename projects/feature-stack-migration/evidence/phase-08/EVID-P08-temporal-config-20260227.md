# Temporal Server Configuration

> **Phase 08: Redis And Temporal Workflow Platform**  
> **Date:** 2026-02-27  
> **Version:** Temporal 1.22+  
> **Target:** BLR1 DOKS Cluster  
> **Namespace:** temporal  
> **Persistence:** Supabase Postgres (Phase 07)

---

## Table of Contents

1. [Overview](#overview)
2. [Persistence Configuration](#persistence-configuration)
3. [Visibility Store](#visibility-store)
4. [Archival Configuration](#archival-configuration)
5. [Retention Policies](#retention-policies)
6. [Dynamic Configuration](#dynamic-configuration)
7. [Metrics and Tracing](#metrics-and-tracing)
8. [Healthcare-Specific Settings](#healthcare-specific-settings)

---

## Overview

This document defines the complete Temporal Server configuration for the Khanect Omni Health workflow platform. The configuration prioritizes **healthcare workflow durability**, **HIPAA compliance**, and **production reliability**.

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Postgres for Persistence** | Reuse existing Supabase infrastructure from Phase 07 |
| **Postgres for Visibility** | Simpler ops, single database to manage |
| **File-based Archival (initial)** | Quick start; migrate to S3/Spaces for production |
| **512 History Shards** | Balanced for expected 10K concurrent workflows |
| **OIDC Authentication** | Single sign-on with existing identity provider |

---

## Persistence Configuration

### Primary Persistence Store

The primary store maintains workflow execution state, event history, and task queues.

```yaml
# persistence.defaultStore: default
# datastores.default.sql configuration

pluginName: "postgres"
databaseName: "temporal_persistence"
connectAddr: "${SUPABASE_DB_HOST}:5432"
connectProtocol: "tcp"
user: "temporal"
maxConns: 20
maxIdleConns: 10
maxConnLifetime: "1h"
```

#### Connection Pool Settings

| Setting | Value | Rationale |
|---------|-------|-----------|
| maxConns | 20 | Per-service pool; 4 services = 80 total connections |
| maxIdleConns | 10 | 50% of max to handle bursts |
| maxConnLifetime | 1h | Prevent stale connections |
| connectTimeout | 10s (default) | Fail fast on connectivity issues |

#### TLS Configuration

```yaml
tls:
  enabled: true
  enableHostVerification: true
  serverName: "${SUPABASE_DB_HOST}"
  # CA certificate from Supabase in temporal-tls-certs secret
```

### Visibility Store

The visibility store powers workflow search, list operations, and the Web UI.

```yaml
# persistence.visibilityStore: visibility
# datastores.visibility.sql configuration

pluginName: "postgres"
databaseName: "temporal_visibility"
connectAddr: "${SUPABASE_DB_HOST}:5432"
maxConns: 10
maxIdleConns: 5
```

### Database Schema Initialization

```bash
# Automated via init container in deployment
# Schema files: /etc/temporal/schema/postgresql/v12/

# Manual initialization (if needed):
temporal-sql-tool setup-schema -v 0.0
temporal-sql-tool update-schema -d /etc/temporal/schema/postgresql/v12/temporal/versioned

# Visibility schema
temporal-sql-tool --db temporal_visibility setup-schema -v 0.0
temporal-sql-tool --db temporal_visibility update-schema -d /etc/temporal/schema/postgresql/v12/visibility/versioned
```

---

## Visibility Store

### Postgres vs Elasticsearch

| Aspect | Postgres | Elasticsearch |
|--------|----------|---------------|
| **Setup Complexity** | Low (already configured) | Medium (additional cluster) |
| **Search Performance** | Good for <1M workflows | Excellent for >10M workflows |
| **Query Flexibility** | Limited (LIKE, simple filters) | Full-text search, aggregations |
| **Operational Overhead** | Minimal | Requires cluster management |
| **Cost** | Included in Supabase | Additional compute/storage |
| **Compliance** | HIPAA-aligned via Supabase | Requires additional configuration |

### Current Configuration: Postgres

```yaml
persistence:
  visibilityStore: visibility
  datastores:
    visibility:
      sql:
        pluginName: "postgres"
        databaseName: "temporal_visibility"
```

### Migration Path to Elasticsearch

When workflow volume exceeds 1M active executions:

1. Deploy Elasticsearch cluster in `data` namespace
2. Update `persistence.datastores.visibility` to use Elasticsearch plugin
3. Enable dual-write for migration period
4. Switch to Elasticsearch for reads

```yaml
# Future Elasticsearch configuration
persistence:
  datastores:
    visibility:
      elasticsearch:
        version: "v7"
        url:
          scheme: "https"
          host: "elasticsearch.data.svc.cluster.local:9200"
        username: "temporal"
        password: "${ES_PASSWORD}"
        indices:
          visibility: "temporal_visibility_v1_dev"
```

### Search Attributes

Custom search attributes for healthcare workflows:

```yaml
# Dynamic config: system.addSearchAttribute
patientId: "Keyword"           # Patient identifier
appointmentId: "Keyword"       # Appointment reference
hospitalId: "Keyword"          # Multi-tenant isolation
department: "Keyword"          # Department/ward
priority: "Keyword"            # Urgent, Normal, Low
workflowCategory: "Keyword"    # Billing, Clinical, Admin
createdBy: "Keyword"           # Actor who started workflow
approvedBy: "Keyword"          # Approval actor
scheduledTime: "Datetime"      # Scheduled execution time
completedTime: "Datetime"      # Completion timestamp
amount: "Double"               # For billing workflows
status: "Keyword"              # Workflow status override
```

---

## Archival Configuration

### Overview

Archival stores closed workflow histories for compliance and audit purposes. Required for HIPAA audit trails.

### Current Configuration: File-based (Initial)

```yaml
archival:
  history:
    state: "enabled"
    enableRead: true
    provider:
      filestore:
        fileMode: "0666"
        dirMode: "0766"
  visibility:
    state: "enabled"
    enableRead: true
    provider:
      filestore:
        fileMode: "0666"
        dirMode: "0766"

namespaceDefaults:
  archival:
    history:
      state: "enabled"
      URI: "file:///tmp/temporal_archival/development"
    visibility:
      state: "enabled"
      URI: "file:///tmp/temporal_archival/visibility"
```

### Production Configuration: DigitalOcean Spaces (S3)

```yaml
# To be configured for production
archival:
  history:
    state: "enabled"
    enableRead: true
    provider:
      s3store:
        region: "blr1"
        endpoint: "https://khanect-temporal.blr1.digitaloceanspaces.com"
        s3ForcePathStyle: false
  visibility:
    state: "enabled"
    enableRead: true
    provider:
      s3store:
        region: "blr1"
        endpoint: "https://khanect-temporal.blr1.digitaloceanspaces.com"

namespaceDefaults:
  archival:
    history:
      state: "enabled"
      URI: "s3://khanect-temporal-archival/history"
    visibility:
      state: "enabled"
      URI: "s3://khanect-temporal-archival/visibility"
```

### Archival Policies

| Workflow Type | Archival Delay | Retention |
|--------------|----------------|-----------|
| Patient Billing | 30 days after close | 7 years (HIPAA) |
| Clinical Orders | 30 days after close | 7 years (HIPAA) |
| Appointment Booking | 7 days after close | 3 years |
| Administrative | 3 days after close | 1 year |

---

## Retention Policies

### Namespace-Level Retention

Retention periods determine how long workflow histories are kept before archival/deletion.

```yaml
# Default retention (via dynamic config)
history.defaultWorkflowExecutionRetentionPeriod:
  - value: "72h"  # 3 days
    constraints: {}
```

### Per-Namespace Configuration

| Namespace | Retention | Use Case |
|-----------|-----------|----------|
| `default` | 3 days | Development, testing |
| `staging` | 7 days | Pre-production validation |
| `production` | 30 days | Production workloads |
| `production-hipaa` | 90 days | PHI-sensitive workflows |

### Setting Retention via tctl

```bash
# Set namespace retention
tctl --namespace production namespace update --retention 30

# Register new namespace with specific retention
tctl --namespace production-hipaa namespace register --retention 90

# View current retention
tctl --namespace production namespace describe
```

### Programmatic Retention (Go SDK)

```go
import (
    "go.temporal.io/sdk/client"
    "go.temporal.io/sdk/workflow"
)

// Start workflow with custom retention
c, _ := client.Dial(client.Options{
    Namespace: "production",
})
defer c.Close()

// Retention is set at namespace level, not per-workflow
// Use separate namespaces for different retention requirements
```

---

## Dynamic Configuration

### Overview

Dynamic configuration allows runtime parameter changes without server restart. Configured via ConfigMap `temporal-server-config` with `development-dynamic.yaml`.

### Frontend Service Limits

```yaml
# Rate limiting
frontend.rps: 2400                    # Global RPS limit
frontend.namespaceRPS: 2400            # Per-namespace RPS
frontend.namespaceCount: 1200          # Namespace operations/sec
frontend.namespaceSignalWithStartRPS: 400

# Visibility limits
frontend.maxNamespaceVisibilityPageSize: 10000
frontend.visibilityRPS: 300
frontend.esIndexRPS: 100

# Payload limits
frontend.historyMaxPageSize: 256       # Max events per page
frontend.historyCountLimit: 200 * 1024 // 200KB
frontend.historySizeLimit: 200 * 1024  // 200KB
```

### History Service Settings

```yaml
history.rps: 3000
history.persistenceMaxQPS: 9000
history.persistenceGlobalMaxQPS: 15000

# Shard management
history.transferProcessorCompleteTransferFailureRetryInterval: "5s"
history.timerProcessorCompleteTimerFailureRetryInterval: "2s"

# Replication (for multi-cluster)
history.replicationTaskProcessorErrorRetryMaxAttempts: 10
history.replicationTaskProcessorErrorRetryWait: "500ms"
```

### Matching Service Settings

```yaml
matching.rps: 2400
matching.persistenceMaxQPS: 3000

# Task queue partitioning
matching.numTaskqueueReadPartitions: 4
matching.numTaskqueueWritePartitions: 4
matching.numHistoryReadPartitions: 4
matching.numHistoryWritePartitions: 4

# Backlog management
matching.longPollExpirationInterval: "60s"
matching.maxTaskBatchSize: 100
```

### Worker Service Settings

```yaml
worker.persistenceMaxQPS: 500
worker.throttledLogRPS: 20

# Background processing
worker.ScannerMaxConcurrentActivityExecutionSize: 10
worker.ScannerHistoryMaxPageSize: 512
```

### Updating Dynamic Config

```bash
# Config is polled every 60s (pollInterval)
# Update ConfigMap and changes apply automatically

kubectl patch configmap temporal-server-config \
  -n temporal \
  --type merge \
  -p '{"data":{"development-dynamic.yaml":"<updated yaml>"}}'
```

---

## Metrics and Tracing

### Prometheus Metrics

```yaml
# Global metrics configuration
global:
  metrics:
    prometheus:
      framework: "tally"
      listenAddress: "0.0.0.0:8000"
      handlerPath: "/metrics"
      timerType: "histogram"
      listenNetwork: "tcp"
```

#### Key Metrics Exposed

| Metric | Type | Description |
|--------|------|-------------|
| `temporal_requests` | Counter | Total requests by operation |
| `temporal_errors` | Counter | Error count by type |
| `temporal_latency` | Histogram | Operation latency |
| `temporal_workflow_active` | Gauge | Active workflow count |
| `temporal_task_latency` | Histogram | Task processing latency |
| `temporal_persistence_requests` | Counter | DB operation count |
| `temporal_persistence_latency` | Histogram | DB operation latency |

#### Prometheus ServiceMonitor

```yaml
apiVersion: monitoring.coreos.com/v1
kind: ServiceMonitor
metadata:
  name: temporal
  namespace: temporal
spec:
  selector:
    matchLabels:
      app.kubernetes.io/name: temporal
  endpoints:
    - port: metrics
      interval: 15s
      path: /metrics
```

### OpenTelemetry Tracing

```yaml
# Tracing configuration (to be added)
tracing:
  enabled: true
  exporter:
    otlp:
      endpoint: "tempo.monitoring.svc.cluster.local:4317"
      insecure: false
  samplingRate: 0.1  # 10% sampling for production
```

### Grafana Dashboards

Recommended dashboards for healthcare workflows:

1. **Temporal Overview** - Cluster health, request rates, latency
2. **Workflow Performance** - Execution duration, success/failure rates
3. **Task Queue Health** - Backlog depth, processing rates
4. **Persistence Layer** - DB query performance, connection pool
5. **HIPAA Compliance** - Archival status, audit event rates

### Alerting Rules

```yaml
# Example Prometheus alerting rules
groups:
  - name: temporal
    rules:
      - alert: TemporalHighErrorRate
        expr: rate(temporal_errors[5m]) > 0.05
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High error rate in Temporal cluster"
      
      - alert: TemporalHighLatency
        expr: histogram_quantile(0.95, rate(temporal_latency_bucket[5m])) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "P95 latency exceeds 1 second"
      
      - alert: TemporalDBConnectionExhausted
        expr: temporal_persistence_connections / temporal_persistence_max_connections > 0.9
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Database connection pool nearly exhausted"
```

---

## Healthcare-Specific Settings

### Workflow Encryption

For PHI/PII protection in workflow payloads:

```yaml
# Temporal Data Converter with encryption
# Implemented in application code, not server config

# Example Go SDK data converter:
import (
    "go.temporal.io/sdk/converter"
    "go.temporal.io/sdk/workflow"
)

// AES-256-GCM encryption
dataConverter := converter.NewCompositeDataConverter(
    converter.NewNilPayloadConverter(),
    converter.NewByteSlicePayloadConverter(),
    converter.NewProtoJSONPayloadConverter(),
    converter.NewProtoPayloadConverter(),
    converter.NewJSONPayloadConverter(),
    encryption.NewEncryptionPayloadConverter(
        encryption.DataConverterOptions{
            Key: os.Getenv("TEMPORAL_ENCRYPTION_KEY"),
        },
    ),
)
```

### Audit Logging

All workflow operations logged for HIPAA compliance:

```yaml
# Enable detailed audit logging
global:
  logging:
    level: info
    format: json
    output: stdout
    
# Log rotation via fluentd/vector
```

### Workflow Timeouts for Clinical Workflows

Recommended timeout configurations:

| Workflow Type | Execution Timeout | Run Timeout | Task Timeout |
|--------------|-------------------|-------------|--------------|
| Patient Registration | 1 hour | 24 hours | 30 seconds |
| Appointment Booking | 30 minutes | 4 hours | 10 seconds |
| Billing Invoice | 2 hours | 48 hours | 60 seconds |
| Lab Order Processing | 4 hours | 7 days | 30 seconds |
| Insurance Claim | 24 hours | 30 days | 5 minutes |

### Retry Policies

```yaml
# Default retry policy for transient failures
DefaultRetryPolicy:
  InitialInterval: 1s
  BackoffCoefficient: 2.0
  MaximumInterval: 100s
  MaximumAttempts: 3
  NonRetryableErrorTypes:
    - "PermanentFailure"
    - "ValidationError"
    - "HIPAAViolation"
```

### Namespace Isolation

Strict namespace separation for compliance:

```yaml
# Production namespace for PHI workflows
# - Separate retention
# - Separate archival
# - Separate access controls
# - Audit logging enabled

# Staging namespace
# - No PHI data
# - Shorter retention
# - Relaxed permissions
```

---

## Configuration Validation

### Pre-deployment Checklist

- [ ] Postgres credentials configured in secrets
- [ ] TLS certificates generated and mounted
- [ ] OIDC provider endpoints accessible
- [ ] Database schemas initialized
- [ ] Dynamic config loaded and valid
- [ ] Resource limits within Phase 06 quotas
- [ ] Network policies allow required traffic

### Validation Commands

```bash
# Verify server health
kubectl exec -it temporal-admin-tools -n temporal -- \
  tctl cluster health

# List namespaces
kubectl exec -it temporal-admin-tools -n temporal -- \
  tctl namespace list

# Check dynamic config
kubectl exec -it temporal-admin-tools -n temporal -- \
  tctl admin config get-dynamic-config

# View cluster metadata
kubectl exec -it temporal-admin-tools -n temporal -- \
  tctl cluster describe
```

---

## Appendix: Complete Config Reference

See `EVID-P08-temporal-deployment-20260227.yaml` for full Kubernetes manifests including ConfigMap definitions.
