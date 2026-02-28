# EVID-P09-tracing-sampling-20260227.md

## Distributed Tracing Sampling Strategies

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 09 - Observability And Incident Baseline  
**Date:** 2026-02-27  
**Target:** BLR1 DOKS Cluster (Namespace: observability)

---

## Table of Contents

1. [Overview](#overview)
2. [Head-Based Sampling](#head-based-sampling)
3. [Tail-Based Sampling](#tail-based-sampling)
4. [Service-Based Sampling Rules](#service-based-sampling-rules)
5. [Adjusting Sampling Rates](#adjusting-sampling-rates)
6. [Cost Implications](#cost-implications)
7. [Sampling Configuration in Tempo](#sampling-configuration-in-tempo)
8. [Best Practices](#best-practices)

---

## Overview

Sampling is critical for managing the volume, cost, and performance of distributed tracing. Khanect Omni Health uses a hybrid sampling strategy combining head-based and tail-based sampling.

### Sampling Strategy Summary

| Environment | Head-Based Rate | Tail-Based | Purpose |
|-------------|-----------------|------------|---------|
| Production | 1% (0.01) | Errors + Slow traces | Balance cost and coverage |
| Staging | 10% (0.10) | All errors | Better debugging |
| Development | 100% (1.0) | N/A | Full visibility |
| Load Test | 0.1% (0.001) | Errors only | Extreme volume handling |

---

## Head-Based Sampling

### Description

Head-based sampling makes the sampling decision at the start of a trace (the "head"). Once a trace is started, all child spans follow the same decision.

### Advantages

- **Simple**: Decision made once, no coordination needed
- **Efficient**: No buffering required
- **Consistent**: Entire trace is either sampled or not

### Disadvantages

- **Cannot sample based on outcome**: Errors that occur later may be lost
- **May miss important traces**: Rare but critical traces may be dropped

### Configuration

```yaml
# tempo.yaml - Head-based sampling configuration
distributor:
  # Default rate for all traces
  # Override via per-tenant configuration
  
overrides:
  # Default global rate
  ingestion_rate_limit: 100000
  ingestion_burst_size: 200000
  
  # Per-tenant overrides (configured via runtime config)
  # tenant1:
  #   ingestion_rate_limit: 500000
  # tenant2:
  #   ingestion_rate_limit: 50000
```

### Application-Level Configuration

#### Go

```go
import sdktrace "go.opentelemetry.io/otel/sdk/trace"

// 1% sampling (production default)
tracerProvider := sdktrace.NewTracerProvider(
    sdktrace.WithSampler(sdktrace.ParentBased(
        sdktrace.TraceIDRatioBased(0.01),
    )),
)

// Always sample in development
if os.Getenv("ENV") == "development" {
    tracerProvider = sdktrace.NewTracerProvider(
        sdktrace.WithSampler(sdktrace.AlwaysSample()),
    )
}

// Never sample health checks
tracerProvider = sdktrace.NewTracerProvider(
    sdktrace.WithSampler(sdktrace.ParentBased(
        sdktrace.TraceIDRatioBased(0.01),
        sdktrace.WithRemoteParentNotSampled(sdktrace.NeverSample()),
        sdktrace.WithLocalParentNotSampled(sdktrace.NeverSample()),
    )),
)
```

#### Python

```python
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.sampling import (
    ParentBasedTraceIdRatio,
    ALWAYS_ON,
    ALWAYS_OFF,
)

# Production: 1% sampling
sampler = ParentBasedTraceIdRatio(0.01)
provider = TracerProvider(sampler=sampler)

# Development: Always sample
if os.getenv("ENV") == "development":
    provider = TracerProvider(sampler=ALWAYS_ON)

# Health checks: Never sample health endpoints
from opentelemetry.trace import SpanKind
from opentelemetry.sdk.trace.sampling import Sampler, SamplingResult, Decision

class HealthCheckSampler(Sampler):
    """Sampler that excludes health check traces."""
    
    def should_sample(self, context, trace_id, name, kind, attributes, links):
        if name in ("/health", "/ready", "/metrics"):
            return SamplingResult(Decision.DROP)
        return self._base_sampler.should_sample(
            context, trace_id, name, kind, attributes, links
        )
    
    def __init__(self, base_sampler):
        self._base_sampler = base_sampler
    
    def get_description(self):
        return f"HealthCheckSampler({self._base_sampler.get_description()})"
```

#### TypeScript/Node.js

```typescript
import { ParentBasedTraceIdRatioSampler } from '@opentelemetry/sdk-trace-base';

// Production: 1% sampling
const sampler = new ParentBasedTraceIdRatioSampler(0.01);

// Development: Always sample
const sampler = process.env.NODE_ENV === 'development' 
    ? new AlwaysOnSampler() 
    : new ParentBasedTraceIdRatioSampler(0.01);

// Custom sampler for excluding paths
class PathBasedSampler implements Sampler {
    private excludedPaths: string[];
    private baseSampler: Sampler;
    
    constructor(baseSampler: Sampler, excludedPaths: string[] = []) {
        this.baseSampler = baseSampler;
        this.excludedPaths = excludedPaths;
    }
    
    shouldSample(
        context: Context,
        traceId: string,
        spanName: string,
        spanKind: SpanKind,
        attributes: Attributes,
    ): SamplingResult {
        // Check if this is a health check
        const httpTarget = attributes[SemanticAttributes.HTTP_TARGET];
        if (typeof httpTarget === 'string') {
            for (const path of this.excludedPaths) {
                if (httpTarget.startsWith(path)) {
                    return { decision: SamplingDecision.NOT_RECORD };
                }
            }
        }
        
        return this.baseSampler.shouldSample(
            context, traceId, spanName, spanKind, attributes, links
        );
    }
    
    toString(): string {
        return `PathBasedSampler(${this.baseSampler.toString()})`;
    }
}

const sampler = new PathBasedSampler(
    new ParentBasedTraceIdRatioSampler(0.01),
    ['/health', '/ready', '/metrics']
);
```

### TraceID Ratio-Based Sampling

```
TraceID: 4bf92f3577b34da6a3ce929d0e0e4736
         └── Convert to integer
         
Sampling decision: (trace_id_as_int % 10000) < (rate * 10000)

Example with 1% rate:
- (0x4bf92f3577b34da6a3ce929d0e0e4736 % 10000) = 2874
- 2874 < 100 ? No → Don't sample

Example with 10% rate:
- 2874 < 1000 ? No → Don't sample

Example that WOULD be sampled at 1%:
- TraceID ending in ...0042
- 42 < 100 ? Yes → Sample
```

---

## Tail-Based Sampling

### Description

Tail-based sampling makes the decision after the trace completes, allowing selection based on the full trace data (errors, duration, attributes).

### Advantages

- **Outcome-aware**: Can sample based on errors or latency
- **Captures important traces**: Never miss critical failures
- **Cost-efficient**: Only stores interesting traces

### Disadvantages

- **Requires buffering**: Traces must be held until decision
- **More complex**: Needs coordination across services
- **Memory overhead**: Buffering increases memory usage

### Configuration in Tempo

Tempo does not natively support tail-based sampling at the collector level. Instead, use the OpenTelemetry Collector with the `tailsampling` processor.

```yaml
# otel-collector-config.yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318

processors:
  batch:
    timeout: 1s
    send_batch_size: 1024
    
  tailsampling:
    # Wait for this duration before making sampling decision
    decision_wait: 10s
    
    # Number of traces held in memory
    num_traces: 100000
    
    # Expected new traces per second (helps with memory pre-allocation)
    expected_new_traces_per_sec: 10000
    
    policies:
      # Policy 1: Sample all errors
      - name: errors
        type: status_code
        status_code: {status_codes: [ERROR]}
        
      # Policy 2: Sample slow traces (> 2 seconds)
      - name: slow
        type: latency
        latency: {threshold_ms: 2000}
        
      # Policy 3: Sample specific operations
      - name: important_operations
        type: string_attribute
        string_attribute:
          key: http.route
          values:
            - /api/v1/billing/charge
            - /api/v1/patients/transfer
            - /api/v1/prescriptions/create
          enabled_regex_matching: false
          
      # Policy 4: Sample based on custom attribute
      - name: high_priority
        type: string_attribute
        string_attribute:
          key: priority
          values: [high, critical]
          
      # Policy 5: Sample traces with specific tenant
      - name: enterprise_tenants
        type: string_attribute
        string_attribute:
          key: tenant.tier
          values: [enterprise, premium]
          
      # Policy 6: Probabilistic sampling for remaining traces
      - name: probabilistic
        type: probabilistic
        probabilistic: {sampling_percentage: 1.0}

exporters:
  otlp/tempo:
    endpoint: tempo-distributor.observability.svc.cluster.local:4317
    tls:
      insecure: true

service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [tailsampling, batch]
      exporters: [otlp/tempo]
```

### Tail Sampling Policies Explained

| Policy | Type | Criteria | Purpose |
|--------|------|----------|---------|
| `errors` | status_code | Trace contains ERROR status | Capture all failures |
| `slow` | latency | Duration > 2000ms | Capture performance issues |
| `important_operations` | string_attribute | Specific HTTP routes | Critical business flows |
| `high_priority` | string_attribute | priority=high/critical | Business-defined priority |
| `enterprise_tenants` | string_attribute | tenant.tier=enterprise | VIP customer traces |
| `probabilistic` | probabilistic | 1% of remaining traces | Baseline coverage |

### Decision Logic

```
┌─────────────────────────────────────────────────────────────────┐
│                     Tail Sampling Flow                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────┐     ┌──────────────┐     ┌──────────────────┐   │
│  │ Trace    │────▶│ Buffer for   │────▶│ Evaluate Policies │   │
│  │ Received │     │ decision_wait│     │                  │   │
│  └──────────┘     └──────────────┘     └────────┬─────────┘   │
│                                                 │              │
│                    ┌────────────────────────────┼─────────┐   │
│                    │                            │         │   │
│                    ▼                            ▼         │   │
│              ┌──────────┐                 ┌──────────┐    │   │
│              │ Policy 1 │── Match? ──Yes─▶│ SAMPLE   │    │   │
│              │ (errors) │         No      └──────────┘    │   │
│              └────┬─────┘                                 │   │
│                   │                                       │   │
│                   ▼                                       │   │
│              ┌──────────┐                 ┌──────────┐    │   │
│              │ Policy 2 │── Match? ──Yes─▶│ SAMPLE   │    │   │
│              │ (slow)   │         No      └──────────┘    │   │
│              └────┬─────┘                                 │   │
│                   │                                       │   │
│                   ▼                                       │   │
│              ┌──────────┐                 ┌──────────┐    │   │
│              │ Policy N │── Match? ──Yes─▶│ SAMPLE   │    │   │
│              │(probabil)│         No      └──────────┘    │   │
│              └────┬─────┘                                 │   │
│                   │                                       │   │
│                   └────────────────No──────────────────▶│   │
│                                                         ▼   │
│                                                 ┌──────────┐│
│                                                 │ DROP     ││
│                                                 └──────────┘│
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Service-Based Sampling Rules

### Per-Service Configuration

Different services may require different sampling rates based on their traffic patterns and importance.

```yaml
# sampling-config.yaml
services:
  # High-traffic edge services: lower sampling
  api-gateway:
    head_sampling_rate: 0.005  # 0.5%
    tail_sampling:
      - errors: true
      - latency_threshold_ms: 5000
      
  # Critical business services: higher sampling
  billing-service:
    head_sampling_rate: 0.05   # 5%
    tail_sampling:
      - errors: true
      - latency_threshold_ms: 1000
      - operations: ['/charge', '/refund', '/invoice']
      
  # Background workers: selective sampling
  notification-worker:
    head_sampling_rate: 0.01   # 1%
    tail_sampling:
      - errors: true
      - attributes:
          notification.priority: ['high', 'urgent']
          
  # Rare but critical operations: always sample
  patient-transfer:
    head_sampling_rate: 1.0    # 100%
    
  # Health check endpoints: never sample
  health-checks:
    head_sampling_rate: 0.0    # Never
```

### Implementation via OpenTelemetry Collector

```yaml
# otel-collector-config.yaml with service-specific rules
processors:
  routing:
    from_attribute: service.name
    table:
      - value: api-gateway
        exporters: [otlp/tempo-gateway]
      - value: billing-service
        exporters: [otlp/tempo-billing]
      - value: notification-worker
        exporters: [otlp/tempo-worker]
        
  # Different sampling configs per route
  probabilistic_sampler/gateway:
    sampling_percentage: 0.5
    
  probabilistic_sampler/billing:
    sampling_percentage: 5.0
    
  probabilistic_sampler/worker:
    sampling_percentage: 1.0

exporters:
  otlp/tempo-gateway:
    endpoint: tempo-distributor:4317
    
  otlp/tempo-billing:
    endpoint: tempo-distributor:4317
    
  otlp/tempo-worker:
    endpoint: tempo-distributor:4317

service:
  pipelines:
    traces/gateway:
      receivers: [otlp]
      processors: [probabilistic_sampler/gateway, batch]
      exporters: [otlp/tempo-gateway]
      
    traces/billing:
      receivers: [otlp]
      processors: [probabilistic_sampler/billing, batch]
      exporters: [otlp/tempo-billing]
      
    traces/worker:
      receivers: [otlp]
      processors: [probabilistic_sampler/worker, batch]
      exporters: [otlp/tempo-worker]
```

### Priority-Based Sampling

```typescript
// In your application code, mark high-priority traces
function processHighPriorityTransfer(ctx: Context, transfer: Transfer) {
    const span = trace.getActiveSpan();
    
    // Mark this trace for tail sampling
    span.setAttribute('priority', 'critical');
    span.setAttribute('patient.critical', true);
    span.setAttribute('transfer.icu', true);
    
    // Tail sampler will catch this via the 'high_priority' policy
    return executeTransfer(ctx, transfer);
}
```

---

## Adjusting Sampling Rates

### Dynamic Adjustment

Sampling rates should be adjusted based on:

1. **Traffic volume**: Higher traffic → Lower sampling
2. **Incident response**: During incidents → Increase sampling
3. **Performance analysis**: Debugging → Increase sampling temporarily
4. **Cost optimization**: Budget constraints → Decrease sampling

### Runtime Configuration

```bash
# Increase sampling during incident
kubectl set env deployment/api-gateway \
    OTEL_TRACES_SAMPLER_ARG="0.10"  # 10% during incident

# Return to normal after resolution
kubectl set env deployment/api-gateway \
    OTEL_TRACES_SAMPLER_ARG="0.01"  # Back to 1%

# Temporary debug session
kubectl set env deployment/billing-service \
    OTEL_TRACES_SAMPLER="always_on"  # 100% for debugging
```

### Feature Flag Integration

```typescript
// Using LaunchDarkly or similar for dynamic control
import * as ld from 'launchdarkly-node-server-sdk';

class FeatureFlagSampler implements Sampler {
    private ldClient: ld.LDClient;
    private defaultRate: number;
    
    shouldSample(context: Context, traceId: string, name: string): SamplingResult {
        // Check feature flag for this service
        const rate = this.ldClient.variation(
            `tracing-sampling-rate-${serviceName}`,
            { key: traceId },
            this.defaultRate
        );
        
        const threshold = Math.floor(rate * 10000);
        const traceIdValue = parseInt(traceId.slice(-4), 16) % 10000;
        
        return {
            decision: traceIdValue < threshold 
                ? SamplingDecision.RECORD_AND_SAMPLE 
                : SamplingDecision.DROP
        };
    }
}
```

---

## Cost Implications

### Storage Cost Calculation

```
Assumptions:
- Average trace size: 10 KB
- Requests per second: 10,000
- Traces per request: 5 (avg service chain)
- Total traces per second: 50,000

Storage per day (100% sampling):
50,000 traces/s × 10 KB × 86,400 s = 43.2 TB/day

Storage per day (1% sampling):
43.2 TB × 0.01 = 432 GB/day

Storage per day (with tail sampling for errors):
Base (1%): 432 GB
Errors (0.1% of all, 100% sampled): ~43 GB
Slow traces (0.5% of all, 100% sampled): ~216 GB
Total: ~691 GB/day

7-day retention:
691 GB × 7 = 4.8 TB

DigitalOcean Spaces cost:
$0.02/GB/month × 4,800 GB = $96/month (storage)
$0.01/GB (egress for queries) ≈ $20/month
Total: ~$116/month for 7-day retention
```

### Network Cost

```
Trace data volume (1% sampling):
- 50,000 traces/s × 0.01 = 500 traces/s
- 500 × 10 KB = 5 MB/s
- 5 MB/s × 8 = 40 Mbps
- Monthly: ~13 TB ingress

Collector processing overhead: ~20% additional
```

### Memory Cost for Tail Sampling

```
Tail Sampling Memory Requirements:
- num_traces: 100,000
- Average trace size: 10 KB
- Memory buffer: 100,000 × 10 KB = 1 GB
- Overhead (indexes, structures): ~50%
- Total: ~1.5 GB per collector instance

Recommendation: Run 2-3 collector replicas for HA
```

### Cost Optimization Strategies

| Strategy | Impact | Implementation |
|----------|--------|----------------|
| Reduce retention | -30% storage cost | 7d → 5d retention |
| Lower base sampling | -50% volume | 1% → 0.5% |
| Compress traces | -60% storage | Enable gzip |
| Filter health checks | -10% volume | Sampler exclusion |
| Sample by tenant tier | Variable | 10% free, 100% enterprise |

---

## Sampling Configuration in Tempo

### Tempo Overrides

```yaml
# tempo-overrides.yaml
overrides:
  # Default limits for all tenants
  defaults:
    ingestion:
      # Max traces per second per tenant
      rate_strategy: local
      rate_limit_bytes: 15000000  # 15 MB/s
      burst_size_bytes: 20000000  # 20 MB/s
      
    global:
      # Max trace size
      max_bytes_per_trace: 5000000  # 5 MB
      
    read:
      # Max results per query
      max_search_bytes_per_trace: 0  # 0 = unlimited
      
  # Per-tenant overrides
  tenants:
    tenant-enterprise-1:
      ingestion:
        rate_limit_bytes: 50000000  # 50 MB/s
      global:
        max_bytes_per_trace: 10000000  # 10 MB
        
    tenant-free-tier:
      ingestion:
        rate_limit_bytes: 5000000  # 5 MB/s
      global:
        max_bytes_per_trace: 1000000  # 1 MB
```

### Runtime Configuration

```yaml
# runtime.yaml
# These settings can be updated without restarting Tempo

overrides:
  # Enable for specific tenants
  "tenant-critical":
    metrics_generator:
      processors: [service-graphs, span-metrics]
      
  # Disable expensive processors for high-volume tenants
  "tenant-high-volume":
    metrics_generator:
      processors: []  # Disabled
```

---

## Best Practices

### 1. Start Conservative

```yaml
# Initial rollout
production:
  head_sampling: 0.1%  # Very conservative
  tail_sampling:
    errors: true
    slow_threshold: 5000ms

# Gradually increase after validation
production:
  head_sampling: 1%  # Standard rate
  tail_sampling:
    errors: true
    slow_threshold: 2000ms
```

### 2. Use Parent-Based Sampling

```go
// Always use ParentBased to respect upstream decisions
sdktrace.WithSampler(sdktrace.ParentBased(
    sdktrace.TraceIDRatioBased(0.01),
))

// This ensures:
// - If parent is sampled, child is sampled
// - If parent is not sampled, child uses local rate
// - Respects trace propagation across services
```

### 3. Monitor Sampling Effectiveness

```yaml
# Key metrics to track
sampling_metrics:
  - traces_received_total
  - traces_sampled_total
  - traces_dropped_total
  - tail_sampling_decision_latency
  - tail_sampling_traces_in_memory
  - tempo_discarded_spans_total
```

### 4. Test Sampling Configurations

```python
# Unit test your samplers
import unittest
from opentelemetry.sdk.trace.sampling import TraceIdRatioBased

class TestSampling(unittest.TestCase):
    def test_1_percent_sampling(self):
        sampler = TraceIdRatioBased(0.01)
        
        # Generate many trace IDs and check ratio
        sampled = 0
        total = 10000
        
        for i in range(total):
            trace_id = format(i, '032x')
            result = sampler.should_sample(
                None, int(trace_id, 16), "test", None, None, None
            )
            if result.decision == Decision.RECORD_AND_SAMPLE:
                sampled += 1
        
        # Should be approximately 1%
        self.assertAlmostEqual(sampled / total, 0.01, delta=0.005)
```

### 5. Document Your Sampling Strategy

```yaml
# sampling-strategy.md
strategy:
  name: "Hybrid Head + Tail Sampling"
  version: "2024.02.27"
  
  head_based:
    rate: 0.01
    rationale: "Capture 1% baseline for service graph and performance trends"
    
  tail_based:
    errors:
      rationale: "Never miss error traces for debugging"
    slow_traces:
      threshold_ms: 2000
      rationale: "Capture performance outliers"
    critical_operations:
      paths: ["/billing/charge", "/patient/transfer"]
      rationale: "Always trace financial and safety-critical operations"
      
  exclusions:
    health_checks: "/health, /ready, /metrics"
    static_assets: "*.js, *.css, *.png"
    
  adjustment_triggers:
    incident_mode: "Increase to 10% during active incidents"
    cost_alert: "Decrease to 0.5% if storage > 80%"
```

---

## Quick Reference

### Sampling Rate Selection Guide

| Scenario | Recommended Rate | Tail Sampling |
|----------|-----------------|---------------|
| New service onboarding | 100% | None |
| Low traffic (< 100 RPS) | 100% | None |
| Medium traffic (100-1000 RPS) | 10% | Errors only |
| High traffic (1K-10K RPS) | 1% | Errors + slow |
| Very high traffic (> 10K RPS) | 0.1% | Errors + slow + critical ops |
| Debug session | 100% | All |
| Performance testing | 0.01% | Errors only |

### Decision Matrix

| Trace Type | Head Sampled? | Tail Sampled? | Final |
|------------|--------------|---------------|-------|
| Normal, fast | Yes | No | Yes |
| Normal, slow | No | Yes | Yes |
| Error, fast | No | Yes | Yes |
| Critical operation | 1% | Yes | If either |
| Health check | No | No | No |
