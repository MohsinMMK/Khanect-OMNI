# EVID-P09-logs-parsing-20260227.md

# Log Parsing and Structuring Standards
## Phase 09: Observability And Incident Baseline
### Khanect Omni Health - Hospital Management SaaS

---

## 1. Overview

This document defines the standardized JSON structured logging format for all Khanect Omni Health services. Structured logging enables:

- **Efficient querying** in Loki with label-based filtering
- **Consistent parsing** across all services (web, mobile, API)
- **Trace correlation** for distributed request tracking
- **Automated alerting** on structured fields
- **HIPAA compliance** through standardized PHI handling

---

## 2. JSON Structured Logging Standard

### 2.1 Required Fields

Every log entry MUST include these fields:

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `timestamp` | string (ISO 8601) | UTC timestamp of the log event | `"2026-02-27T10:30:00.123Z"` |
| `level` | string | Log severity level | `"INFO"`, `"ERROR"` |
| `service` | string | Service/component name | `"web"`, `"api"`, `"mobile-patient"` |
| `trace_id` | string | Distributed trace ID | `"abc123def456"` |
| `message` | string | Human-readable log message | `"Patient record accessed"` |

### 2.2 Optional Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `tenant_id` | string | Multi-tenant organization ID | `"tenant-123"` |
| `user_id` | string | User ID (UUID format) | `"user-abc-123"` |
| `request_id` | string | HTTP request correlation ID | `"req-xyz-789"` |
| `duration_ms` | number | Request/operation duration in ms | `150` |
| `http_method` | string | HTTP method | `"GET"`, `"POST"` |
| `http_path` | string | HTTP request path | `"/api/v1/patients"` |
| `http_status` | number | HTTP response status code | `200`, `500` |
| `error` | object | Error details | `{"code": "AUTH_FAILED", "message": "..."}` |
| `metadata` | object | Additional structured data | `{"patient_count": 5}` |

### 2.3 Log Levels

| Level | Numeric | Usage |
|-------|---------|-------|
| `DEBUG` | 10 | Detailed debugging information, disabled in production |
| `INFO` | 20 | General operational information |
| `WARN` | 30 | Warning conditions that don't affect operation |
| `ERROR` | 40 | Error conditions that affect operation |
| `FATAL` | 50 | Critical errors causing application termination |

### 2.4 Example Log Entry

```json
{
  "timestamp": "2026-02-27T10:30:00.123Z",
  "level": "INFO",
  "service": "api",
  "trace_id": "trace-abc-123-def",
  "message": "Patient record retrieved successfully",
  "tenant_id": "tenant-khanect-hospital",
  "user_id": "user-dr-sharma-001",
  "request_id": "req-xyz-789-abc",
  "duration_ms": 45,
  "http_method": "GET",
  "http_path": "/api/v1/patients/P-12345",
  "http_status": 200,
  "metadata": {
    "patient_id": "P-12345",
    "mrn": "[REDACTED-MRN]",
    "data_accessed": ["demographics", "vitals"]
  }
}
```

---

## 3. Vector VRL Transforms for Parsing

### 3.1 Parse JSON Log Entry

```vrl
# Parse raw message as JSON
parsed, err = parse_json(.message)
if err == null {
    .structured = true
    .timestamp = parsed.timestamp ?? parsed.time ?? now()
    .log_level = upcase(parsed.level ?? parsed.severity ?? "INFO")
    .service = parsed.service ?? parsed.app ?? .kubernetes.container_name
    .trace_id = parsed.trace_id ?? parsed.traceId ?? null
    .message = parsed.message ?? parsed.msg ?? "No message"
    .tenant_id = parsed.tenant_id ?? parsed.tenantId ?? null
    .user_id = parsed.user_id ?? parsed.userId ?? null
    .request_id = parsed.request_id ?? parsed.requestId ?? null
    .duration_ms = parsed.duration_ms ?? parsed.duration ?? null
    .http_method = parsed.http_method ?? null
    .http_path = parsed.http_path ?? null
    .http_status = parsed.http_status ?? null
    .error = parsed.error ?? null
    .metadata = parsed.metadata ?? parsed.meta ?? null
} else {
    .structured = false
    .log_level = "INFO"
    .message = .message
}
```

