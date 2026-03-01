# EVID-P09-tracing-instrumentation-20260227.md

## OpenTelemetry Instrumentation Guide

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 09 - Observability And Incident Baseline  
**Date:** 2026-02-27  
**Target:** BLR1 DOKS Cluster (Namespace: observability)

---

## Table of Contents

1. [Overview](#overview)
2. [Go (Encore.go Compatible)](#go-encorego-compatible)
3. [Python](#python)
4. [TypeScript/Node.js](#typescriptnodejs)
5. [Trace Provider Configuration](#trace-provider-configuration)
6. [Automatic Instrumentation](#automatic-instrumentation)
7. [Manual Span Creation](#manual-span-creation)
8. [Adding Span Attributes](#adding-span-attributes)
9. [Error Recording](#error-recording)
10. [Context Propagation](#context-propagation)

---

## Overview

This guide provides comprehensive instrumentation instructions for OpenTelemetry distributed tracing. All services in the Khanect Omni Health platform should implement distributed tracing using these patterns.

### OTLP Endpoints

| Protocol | Endpoint | Port | Usage |
|----------|----------|------|-------|
| OTLP/gRPC | `tempo-distributor.observability.svc.cluster.local` | 4317 | Primary (recommended) |
| OTLP/HTTP | `tempo-distributor.observability.svc.cluster.local` | 4318 | Fallback, web browsers |

### Trace Context

- **Standard:** W3C Trace Context (`traceparent`, `tracestate`)
- **Propagation:** B3 (for legacy), W3C (default)
- **Sampling:** Head-based (1% default) + Tail-based for errors

---

## Go (Encore.go Compatible)

### Installation

```bash
go get go.opentelemetry.io/otel \
       go.opentelemetry.io/otel/trace \
       go.opentelemetry.io/otel/sdk \
       go.opentelemetry.io/otel/exporters/otlp/otlptrace \
       go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc \
       go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp \
       go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc
```

### Basic Setup

```go
package main

import (
    "context"
    "fmt"
    "log"
    "time"

    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/attribute"
    "go.opentelemetry.io/otel/exporters/otlp/otlptrace"
    "go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc"
    "go.opentelemetry.io/otel/propagation"
    "go.opentelemetry.io/otel/sdk/resource"
    sdktrace "go.opentelemetry.io/otel/sdk/trace"
    semconv "go.opentelemetry.io/otel/semconv/v1.21.0"
    "go.opentelemetry.io/otel/trace"
    "google.golang.org/grpc"
)

// TracerProvider initialization
func initTracer(serviceName, serviceVersion string) (*sdktrace.TracerProvider, error) {
    ctx := context.Background()

    // Create OTLP exporter
    client := otlptracegrpc.NewClient(
        otlptracegrpc.WithInsecure(),
        otlptracegrpc.WithEndpoint("tempo-distributor.observability.svc.cluster.local:4317"),
        otlptracegrpc.WithDialOption(grpc.WithBlock()),
    )
    
    exp, err := otlptrace.New(ctx, client)
    if err != nil {
        return nil, fmt.Errorf("failed to create exporter: %w", err)
    }

    // Create resource with service information
    res, err := resource.New(ctx,
        resource.WithAttributes(
            semconv.ServiceName(serviceName),
            semconv.ServiceVersion(serviceVersion),
            semconv.DeploymentEnvironment("production"),
            attribute.String("host.name", getHostname()),
            attribute.String("tenant.id", getTenantID()),
        ),
    )
    if err != nil {
        return nil, fmt.Errorf("failed to create resource: %w", err)
    }

    // Create TracerProvider with batching
    tp := sdktrace.NewTracerProvider(
        sdktrace.WithBatcher(exp,
            sdktrace.WithBatchTimeout(5*time.Second),
            sdktrace.WithExportTimeout(30*time.Second),
            sdktrace.WithMaxQueueSize(2048),
        ),
        sdktrace.WithResource(res),
        sdktrace.WithSampler(sdktrace.ParentBased(
            sdktrace.TraceIDRatioBased(0.01), // 1% sampling
        )),
    )

    // Set global TracerProvider
    otel.SetTracerProvider(tp)
    
    // Set global propagator (W3C Trace Context)
    otel.SetTextMapPropagator(propagation.NewCompositeTextMapPropagator(
        propagation.TraceContext{},
        propagation.Baggage{},
    ))

    return tp, nil
}

func main() {
    tp, err := initTracer("api-service", "1.0.0")
    if err != nil {
        log.Fatalf("failed to initialize tracer: %v", err)
    }
    defer func() {
        if err := tp.Shutdown(context.Background()); err != nil {
            log.Printf("failed to shutdown tracer: %v", err)
        }
    }()

    // Your application code here
}
```

### Encore.go Integration

```go
package middleware

import (
    "context"
    "net/http"

    "encore.dev/beta/errs"
    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/attribute"
    "go.opentelemetry.io/otel/propagation"
    "go.opentelemetry.io/otel/trace"
)

var tracer = otel.Tracer("encore-app")

// TracingMiddleware wraps HTTP handlers with tracing
func TracingMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        // Extract context from incoming request
        ctx := otel.GetTextMapPropagator().Extract(r.Context(), propagation.HeaderCarrier(r.Header))
        
        // Start span
        ctx, span := tracer.Start(ctx, r.URL.Path,
            trace.WithSpanKind(trace.SpanKindServer),
            trace.WithAttributes(
                attribute.String("http.method", r.Method),
                attribute.String("http.url", r.URL.String()),
                attribute.String("http.host", r.Host),
                attribute.String("http.user_agent", r.UserAgent()),
            ),
        )
        defer span.End()

        // Wrap response writer to capture status
        rw := &responseWriter{ResponseWriter: w, statusCode: http.StatusOK}
        
        // Call next handler with traced context
        next.ServeHTTP(rw, r.WithContext(ctx))
        
        // Record response attributes
        span.SetAttributes(
            attribute.Int("http.status_code", rw.statusCode),
            attribute.Int("http.response_size", rw.size),
        )
        
        // Mark error for 5xx status codes
        if rw.statusCode >= 500 {
            span.SetStatus(codes.Error, "internal server error")
        }
    })
}

// APIEndpoint wrapper for Encore API endpoints
func TraceAPIEndpoint[Params, Response any](
    name string,
    handler func(context.Context, Params) (Response, error),
) func(context.Context, Params) (Response, error) {
    return func(ctx context.Context, p Params) (Response, error) {
        ctx, span := tracer.Start(ctx, name,
            trace.WithSpanKind(trace.SpanKindServer),
            trace.WithAttributes(
                attribute.String("rpc.system", "encore"),
                attribute.String("rpc.method", name),
            ),
        )
        defer span.End()

        resp, err := handler(ctx, p)
        if err != nil {
            // Record error in span
            span.RecordError(err)
            span.SetStatus(codes.Error, err.Error())
            
            // Add error details if it's an Encore error
            if encoreErr, ok := err.(*errs.Error); ok {
                span.SetAttributes(
                    attribute.String("error.code", string(encoreErr.Code)),
                    attribute.String("error.message", encoreErr.Message),
                )
            }
        }

        return resp, err
    }
}
```

### Database Instrumentation (SQL)

```go
package database

import (
    "context"
    "database/sql"
    
    "go.opentelemetry.io/otel"
    "go.opentelemetry.io/otel/attribute"
    "go.opentelemetry.io/otel/trace"
)

var tracer = otel.Tracer("database")

type TracedDB struct {
    db *sql.DB
}

func (d *TracedDB) QueryContext(ctx context.Context, query string, args ...interface{}) (*sql.Rows, error) {
    ctx, span := tracer.Start(ctx, "db.query",
        trace.WithSpanKind(trace.SpanKindClient),
        trace.WithAttributes(
            attribute.String("db.system", "postgresql"),
            attribute.String("db.statement", query),
            attribute.String("db.operation", "SELECT"),
        ),
    )
    defer span.End()

    rows, err := d.db.QueryContext(ctx, query, args...)
    if err != nil {
        span.RecordError(err)
        span.SetAttributes(attribute.Bool("error", true))
    }
    return rows, err
}

func (d *TracedDB) ExecContext(ctx context.Context, query string, args ...interface{}) (sql.Result, error) {
    ctx, span := tracer.Start(ctx, "db.exec",
        trace.WithSpanKind(trace.SpanKindClient),
        trace.WithAttributes(
            attribute.String("db.system", "postgresql"),
            attribute.String("db.statement", query),
            attribute.String("db.operation", getOperation(query)),
        ),
    )
    defer span.End()

    result, err := d.db.ExecContext(ctx, query, args...)
    if err != nil {
        span.RecordError(err)
        span.SetAttributes(attribute.Bool("error", true))
    } else {
        rowsAffected, _ := result.RowsAffected()
        span.SetAttributes(attribute.Int64("db.rows_affected", rowsAffected))
    }
    return result, err
}
```

---

## Python

### Installation

```bash
pip install opentelemetry-api opentelemetry-sdk \
    opentelemetry-exporter-otlp \
    opentelemetry-instrumentation \
    opentelemetry-instrumentation-fastapi \
    opentelemetry-instrumentation-sqlalchemy \
    opentelemetry-instrumentation-redis \
    opentelemetry-instrumentation-requests
```

### Basic Setup

```python
# tracing.py
import os
from opentelemetry import trace
from opentelemetry.exporter.otlp.proto.grpc.trace_exporter import OTLPSpanExporter
from opentelemetry.sdk.resources import Resource, SERVICE_NAME, SERVICE_VERSION, DEPLOYMENT_ENVIRONMENT
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from opentelemetry.trace.propagation.tracecontext import TraceContextTextMapPropagator
from opentelemetry.propagate import set_global_textmap

def init_tracer(service_name: str, service_version: str = "1.0.0"):
    """Initialize OpenTelemetry tracer with OTLP export."""
    
    # Create resource with service information
    resource = Resource.create({
        SERVICE_NAME: service_name,
        SERVICE_VERSION: service_version,
        DEPLOYMENT_ENVIRONMENT: "production",
        "host.name": os.uname().nodename,
        "tenant.id": os.getenv("TENANT_ID", "unknown"),
    })
    
    # Create TracerProvider
    provider = TracerProvider(
        resource=resource,
        # 1% sampling rate
        sampler=trace.ParentBased(trace.TraceIdRatioBased(0.01))
    )
    
    # Configure OTLP exporter
    otlp_exporter = OTLPSpanExporter(
        endpoint="tempo-distributor.observability.svc.cluster.local:4317",
        insecure=True,
    )
    
    # Add batch processor
    span_processor = BatchSpanProcessor(
        otlp_exporter,
        max_queue_size=2048,
        max_export_batch_size=512,
        schedule_delay_millis=5000,
        export_timeout_millis=30000,
    )
    provider.add_span_processor(span_processor)
    
    # Set global provider
    trace.set_tracer_provider(provider)
    
    # Set W3C Trace Context propagator
    set_global_textmap(TraceContextTextMapPropagator())
    
    return provider


def shutdown_tracer(provider):
    """Gracefully shutdown tracer provider."""
    provider.shutdown()


# Get tracer instance
tracer = trace.get_tracer(__name__)
```

### FastAPI Integration

```python
# main.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry.instrumentation.sqlalchemy import SQLAlchemyInstrumentor
from contextlib import asynccontextmanager

from .tracing import init_tracer, shutdown_tracer

# Global tracer provider
tracer_provider = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global tracer_provider
    # Startup
    tracer_provider = init_tracer("patient-api", "1.0.0")
    yield
    # Shutdown
    if tracer_provider:
        shutdown_tracer(tracer_provider)

app = FastAPI(
    title="Khanect Patient API",
    lifespan=lifespan
)

# Instrument FastAPI
FastAPIInstrumentor.instrument_app(
    app,
    tracer_provider=tracer_provider,
    excluded_urls="health,ready",
)

# Example endpoint with manual instrumentation
@app.get("/api/v1/patients/{patient_id}")
async def get_patient(request: Request, patient_id: str):
    """Get patient by ID with full tracing."""
    current_span = trace.get_current_span()
    
    # Add custom attributes
    current_span.set_attribute("patient.id", patient_id)
    current_span.set_attribute("api.version", "v1")
    
    # Extract tenant from request
    tenant_id = request.headers.get("X-Tenant-ID", "default")
    current_span.set_attribute("tenant.id", tenant_id)
    
    # Extract correlation ID
    correlation_id = request.headers.get("X-Correlation-ID")
    if correlation_id:
        current_span.set_attribute("correlation.id", correlation_id)
    
    try:
        # Your business logic here
        patient = await fetch_patient(patient_id, tenant_id)
        
        # Add response attributes
        current_span.set_attribute("patient.found", patient is not None)
        
        return patient
    except Exception as e:
        # Record error
        current_span.record_exception(e)
        current_span.set_status(trace.Status(trace.StatusCode.ERROR, str(e)))
        raise


# Manual span creation
async def fetch_patient(patient_id: str, tenant_id: str):
    """Fetch patient with nested spans."""
    with tracer.start_as_current_span(
        "fetch_patient",
        kind=trace.SpanKind.INTERNAL,
        attributes={
            "db.system": "postgresql",
            "db.operation": "SELECT",
        }
    ) as span:
        span.set_attribute("patient.id", patient_id)
        span.set_attribute("tenant.id", tenant_id)
        
        # Database query
        result = await db.execute(
            "SELECT * FROM patients WHERE id = %s AND tenant_id = %s",
            (patient_id, tenant_id)
        )
        
        span.set_attribute("db.rows_returned", len(result))
        
        return result[0] if result else None
```

### Celery Task Instrumentation

```python
# tasks.py
from celery import Celery
from opentelemetry import trace
from opentelemetry.propagate import extract, inject
from opentelemetry.context import attach, detach

app = Celery("tasks")
tracer = trace.get_tracer(__name__)

class TracedTask(app.Task):
    """Base task with OpenTelemetry tracing."""
    
    def apply_async(self, args=None, kwargs=None, **options):
        # Inject trace context into task headers
        headers = options.get("headers", {})
        carrier = {}
        inject(carrier)
        headers["traceparent"] = carrier.get("traceparent")
        options["headers"] = headers
        return super().apply_async(args, kwargs, **options)
    
    def __call__(self, *args, **kwargs):
        # Extract trace context from task headers
        headers = self.request.headers or {}
        ctx = extract(headers)
        token = attach(ctx)
        
        try:
            with tracer.start_as_current_span(
                f"celery.task.{self.name}",
                kind=trace.SpanKind.CONSUMER,
                attributes={
                    "messaging.system": "celery",
                    "messaging.destination": self.name,
                    "celery.task_id": self.request.id,
                }
            ) as span:
                return self.run(*args, **kwargs)
        finally:
            detach(token)

@app.task(base=TracedTask, bind=True)
def process_appointment(self, appointment_id: str):
    """Process appointment with tracing."""
    current_span = trace.get_current_span()
    current_span.set_attribute("appointment.id", appointment_id)
    
    # Business logic
    with tracer.start_as_current_span("validate_appointment"):
        appointment = validate_appointment(appointment_id)
    
    with tracer.start_as_current_span("send_notifications"):
        send_notifications(appointment)
    
    return {"status": "completed", "appointment_id": appointment_id}
```

---

## TypeScript/Node.js

### Installation

```bash
npm install @opentelemetry/api @opentelemetry/sdk-node \
    @opentelemetry/exporter-trace-otlp-grpc \
    @opentelemetry/auto-instrumentations-node \
    @opentelemetry/instrumentation-http \
    @opentelemetry/instrumentation-express \
    @opentelemetry/instrumentation-pg \
    @opentelemetry/instrumentation-redis \
    @opentelemetry/instrumentation-ioredis
```

### Basic Setup

```typescript
// tracing.ts
import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';
import { Resource } from '@opentelemetry/resources';
import {
  SemanticResourceAttributes,
  SemanticAttributes,
} from '@opentelemetry/semantic-conventions';
import { ParentBasedTraceIdRatioSampler } from '@opentelemetry/sdk-trace-base';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { context, propagation, trace, SpanStatusCode } from '@opentelemetry/api';

interface TracingConfig {
  serviceName: string;
  serviceVersion: string;
  environment: string;
  samplingRate?: number;
}

export function initTracing(config: TracingConfig): NodeSDK {
  const samplingRate = config.samplingRate ?? 0.01; // 1% default

  const sdk = new NodeSDK({
    traceExporter: new OTLPTraceExporter({
      url: 'tempo-distributor.observability.svc.cluster.local:4317',
      compression: 'gzip',
    }),
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: config.serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]: config.serviceVersion,
      [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: config.environment,
      'host.name': process.env.HOSTNAME || 'unknown',
      'tenant.id': process.env.TENANT_ID || 'default',
    }),
    sampler: new ParentBasedTraceIdRatioSampler(samplingRate),
    instrumentations: [
      getNodeAutoInstrumentations({
        // Configure specific instrumentations
        '@opentelemetry/instrumentation-fs': {
          enabled: false, // Too noisy
        },
        '@opentelemetry/instrumentation-http': {
          enabled: true,
          ignoreIncomingPaths: ['/health', '/ready', '/metrics'],
        },
      }),
    ],
  });

  // Set global propagator (W3C Trace Context)
  propagation.setGlobalPropagator(new W3CTraceContextPropagator());

  sdk.start();
  return sdk;
}

// Graceful shutdown
export async function shutdownTracing(sdk: NodeSDK): Promise<void> {
  await sdk.shutdown();
}
```

### Express.js Integration

```typescript
// app.ts
import express, { Request, Response, NextFunction } from 'express';
import { trace, context, SpanStatusCode, SpanKind } from '@opentelemetry/api';
import { initTracing, shutdownTracing } from './tracing';

const sdk = initTracing({
  serviceName: 'billing-service',
  serviceVersion: '1.0.0',
  environment: 'production',
  samplingRate: 0.01,
});

const app = express();
const tracer = trace.getTracer('billing-service');

// Middleware to extract trace context and add request info
app.use((req: Request, res: Response, next: NextFunction) => {
  const currentSpan = trace.getActiveSpan();
  
  if (currentSpan) {
    // Add request attributes
    currentSpan.setAttributes({
      [SemanticAttributes.HTTP_METHOD]: req.method,
      [SemanticAttributes.HTTP_URL]: req.url,
      [SemanticAttributes.HTTP_TARGET]: req.path,
      [SemanticAttributes.HTTP_HOST]: req.headers.host,
      [SemanticAttributes.HTTP_USER_AGENT]: req.headers['user-agent'],
      [SemanticAttributes.HTTP_SCHEME]: req.protocol,
    });

    // Extract and set correlation ID
    const correlationId = req.headers['x-correlation-id'] || req.headers['x-request-id'];
    if (correlationId) {
      currentSpan.setAttribute('correlation.id', correlationId as string);
    }

    // Extract tenant ID
    const tenantId = req.headers['x-tenant-id'];
    if (tenantId) {
      currentSpan.setAttribute('tenant.id', tenantId as string);
    }
  }

  // Track response
  res.on('finish', () => {
    if (currentSpan) {
      currentSpan.setAttribute(SemanticAttributes.HTTP_STATUS_CODE, res.statusCode);
      
      if (res.statusCode >= 400) {
        currentSpan.setStatus({
          code: SpanStatusCode.ERROR,
          message: `HTTP ${res.statusCode}`,
        });
      }
    }
  });

  next();
});

// API endpoint with manual instrumentation
app.post('/api/v1/billing/invoices', async (req: Request, res: Response) => {
  const { tenant_id, patient_id, items } = req.body;

  // Create nested span for business logic
  const result = await tracer.startActiveSpan(
    'create_invoice',
    { kind: SpanKind.INTERNAL },
    async (span) => {
      try {
        span.setAttributes({
          'tenant.id': tenant_id,
          'patient.id': patient_id,
          'invoice.items_count': items.length,
        });

        // Calculate totals
        const totals = await tracer.startActiveSpan(
          'calculate_totals',
          async (calcSpan) => {
            const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
            const tax = subtotal * 0.18; // 18% GST
            const total = subtotal + tax;
            
            calcSpan.setAttributes({
              'billing.subtotal': subtotal,
              'billing.tax': tax,
              'billing.total': total,
            });
            calcSpan.end();
            
            return { subtotal, tax, total };
          }
        );

        // Save to database
        const invoice = await tracer.startActiveSpan(
          'save_invoice',
          { attributes: { 'db.system': 'postgresql', 'db.operation': 'INSERT' } },
          async (dbSpan) => {
            const invoice = await db.invoices.create({
              tenant_id,
              patient_id,
              items,
              ...totals,
              status: 'pending',
            });
            
            dbSpan.setAttribute('db.rows_affected', 1);
            dbSpan.setAttribute('invoice.id', invoice.id);
            dbSpan.end();
            
            return invoice;
          }
        );

        span.setAttribute('invoice.id', invoice.id);
        span.setStatus({ code: SpanStatusCode.OK });
        
        return invoice;
      } catch (error) {
        span.recordException(error as Error);
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: (error as Error).message,
        });
        throw error;
      } finally {
        span.end();
      }
    }
  );

  res.json(result);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await shutdownTracing(sdk);
  process.exit(0);
});

export default app;
```

### gRPC Instrumentation

```typescript
// grpc-server.ts
import * as grpc from '@grpc/grpc-js';
import { trace, context, SpanKind, SpanStatusCode } from '@opentelemetry/api';
import { GrpcInstrumentation } from '@opentelemetry/instrumentation-grpc';

const tracer = trace.getTracer('grpc-service');

// Server interceptor for tracing
function tracingInterceptor(
  methodDescriptor: grpc.MethodDefinition<any, any>,
  call: grpc.ServerUnaryCall<any, any>,
  next: grpc.NextUnaryCall<any, any>
): Promise<any> {
  const metadata = call.metadata.getMap();
  
  return tracer.startActiveSpan(
    `grpc.${methodDescriptor.path}`,
    {
      kind: SpanKind.SERVER,
      attributes: {
        'rpc.system': 'grpc',
        'rpc.service': methodDescriptor.service,
        'rpc.method': methodDescriptor.path,
        'rpc.grpc.status_code': 0,
      },
    },
    async (span) => {
      try {
        // Extract trace context from metadata
        const traceparent = metadata['traceparent'] as string;
        if (traceparent) {
          span.setAttribute('trace.parent', traceparent);
        }

        // Execute the actual call
        const result = await next(call);
        
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.recordException(error as Error);
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: (error as Error).message,
        });
        throw error;
      } finally {
        span.end();
      }
    }
  );
}

// Client interceptor for injecting trace context
function clientTracingInterceptor(
  options: grpc.CallOptions,
  nextCall: (options: grpc.CallOptions) => grpc.ClientUnaryCall
): grpc.ClientUnaryCall {
  const call = nextCall(options);
  
  // Get current span and inject context
  const span = trace.getActiveSpan();
  if (span) {
    const carrier = {};
    propagation.inject(context.active(), carrier);
    
    // Add traceparent to metadata
    if (carrier['traceparent']) {
      const metadata = options.metadata || new grpc.Metadata();
      metadata.set('traceparent', carrier['traceparent']);
    }
  }
  
  return call;
}
```

---

## Trace Provider Configuration

### Common Configuration Options

```yaml
# Standard configuration for all services
tracing:
  # Service identification
  service_name: "${SERVICE_NAME}"
  service_version: "${SERVICE_VERSION}"
  environment: "${ENVIRONMENT:production}"
  
  # OTLP export configuration
  otlp:
    endpoint: "tempo-distributor.observability.svc.cluster.local:4317"
    protocol: "grpc"  # or "http/protobuf"
    insecure: true    # set to false for TLS
    timeout: "30s"
    compression: "gzip"
  
  # Batch processing
  batch:
    max_queue_size: 2048
    max_export_batch_size: 512
    schedule_delay: "5s"
    export_timeout: "30s"
  
  # Sampling configuration
  sampling:
    strategy: "parent_based"
    default_rate: 0.01  # 1% default
    parent_respects_remote: true
  
  # Resource attributes
  resource:
    host.name: "${HOSTNAME}"
    tenant.id: "${TENANT_ID:default}"
    deployment.region: "blr1"
    deployment.cluster: "doks-blr1"
```

### Environment Variables

```bash
# Required
export OTEL_SERVICE_NAME="api-service"
export OTEL_EXPORTER_OTLP_ENDPOINT="tempo-distributor.observability.svc.cluster.local:4317"
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc"

# Optional with defaults
export OTEL_EXPORTER_OTLP_INSECURE="true"
export OTEL_TRACES_SAMPLER="parentbased_traceidratio"
export OTEL_TRACES_SAMPLER_ARG="0.01"
export OTEL_RESOURCE_ATTRIBUTES="deployment.environment=production,deployment.region=blr1"
export OTEL_BSP_MAX_QUEUE_SIZE="2048"
export OTEL_BSP_MAX_EXPORT_BATCH_SIZE="512"
export OTEL_BSP_SCHEDULE_DELAY="5000"
export OTEL_BSP_EXPORT_TIMEOUT="30000"
```

---

## Automatic Instrumentation

### HTTP Server Auto-Instrumentation

All HTTP frameworks should be automatically instrumented to capture:

| Attribute | Description | Example |
|-----------|-------------|---------|
| `http.method` | HTTP method | `GET`, `POST` |
| `http.url` | Full request URL | `https://api.khanect.com/v1/patients` |
| `http.target` | Request target | `/v1/patients` |
| `http.host` | Request host | `api.khanect.com` |
| `http.scheme` | Protocol scheme | `https` |
| `http.status_code` | Response status | `200`, `404` |
| `http.response_size` | Response body size | `1234` |
| `http.user_agent` | User agent string | `Mozilla/5.0...` |

### Database Auto-Instrumentation

| Attribute | Description | Example |
|-----------|-------------|---------|
| `db.system` | Database type | `postgresql`, `redis` |
| `db.statement` | Query statement (sanitized) | `SELECT * FROM patients` |
| `db.operation` | Operation type | `SELECT`, `INSERT` |
| `db.user` | Database user | `app_user` |
| `db.name` | Database name | `khanect_prod` |
| `db.rows_affected` | Rows affected | `1`, `25` |

### Message Queue Auto-Instrumentation

| Attribute | Description | Example |
|-----------|-------------|---------|
| `messaging.system` | Message broker | `rabbitmq`, `kafka` |
| `messaging.destination` | Queue/topic name | `appointments.queue` |
| `messaging.operation` | Operation type | `send`, `receive` |
| `messaging.message_id` | Message identifier | `msg-12345` |

---

## Manual Span Creation

### When to Use Manual Spans

1. **Business Logic Operations**: Complex calculations, data transformations
2. **External Service Calls**: Third-party APIs without auto-instrumentation
3. **Background Jobs**: Async processing, scheduled tasks
4. **Cache Operations**: Redis, Memcached interactions
5. **File Operations**: Uploads, processing pipelines

### Best Practices

```go
// Good: Meaningful span names, proper nesting
ctx, span := tracer.Start(ctx, "process_payment",
    trace.WithAttributes(
        attribute.String("payment.method", "card"),
        attribute.String("payment.provider", "stripe"),
    ),
)
defer span.End()

// Process validation
ctx, validationSpan := tracer.Start(ctx, "validate_payment")
// ... validation logic
validationSpan.End()

// Process charge
ctx, chargeSpan := tracer.Start(ctx, "charge_payment")
// ... charging logic
chargeSpan.End()
```

### Span Naming Conventions

| Operation | Good Name | Bad Name |
|-----------|-----------|----------|
| HTTP handler | `GET /api/v1/patients` | `handleRequest` |
| Database query | `db.query.patients.select` | `dbQuery` |
| External API | `http.stripe.charges.create` | `callStripe` |
| Business logic | `billing.calculate_invoice` | `calculate` |

---

## Adding Span Attributes

### Standard Attributes

```typescript
// HTTP attributes
span.setAttributes({
  [SemanticAttributes.HTTP_METHOD]: 'POST',
  [SemanticAttributes.HTTP_URL]: req.url,
  [SemanticAttributes.HTTP_STATUS_CODE]: res.statusCode,
});

// Database attributes
span.setAttributes({
  [SemanticAttributes.DB_SYSTEM]: 'postgresql',
  [SemanticAttributes.DB_STATEMENT]: 'SELECT * FROM patients WHERE id = $1',
  [SemanticAttributes.DB_OPERATION]: 'SELECT',
  [SemanticAttributes.DB_SQL_TABLE]: 'patients',
});

// Messaging attributes
span.setAttributes({
  [SemanticAttributes.MESSAGING_SYSTEM]: 'rabbitmq',
  [SemanticAttributes.MESSAGING_DESTINATION]: 'appointments.queue',
  [SemanticAttributes.MESSAGING_OPERATION]: 'send',
});
```

### Custom Attributes for Khanect

```typescript
// Multi-tenancy
span.setAttribute('tenant.id', tenantId);
span.setAttribute('tenant.tier', 'enterprise');

// Healthcare domain
span.setAttribute('patient.id', patientId);
span.setAttribute('patient.mrn', medicalRecordNumber);
span.setAttribute('encounter.id', encounterId);
span.setAttribute('provider.id', providerId);
span.setAttribute('facility.id', facilityId);

// Business context
span.setAttribute('billing.invoice_id', invoiceId);
span.setAttribute('appointment.id', appointmentId);
span.setAttribute('prescription.id', prescriptionId);

// Performance
span.setAttribute('cache.hit', true);
span.setAttribute('cache.ttl_seconds', 300);
span.setAttribute('queue.depth', 42);
```

### Sensitive Data Handling

```typescript
// NEVER include:
span.setAttribute('user.password', password); // ❌ NEVER
span.setAttribute('patient.ssn', ssn); // ❌ NEVER
span.setAttribute('payment.card_number', cardNumber); // ❌ NEVER
span.setAttribute('auth.token', jwtToken); // ❌ NEVER

// Instead, use safe identifiers:
span.setAttribute('user.id', userId); // ✅ OK
span.setAttribute('patient.id_hash', hash(patientId)); // ✅ OK
span.setAttribute('payment.method', 'card'); // ✅ OK (type only)
span.setAttribute('auth.provider', 'oauth2'); // ✅ OK
```

---

## Error Recording

### Recording Exceptions

```typescript
import { SpanStatusCode } from '@opentelemetry/api';

try {
  await processPayment(paymentData);
} catch (error) {
  // Record the exception
  span.recordException(error);
  
  // Set error status
  span.setStatus({
    code: SpanStatusCode.ERROR,
    message: error.message,
  });
  
  // Add error context
  span.setAttributes({
    'error.type': error.name,
    'error.code': error.code || 'UNKNOWN',
    'error.retryable': isRetryable(error),
    'error.source': 'payment_gateway',
  });
  
  throw error;
} finally {
  span.end();
}
```

### Error Semantic Conventions

```typescript
// HTTP errors
if (response.status >= 500) {
  span.setAttributes({
    'error.type': 'http_server_error',
    'error.code': response.status,
    'error.message': response.statusText,
  });
  span.setStatus({ code: SpanStatusCode.ERROR });
}

// Database errors
span.setAttributes({
  'error.type': 'db_connection_error',
  'error.code': err.code, // PostgreSQL error code
  'error.retryable': err.code === 'ECONNRESET',
});

// Validation errors
span.setAttributes({
  'error.type': 'validation_error',
  'error.field': err.field,
  'error.constraint': err.constraint,
});
```

---

## Context Propagation

### W3C Trace Context Format

```
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
             ^^ ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ ^^^^^^^^^^^^^^^^ ^^
             |  |                                |                |
             |  |                                |                Flags (sampled)
             |  |                                Parent Span ID
             |  Trace ID (32 hex chars)
             Version

tracestate: vendor=value,vendor2=value2
```

### Extracting Context from Incoming Requests

```typescript
// HTTP server - extract from headers
import { propagation, context, trace } from '@opentelemetry/api';

app.use((req, res, next) => {
  // Extract trace context from incoming request
  const extractedContext = propagation.extract(context.active(), req.headers);
  
  // Use extracted context for this request
  context.with(extractedContext, () => {
    // All spans created here will be children of the extracted span
    const span = trace.getActiveSpan();
    next();
  });
});
```

### Injecting Context into Outgoing Requests

```typescript
// HTTP client - inject into headers
import { propagation, context } from '@opentelemetry/api';
import axios from 'axios';

async function callExternalService(url: string, data: any) {
  const headers = {};
  
  // Inject current trace context into headers
  propagation.inject(context.active(), headers);
  
  // headers now contains traceparent if there's an active span
  const response = await axios.post(url, data, { headers });
  return response.data;
}
```

### Cross-Service Propagation Example

```typescript
// Service A: API Gateway
import { context, trace, propagation } from '@opentelemetry/api';

app.post('/api/v1/appointments', async (req, res) => {
  const span = trace.getActiveSpan();
  
  // Call Service B: Appointments
  const headers = {};
  propagation.inject(context.active(), headers);
  
  const appointment = await fetch('http://appointments-svc/appointments', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(req.body),
  });
  
  // Call Service C: Notifications
  await fetch('http://notifications-svc/notify', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ type: 'appointment_created', appointment }),
  });
  
  res.json(appointment);
});

// Service B: Appointments (automatic extraction)
// The trace context is automatically extracted by auto-instrumentation
app.post('/appointments', (req, res) => {
  // This span will have the same trace ID as Service A
  const span = trace.getActiveSpan();
  // ... handle request
});
```

### Manual Context Propagation

```go
// Go: Manual propagation for non-HTTP contexts
import "go.opentelemetry.io/otel/propagation"

// Create carrier (e.g., for message queue)
carrier := make(map[string]string)
propagator := propagation.TraceContext{}
propagator.Inject(ctx, propagation.MapCarrier(carrier))

// Send message with carrier
message := &Message{
    Body: body,
    Headers: carrier, // Contains traceparent
}
queue.Send(message)

// On receive side
receivedCarrier := propagation.MapCarrier(message.Headers)
ctx := propagator.Extract(context.Background(), receivedCarrier)
// Now ctx contains the trace context from the sender
```

---

## Quick Reference

### Span Kind Usage

| Kind | Use Case | Example |
|------|----------|---------|
| `SERVER` | Incoming request handler | HTTP server handling request |
| `CLIENT` | Outgoing request | HTTP client making request |
| `PRODUCER` | Message producer | Publishing to queue |
| `CONSUMER` | Message consumer | Processing from queue |
| `INTERNAL` | Internal operation | Business logic, calculations |

### Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| `UNSET` | Default | Span status not explicitly set |
| `OK` | Success | Operation completed successfully |
| `ERROR` | Failure | Operation failed, error recorded |

### Sampling Decision

| Decision | Description |
|----------|-------------|
| `DROP` | Don't sample, don't record |
| `RECORD_ONLY` | Record but don't sample (no export) |
| `RECORD_AND_SAMPLE` | Record and sample (export) |

---

## Validation Checklist

Before deploying instrumented services:

- [ ] Service name is set correctly
- [ ] OTLP endpoint is reachable
- [ ] W3C Trace Context is propagated
- [ ] Spans have meaningful names
- [ ] Errors are recorded with stack traces
- [ ] Sensitive data is not logged
- [ ] Parent spans properly close before children
- [ ] Context is propagated across service boundaries
- [ ] Batch processor is configured
- [ ] Sampling rate is appropriate for environment
