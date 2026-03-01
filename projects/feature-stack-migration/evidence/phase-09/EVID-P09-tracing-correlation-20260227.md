# EVID-P09-tracing-correlation-20260227.md

## Trace-to-Log Correlation Guide

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 09 - Observability And Incident Baseline  
**Date:** 2026-02-27  
**Target:** BLR1 DOKS Cluster (Namespace: observability)

---

## Table of Contents

1. [Overview](#overview)
2. [Correlation ID Generation](#correlation-id-generation)
3. [Propagation via Headers](#propagation-via-headers)
4. [Injecting trace_id into Logs](#injecting-trace_id-into-logs)
5. [Grafana Integration](#grafana-integration)
6. [Debugging with Correlation](#debugging-with-correlation)

---

## Overview

Trace-to-log correlation enables seamless navigation between distributed traces and application logs, dramatically reducing mean time to resolution (MTTR) during incidents.

### Correlation Architecture

```
Client → API Gateway → Service A → Service B → Database
   │          │           │           │          │
   └──────────┴───────────┴───────────┴──────────┘
              │           │           │
              ▼           ▼           ▼
        Correlation IDs: trace_id, span_id, correlation_id
              │           │           │
              ▼           ▼           ▼
            Logs        Logs        Logs
              │           │           │
              └───────────┴───────────┘
                          ▼
                    Unified View
                (Grafana: Tempo + Loki)
```

---

## Correlation ID Generation

### ID Formats

| ID Type | Format | Length | Example |
|---------|--------|--------|---------|
| correlation_id | UUID v4 | 36 chars | 550e8400-e29b-41d4-a716-446655440000 |
| trace_id | W3C hex | 32 chars | 4bf92f3577b34da6a3ce929d0e0e4736 |
| span_id | W3C hex | 16 chars | 00f067aa0ba902b7 |
| request_id | Nanoid | 21 chars | V1StGXR8_Z5jdHi6B-myT |

### Generation at Entry Point

```typescript
// api-gateway/middleware/correlation.ts
import { v4 as uuidv4 } from 'uuid';
import { trace } from '@opentelemetry/api';

export function correlationMiddleware() {
  return (req: Request, res: Response, next: NextFunction) => {
    // Generate or extract correlation ID
    const correlationId = 
      req.headers['x-correlation-id'] as string ||
      req.headers['x-request-id'] as string ||
      uuidv4();
    
    const requestId = uuidv4();
    
    // Get OpenTelemetry trace context
    const currentSpan = trace.getActiveSpan();
    const traceId = currentSpan?.spanContext().traceId;
    const spanId = currentSpan?.spanContext().spanId;
    
    // Store in request context
    req.correlationContext = { correlationId, requestId, traceId, spanId };
    
    // Set response headers
    res.setHeader('X-Correlation-ID', correlationId);
    res.setHeader('X-Request-ID', requestId);
    if (traceId) res.setHeader('X-Trace-ID', traceId);
    
    next();
  };
}
```

### Go Implementation

```go
package middleware

import (
    "context"
    "net/http"
    "github.com/google/uuid"
    "go.opentelemetry.io/otel/trace"
)

type contextKey string
const correlationContextKey contextKey = "correlation"

type CorrelationContext struct {
    CorrelationID string
    RequestID     string
    TraceID       string
}

func CorrelationMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        correlationID := r.Header.Get("X-Correlation-ID")
        if correlationID == "" {
            correlationID = uuid.New().String()
        }
        
        requestID := uuid.New().String()
        
        var traceID string
        if span := trace.SpanFromContext(r.Context()); span.SpanContext().IsValid() {
            traceID = span.SpanContext().TraceID().String()
        }
        
        corrCtx := CorrelationContext{
            CorrelationID: correlationID,
            RequestID:     requestID,
            TraceID:       traceID,
        }
        
        ctx := context.WithValue(r.Context(), correlationContextKey, corrCtx)
        
        w.Header().Set("X-Correlation-ID", correlationID)
        w.Header().Set("X-Request-ID", requestID)
        if traceID != "" {
            w.Header().Set("X-Trace-ID", traceID)
        }
        
        next.ServeHTTP(w, r.WithContext(ctx))
    })
}
```

### Python Implementation

```python
import uuid
from contextvars import ContextVar
from fastapi import Request, Response
from opentelemetry import trace

correlation_context: ContextVar[dict] = ContextVar('correlation_context')

async def correlation_middleware(request: Request, call_next):
    correlation_id = (
        request.headers.get('x-correlation-id') or
        request.headers.get('x-request-id') or
        str(uuid.uuid4())
    )
    request_id = str(uuid.uuid4())
    
    current_span = trace.get_current_span()
    span_context = current_span.get_span_context()
    trace_id = format(span_context.trace_id, '032x') if span_context.is_valid else None
    
    corr_ctx = {
        'correlation_id': correlation_id,
        'request_id': request_id,
        'trace_id': trace_id,
    }
    correlation_context.set(corr_ctx)
    
    response = await call_next(request)
    
    response.headers['X-Correlation-ID'] = correlation_id
    response.headers['X-Request-ID'] = request_id
    if trace_id:
        response.headers['X-Trace-ID'] = trace_id
    
    return response
```

---

## Propagation via Headers

### Standard Headers

| Header | Description | Format |
|--------|-------------|--------|
| traceparent | W3C trace context | 00-{trace_id}-{span_id}-{flags} |
| tracestate | Vendor-specific context | vendor=value,vendor2=value2 |
| X-Correlation-ID | Business correlation | UUID |
| X-Request-ID | Unique request ID | UUID |
| X-Trace-ID | Human-readable trace ID | Hex |
| baggage | User-defined context | W3C format |

### Header Propagation

```typescript
async function callService(url: string, data: unknown, incomingHeaders: Headers) {
  const headers = new Headers();
  
  // Propagate W3C trace context
  const traceparent = incomingHeaders.get('traceparent');
  if (traceparent) headers.set('traceparent', traceparent);
  
  const tracestate = incomingHeaders.get('tracestate');
  if (tracestate) headers.set('tracestate', tracestate);
  
  // Propagate correlation IDs
  const correlationId = incomingHeaders.get('x-correlation-id');
  if (correlationId) headers.set('X-Correlation-ID', correlationId);
  
  const requestId = incomingHeaders.get('x-request-id');
  if (requestId) headers.set('X-Request-ID', requestId);
  
  return fetch(url, { method: 'POST', headers, body: JSON.stringify(data) });
}
```

### gRPC Metadata Propagation

```typescript
import { Metadata } from '@grpc/grpc-js';
import { propagation, context } from '@opentelemetry/api';

function propagatingInterceptor(options: any, nextCall: any) {
  const metadata = new Metadata();
  
  const carrier = {};
  propagation.inject(context.active(), carrier);
  
  for (const [key, value] of Object.entries(carrier)) {
    metadata.set(key, String(value));
  }
  
  const corrCtx = getCorrelationContext();
  metadata.set('x-correlation-id', corrCtx.correlationId);
  metadata.set('x-request-id', corrCtx.requestId);
  
  options.metadata = metadata;
  return nextCall(options);
}
```

---

## Injecting trace_id into Logs

### Go (Zap)

```go
package logging

import (
    "context"
    "go.uber.org/zap"
    "go.opentelemetry.io/otel/trace"
)

func (l *Logger) WithContext(ctx context.Context) *zap.Logger {
    fields := []zap.Field{}
    
    if corrCtx := GetCorrelationContext(ctx); corrCtx.CorrelationID != "" {
        fields = append(fields, zap.String("correlation_id", corrCtx.CorrelationID))
        fields = append(fields, zap.String("request_id", corrCtx.RequestID))
    }
    
    if span := trace.SpanFromContext(ctx); span.SpanContext().IsValid() {
        spanCtx := span.SpanContext()
        fields = append(fields, zap.String("trace_id", spanCtx.TraceID().String()))
        fields = append(fields, zap.String("span_id", spanCtx.SpanID().String()))
    }
    
    return l.With(fields...)
}

// Usage
func handleRequest(ctx context.Context, req *Request) error {
    logger := log.WithContext(ctx)
    logger.Info("processing_request", zap.String("patient_id", req.PatientID))
    return nil
}
```

### Python (structlog)

```python
import structlog
from opentelemetry import trace

def add_trace_info(logger, method_name, event_dict):
    current_span = trace.get_current_span()
    span_context = current_span.get_span_context()
    
    if span_context.is_valid:
        event_dict['trace_id'] = format(span_context.trace_id, '032x')
        event_dict['span_id'] = format(span_context.span_id, '016x')
    
    try:
        ctx = correlation_context.get()
        event_dict['correlation_id'] = ctx.get('correlation_id', 'unknown')
    except LookupError:
        event_dict['correlation_id'] = 'unknown'
    
    return event_dict

structlog.configure(processors=[
    add_trace_info,
    structlog.processors.TimeStamper(fmt="iso"),
    structlog.processors.JSONRenderer(),
])
```

### TypeScript (Pino)

```typescript
import pino from 'pino';
import { trace } from '@opentelemetry/api';

const baseLogger = pino({ level: process.env.LOG_LEVEL || 'info' });

export function getLogger(ctx?: CorrelationContext) {
  const bindings: Record<string, unknown> = {};
  
  if (ctx) {
    bindings.correlation_id = ctx.correlationId;
    bindings.request_id = ctx.requestId;
  }
  
  const currentSpan = trace.getActiveSpan();
  if (currentSpan) {
    const spanContext = currentSpan.spanContext();
    bindings.trace_id = spanContext.traceId;
    bindings.span_id = spanContext.spanId;
  }
  
  return baseLogger.child(bindings);
}
```

### Log Output Example

```json
{
  "timestamp": "2026-02-27T10:15:30.123Z",
  "level": "info",
  "message": "payment_processed",
  "correlation_id": "550e8400-e29b-41d4-a716-446655440000",
  "request_id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
  "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
  "span_id": "00f067aa0ba902b7",
  "service": { "name": "billing-service", "version": "1.0.0" },
  "event": "payment_processed",
  "payment_id": "pay_123456789"
}
```

---

## Grafana Integration

### Tempo Datasource Configuration

```yaml
apiVersion: 1
datasources:
  - name: Tempo
    type: tempo
    access: proxy
    url: http://tempo-query-frontend:3100
    jsonData:
      tracesToLogs:
        datasourceUid: loki
        tags: ['service.name', 'service.namespace']
        spanStartTimeShift: '-1h'
        spanEndTimeShift: '1h'
        filterByTraceID: true
      
      tracesToMetrics:
        datasourceUid: prometheus
        tags: ['service.name']
      
      serviceMap:
        datasourceUid: prometheus
```

### Loki LogQL Queries

```promql
# Find logs for a specific trace
{app="billing-service"} | json | trace_id="4bf92f3577b34da6a3ce929d0e0e4736"

# Find all logs for a correlation ID across services
{cluster="doks-blr1"} | json | correlation_id="550e8400-e29b-41d4-a716-446655440000"

# Find error logs with trace context
{app=~"api-gateway|billing-service"} | json | level="error" | trace_id!=""
```

### Trace to Logs Link

```yaml
datasources:
  - name: Tempo
    jsonData:
      tracesToLogs:
        datasourceUid: loki
        tags: ['service.name', 'host.name']
        query: |
          {service_name="${__span.tags.service.name}"} 
          | json 
          | trace_id="${__span.traceId}"
        spanStartTimeShift: '-5m'
        spanEndTimeShift: '5m'
```

---

## Debugging with Correlation

### Common Debugging Scenarios

#### Scenario 1: Finding Root Cause of Error

1. Error alert fires for billing-service
2. Get trace_id from error log
3. Query Tempo: {traceId="abc123..."}
4. View trace waterfall to identify failing span
5. Click "Related Logs" to see all service logs
6. Identify root cause

#### Scenario 2: Following a User Request

1. User reports issue with appointment booking
2. Find correlation_id from user session
3. Query Loki: {correlation_id="corr_xyz789"}
4. Get all related trace_ids from logs
5. Query each trace in Tempo

#### Scenario 3: Performance Investigation

1. Slow request detected (> 2s)
2. Get trace_id from slow span
3. View trace in Tempo - identify slow service
4. View related logs during that time window

### Debugging Commands

```bash
# Query logs by trace_id
kubectl logs -n default -l app=billing-service --tail=1000 | \
  jq -r 'select(.trace_id == "4bf92f3577b34da6a3ce929d0e0e4736")'

# Query Tempo via CLI
tempo-cli query "{traceId=\"4bf92f3577b34da6a3ce929d0e0e4736\"}"
```

### Correlation Debugging Checklist

- [ ] Correlation ID generated at entry point
- [ ] traceparent header propagated across services
- [ ] X-Correlation-ID header propagated
- [ ] trace_id injected into all log entries
- [ ] Grafana Tempo-Loki integration configured
- [ ] Trace-to-logs links working in Grafana
- [ ] Error alerts include trace_id
- [ ] Runbooks updated with correlation queries