### 3.2 Extract Kubernetes Metadata

```vrl
# Enrich with Kubernetes metadata
.kubernetes = {
    "pod_name": .pod_name,
    "namespace": .pod_namespace,
    "container_name": .container_name,
    "container_image": .container_image,
    "node_name": .kubernetes.node_name,
    "pod_labels": .pod_labels
}
```

### 3.3 Parse HTTP Access Logs

```vrl
# Parse Nginx/Apache access log format
# Format: $remote_addr - $remote_user [$time_local] "$request" $status $body_bytes_sent "$http_referer" "$http_user_agent"
pattern = r'^(?P<remote_addr>\S+) - (?P<remote_user>\S+) \[(?P<time_local>[^\]]+)\] "(?P<method>\S+) (?P<path>\S+) (?P<protocol>\S+)" (?P<status>\d+) (?P<body_bytes>\d+) "(?P<referer>[^"]*)" "(?P<user_agent>[^"]*)"'

parsed = parse_regex(.message, pattern)
if parsed != null {
    .http_method = parsed.method
    .http_path = parsed.path
    .http_status = to_int!(parsed.status)
    .http_bytes_sent = to_int!(parsed.body_bytes)
    .http_user_agent = parsed.user_agent
    .http_referer = parsed.referer
    .client_ip = parsed.remote_addr
}
```

### 3.4 Parse Application Error Logs

```vrl
# Extract error code and stack trace
if contains(string!(.message), "ERROR") || contains(string!(.message), "Exception") {
    # Extract error code pattern [ERR-XXXX]
    error_code_match = parse_regex(.message, r'\[(ERR-\d{4})\]')
    if error_code_match != null {
        .error_code = error_code_match[0]
    }
    
    # Extract stack trace (multi-line)
    if contains(string!(.message), "Stack trace:") {
        lines = split(string!(.message), "\n")
        .stack_trace = slice(lines, 1)
    }
    
    .log_level = "ERROR"
}
```

### 3.5 Parse Database Query Logs

```vrl
# Parse PostgreSQL slow query logs
# Format: LOG: duration: 245.234 ms statement: SELECT ...
pattern = r'duration: (?P<duration>[\d.]+) ms statement: (?P<query>.+)'
parsed = parse_regex(.message, pattern)

if parsed != null {
    .query_duration_ms = to_float!(parsed.duration)
    .query = parsed.query
    
    # Mark as slow query if > 1000ms
    if .query_duration_ms > 1000 {
        .slow_query = true
        .log_level = "WARN"
    }
    
    # Extract table names from query
    tables = parse_regex_all(.query, r'FROM\s+(\w+)|JOIN\s+(\w+)')
    if tables != null {
        .query_tables = tables
    }
}
```

---

## 4. Common Parsing Patterns by Service

### 4.1 Web Service (Next.js)

```typescript
// Winston logger configuration for Next.js
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { 
    service: 'web',
    environment: process.env.NODE_ENV 
  },
  transports: [
    new winston.transports.Console()
  ]
});

// Usage example
logger.info('Patient record accessed', {
  trace_id: req.headers['x-trace-id'],
  tenant_id: req.tenant?.id,
  user_id: req.user?.id,
  request_id: req.id,
  duration_ms: Date.now() - startTime,
  http_method: req.method,
  http_path: req.path,
  http_status: res.statusCode,
  metadata: {
    patient_id: patientId,
    // PHI fields are redacted by Vector
  }
});
```

**Expected Log Format:**
```json
{
  "timestamp": "2026-02-27T10:30:00.123Z",
  "level": "info",
  "service": "web",
  "message": "Patient record accessed",
  "trace_id": "trace-abc-123",
  "tenant_id": "tenant-hospital-001",
  "user_id": "user-dr-sharma",
  "request_id": "req-xyz-789",
  "duration_ms": 45,
  "http_method": "GET",
  "http_path": "/api/v1/patients/12345",
  "http_status": 200
}
```

### 4.2 API Service (Node.js/Express)

```javascript
// Express middleware for request logging
const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  
  res.on('finish', () => {
    const logData = {
      timestamp: new Date().toISOString(),
      level: res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info',
      service: 'api',
      message: `${req.method} ${req.path} ${res.statusCode}`,
      trace_id: req.headers['x-trace-id'] || generateTraceId(),
      tenant_id: req.tenant?.id,
      user_id: req.user?.id,
      request_id: req.id,
      duration_ms: Date.now() - startTime,
      http_method: req.method,
      http_path: req.path,
      http_status: res.statusCode,
      metadata: {
        query_params: sanitizeParams(req.query),
        error: res.statusCode >= 400 ? { code: res.statusCode } : undefined
      }
    };
    
    console.log(JSON.stringify(logData));
  });
  
  next();
};
```

### 4.3 Mobile Patient App (React Native)

```typescript
// Structured logging for React Native
interface LogEntry {
  timestamp: string;
  level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
  service: string;
  trace_id: string;
  message: string;
  tenant_id?: string;
  user_id?: string;
  metadata?: Record<string, any>;
}

class MobileLogger {
  private service: string = 'mobile-patient';
  private traceId: string;

  constructor() {
    this.traceId = this.generateTraceId();
  }

  log(level: LogEntry['level'], message: string, metadata?: Record<string, any>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      service: this.service,
      trace_id: this.traceId,
      message,
      tenant_id: global.store?.tenant?.id,
      user_id: global.store?.user?.id,
      metadata
    };
    
    // Send to console (Vector will capture from device logs)
    console.log(JSON.stringify(entry));
    
    // Also send to crashlytics for errors
    if (level === 'ERROR' || level === 'FATAL') {
      crashlytics().recordError(new Error(message));
    }
  }

  info(message: string, metadata?: Record<string, any>) {
    this.log('INFO', message, metadata);
  }

  error(message: string, error?: Error, metadata?: Record<string, any>) {
    this.log('ERROR', message, {
      ...metadata,
      error: error ? { message: error.message, stack: error.stack } : undefined
    });
  }
}
```

### 4.4 Database (PostgreSQL)

```sql
-- PostgreSQL logging configuration
-- postgresql.conf

log_destination = 'stderr'
logging_collector = on
log_directory = 'pg_log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_rotation_age = 1d
log_rotation_size = 100MB
log_min_duration_statement = 1000  -- Log queries > 1s
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
log_statement = 'ddl'  -- Log DDL statements
```

**Vector VRL Transform for PostgreSQL:**
```vrl
# Parse PostgreSQL log format
# 2026-02-27 10:30:00.123 IST [12345]: [1-1] user=app_user,db=khanect,app=api,client=10.0.0.1 LOG:  duration: 245.234 ms  statement: SELECT ...

pattern = r'^(?P<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d+) \w+ \[(?P<pid>\d+)\]: \[(?P<session>\S+)\] user=(?P<user>\S*),db=(?P<database>\S*),app=(?P<app>\S*),client=(?P<client>\S+) (?P<level>\w+):\s*(?P<message>.+)$'

parsed = parse_regex(.message, pattern)
if parsed != null {
    .timestamp = to_timestamp!(parsed.timestamp, "%Y-%m-%d %H:%M:%S.%f")
    .postgres_pid = parsed.pid
    .postgres_user = parsed.user
    .postgres_database = parsed.database
    .postgres_application = parsed.app
    .postgres_client_ip = parsed.client
    .log_level = upcase(parsed.level)
    .message = parsed.message
    .service = "postgres"
}
```

### 4.5 Redis Cache

```vrl
# Parse Redis slow log
# Format: 1) (integer) 14
#         2) (integer) 1619000000
#         3) (integer) 15000
#         4) 1) "GET"
#            2) "patient:12345:profile"

if contains(string!(.message), "slow") {
    .log_level = "WARN"
    .service = "redis"
    .redis_slow_command = true
}
```

---

## 5. Log Routing by Service Type

### 5.1 Healthcare Services (PHI Relevant)

Services that handle PHI require full redaction:

- `web` - Next.js web application
- `api` - REST API gateway
- `mobile-patient` - Patient mobile app backend
- `mobile-staff` - Staff mobile app backend
- `abdm-adapter` - ABDM integration service
- `fhir-server` - FHIR R4 API server

### 5.2 Infrastructure Services (Non-PHI)

Infrastructure services can skip PHI redaction for better debugging:

- `kube-proxy` - Kubernetes networking
- `coredns` - DNS service
- `cert-manager` - TLS certificate management
- `nginx-ingress` - Ingress controller
- `prometheus` - Metrics collection
- `grafana` - Dashboards

**Vector VRL for service classification:**
```vrl
healthcare_services = ["web", "api", "mobile-patient", "mobile-staff", "abdm-adapter", "fhir-server"]
if includes(healthcare_services, .service) {
    .is_healthcare_service = true
    .phi_redaction_required = true
    .compliance_framework = "HIPAA"
} else {
    .is_healthcare_service = false
    .phi_redaction_required = false
}
```

---

## 6. Log Retention Classification

### 6.1 Long-Term Retention (365 days)

Log types requiring extended retention for compliance:

- FATAL errors
- ERROR logs with security context
- Authentication/Authorization events
- PHI access audit logs

```vrl
# Classify for retention
if .log_level == "FATAL" || .log_level == "ERROR" {
    .retention_class = "long_term"
    .retention_days = 365
} else if .is_healthcare_service && contains(string!(.message), "access") {
    .retention_class = "audit"
    .retention_days = 2555  # 7 years for HIPAA
} else {
    .retention_class = "standard"
    .retention_days = 90
}
```

### 6.2 Standard Retention (90 days)

General operational logs:

- INFO level application logs
- DEBUG logs (if enabled)
- Performance metrics
- Health check logs

---

## 7. Testing Log Parsing

### 7.1 Unit Test VRL Transforms

```bash
# Test Vector VRL transforms locally
vector vrl --file test_log.vrl << 'EOF'
{
  "message": "{\"timestamp\":\"2026-02-27T10:30:00.123Z\",\"level\":\"INFO\",\"service\":\"api\",\"trace_id\":\"abc123\",\"message\":\"Patient record accessed\"}"
}
EOF
```

### 7.2 Validation Checklist

- [ ] All required fields are present
- [ ] Timestamp is ISO 8601 format
- [ ] Log level is uppercase
- [ ] Service name matches allowed values
- [ ] Trace ID follows correlation format
- [ ] JSON is valid (no malformed entries)
- [ ] PHI is redacted in healthcare services

---

## 8. Integration with Grafana

### 8.1 Loki Query Examples

```logql
# All ERROR logs from web service
{service="web"} |= "ERROR"

# Slow API requests (>1s)
{service="api"} | json | duration_ms > 1000

# Authentication failures
{service="api"} |= "authentication" |= "failed"

# Patient service errors by tenant
{service="api"} | json | tenant_id="tenant-hospital-001" |= "ERROR"

# Trace correlation
{trace_id="abc123-def456"}

# High-latency queries
{service="postgres"} | json | query_duration_ms > 1000

# Failed requests by status code
{service="api"} | json | http_status >= 500
```

### 8.2 Grafana Dashboard Variables

```yaml
# dashboard.yaml
variables:
  - name: service
    type: query
    query: 'label_values(service)'
    
  - name: level
    type: custom
    query: 'DEBUG,INFO,WARN,ERROR,FATAL'
    
  - name: tenant
    type: query
    query: 'label_values(tenant_id)'
```

---

## 9. References

- [Vector VRL Reference](https://vector.dev/docs/reference/vrl/)
- [Loki LogQL](https://grafana.com/docs/loki/latest/logql/)
- [HIPAA Audit Log Requirements](https://www.hhs.gov/hipaa/for-professionals/security/guidance/audit-logging/index.html)
- [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html)

---

*Document Version: 2026-02-27*
*Owner: Observability Platform Team*
*Review Cycle: Quarterly*
