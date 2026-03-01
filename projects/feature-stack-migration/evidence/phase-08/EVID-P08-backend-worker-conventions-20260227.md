# EVID-P08-backend-worker-conventions-20260227.md

## Worker Implementation Conventions

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 08 - Redis And Temporal Workflow Platform  
**Subagent:** Backend Platform Engineer (Subagent 3)  
**Date:** 2026-02-27  
**Status:** Complete

---

## Table of Contents

1. [Worker Structure and Lifecycle](#worker-structure-and-lifecycle)
2. [Task Queue Registration](#task-queue-registration)
3. [Workflow Registration](#workflow-registration)
4. [Activity Registration](#activity-registration)
5. [Graceful Shutdown](#graceful-shutdown)
6. [Health Checks](#health-checks)
7. [Worker Identity and Versioning](#worker-identity-and-versioning)
8. [Worker Metrics](#worker-metrics)
9. [Deployment Patterns](#deployment-patterns)
10. [Log Correlation](#log-correlation)

---

## Worker Structure and Lifecycle

### Standard Worker Structure (Go)

```go
// backend/temporal/worker/worker.go
package worker

import (
	"context"
	"fmt"
	"os"
	"os/signal"
	"sync"
	"syscall"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
)

// StandardWorker provides production-ready worker implementation
type StandardWorker struct {
	client       client.Client
	worker       worker.Worker
	taskQueue    string
	options      worker.Options
	workflows    []interface{}
	activities   []interface{}
	shutdownWg   sync.WaitGroup
	shutdownChan chan struct{}
}

// NewStandardWorker creates a configured worker
func NewStandardWorker(c client.Client, taskQueue string, options worker.Options) *StandardWorker {
	return &StandardWorker{
		client:       c,
		taskQueue:    taskQueue,
		options:      options,
		workflows:    make([]interface{}, 0),
		activities:   make([]interface{}, 0),
		shutdownChan: make(chan struct{}),
	}
}

func (w *StandardWorker) RegisterWorkflow(workflow interface{}) {
	w.workflows = append(w.workflows, workflow)
}

func (w *StandardWorker) RegisterActivity(activity interface{}) {
	w.activities = append(w.activities, activity)
}

func (w *StandardWorker) Build() error {
	w.worker = worker.New(w.client, w.taskQueue, w.options)
	for _, wf := range w.workflows {
		w.worker.RegisterWorkflow(wf)
	}
	for _, act := range w.activities {
		w.worker.RegisterActivity(act)
	}
	return nil
}

func (w *StandardWorker) Run(ctx context.Context) error {
	if w.worker == nil {
		if err := w.Build(); err != nil {
			return err
		}
	}

	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)

	workerErrChan := make(chan error, 1)
	go func() {
		workerErrChan <- w.worker.Run(w.shutdownChan)
	}()

	select {
	case <-ctx.Done():
		return w.shutdown()
	case sig := <-sigChan:
		fmt.Printf("Received signal: %v, initiating shutdown...\n", sig)
		return w.shutdown()
	case err := <-workerErrChan:
		return err
	}
}

func (w *StandardWorker) shutdown() error {
	close(w.shutdownChan)
	done := make(chan struct{})
	go func() {
		w.worker.Stop()
		close(done)
	}()

	select {
	case <-done:
		fmt.Println("Worker shutdown completed gracefully")
		return nil
	case <-time.After(30 * time.Second):
		return fmt.Errorf("worker shutdown timed out")
	}
}
```

---

## Task Queue Registration

### Task Queue Naming Conventions

```
Format: {service}-{domain}-{priority}

Examples:
- appointments-default          # General appointment operations
- appointments-priority         # Urgent appointment operations
- billing-default               # Billing operations
- notifications-email           # Email notifications
- ai-image-analysis             # AI image processing
- compliance-audit              # Audit operations
```

### Task Queue Configuration

```go
// backend/temporal/worker/queues.go
package worker

import (
	"time"
	"go.temporal.io/sdk/worker"
)

// TaskQueueConfig defines queue-specific settings
type TaskQueueConfig struct {
	Name                                    string
	MaxConcurrentActivityExecutionSize      int
	MaxConcurrentWorkflowTaskExecutionSize  int
	WorkerActivitiesPerSecond               float64
}

var DefaultQueue = TaskQueueConfig{
	Name:                                   "khanect-default",
	MaxConcurrentActivityExecutionSize:     100,
	MaxConcurrentWorkflowTaskExecutionSize: 50,
	WorkerActivitiesPerSecond:              100.0,
}

var PriorityQueue = TaskQueueConfig{
	Name:                                   "khanect-priority",
	MaxConcurrentActivityExecutionSize:     200,
	MaxConcurrentWorkflowTaskExecutionSize: 100,
	WorkerActivitiesPerSecond:              200.0,
}

func (c TaskQueueConfig) ToOptions() worker.Options {
	return worker.Options{
		MaxConcurrentActivityExecutionSize:     c.MaxConcurrentActivityExecutionSize,
		MaxConcurrentWorkflowTaskExecutionSize: c.MaxConcurrentWorkflowTaskExecutionSize,
		WorkerActivitiesPerSecond:              c.WorkerActivitiesPerSecond,
		MaxHeartbeatThrottleInterval:           60 * time.Second,
		DefaultHeartbeatThrottleInterval:       30 * time.Second,
	}
}
```

---

## Workflow Registration

```go
// backend/temporal/worker/registration.go
package worker

import (
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
	"khanect/backend/workflows/appointments"
	"khanect/backend/workflows/billing"
)

// RegisterAppointmentWorker registers appointment workflows
func RegisterAppointmentWorker(c client.Client) *StandardWorker {
	w := NewStandardWorker(c, "appointments-default", DefaultQueue.ToOptions())

	// Workflows
	w.RegisterWorkflow(appointments.BookingWorkflow)
	w.RegisterWorkflow(appointments.CancellationWorkflow)
	w.RegisterWorkflow(appointments.RescheduleWorkflow)

	// Activities
	acts := &appointments.Activities{}
	w.RegisterActivity(acts.CheckAvailability)
	w.RegisterActivity(acts.ReserveSlot)
	w.RegisterActivity(acts.ConfirmAppointment)
	w.RegisterActivity(acts.SendBookingNotification)

	return w
}

// RegisterBillingWorker registers billing workflows
func RegisterBillingWorker(c client.Client) *StandardWorker {
	w := NewStandardWorker(c, "billing-default", DefaultQueue.ToOptions())

	w.RegisterWorkflow(billing.InvoiceWorkflow)
	w.RegisterWorkflow(billing.RefundWorkflow)

	acts := &billing.Activities{}
	w.RegisterActivity(acts.GenerateInvoice)
	w.RegisterActivity(acts.ProcessPayment)
	w.RegisterActivity(acts.SendReceipt)

	return w
}
```

---

## Activity Registration

```go
// backend/workflows/appointments/activities.go
package appointments

import (
	"khanect/backend/services"
)

// Activities holds dependencies for appointment activities
type Activities struct {
	AppointmentRepo services.AppointmentRepository
	NotificationSvc services.NotificationService
	AuditLog        services.AuditLogger
}

func NewActivities(repo services.AppointmentRepository, notif services.NotificationService, audit services.AuditLogger) *Activities {
	return &Activities{
		AppointmentRepo: repo,
		NotificationSvc: notif,
		AuditLog:        audit,
	}
}
```

---

## Graceful Shutdown

```go
// backend/temporal/worker/shutdown.go
package worker

import (
	"context"
	"fmt"
	"time"
)

// GracefulShutdown handles worker shutdown with active task completion
func GracefulShutdown(w worker.Worker, timeout time.Duration) error {
	fmt.Println("Initiating graceful shutdown...")

	// Create deadline context
	ctx, cancel := context.WithTimeout(context.Background(), timeout)
	defer cancel()

	// Stop accepting new tasks
	done := make(chan struct{})
	go func() {
		w.Stop()
		close(done)
	}()

	select {
	case <-done:
		fmt.Println("All active tasks completed")
		return nil
	case <-ctx.Done():
		return fmt.Errorf("shutdown timed out after %v", timeout)
	}
}
```

### Shutdown Behavior by Task Type

| Task State | Behavior | Timeout |
|------------|----------|---------|
| Workflow decision | Complete current decision | 10s |
| Activity execution | Wait for completion | 30s |
| Local activity | Wait for completion | 10s |
| Heartbeat activity | Send final heartbeat | 5s |

---

## Health Checks

```go
// backend/temporal/worker/health.go
package worker

import (
	"context"
	"encoding/json"
	"net/http"
	"sync"
	"time"
)

// HealthChecker provides health check endpoints
type HealthChecker struct {
	mu          sync.RWMutex
	isHealthy   bool
	lastPoll    time.Time
	worker      worker.Worker
}

func NewHealthChecker(w worker.Worker) *HealthChecker {
	return &HealthChecker{
		isHealthy: true,
		worker:    w,
		lastPoll:  time.Now(),
	}
}

func (h *HealthChecker) Start(port int) error {
	http.HandleFunc("/health", h.healthHandler)
	http.HandleFunc("/ready", h.readinessHandler)
	return http.ListenAndServe(fmt.Sprintf(":%d", port), nil)
}

func (h *HealthChecker) healthHandler(w http.ResponseWriter, r *http.Request) {
	h.mu.RLock()
	healthy := h.isHealthy
	lastPoll := h.lastPoll
	h.mu.RUnlock()

	status := map[string]interface{}{
		"status":    map[bool]string{true: "healthy", false: "unhealthy"}[healthy],
		"last_poll": lastPoll,
		"timestamp": time.Now(),
	}

	code := http.StatusOK
	if !healthy {
		code = http.StatusServiceUnavailable
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(status)
}

func (h *HealthChecker) readinessHandler(w http.ResponseWriter, r *http.Request) {
	// Check if worker is processing tasks
	status := map[string]interface{}{
		"ready":     h.isHealthy,
		"timestamp": time.Now(),
	}

	w.Header().Set("Content-Type", "application/json")
	if h.isHealthy {
		w.WriteHeader(http.StatusOK)
	} else {
		w.WriteHeader(http.StatusServiceUnavailable)
	}
	json.NewEncoder(w).Encode(status)
}
```

---

## Worker Identity and Versioning

```go
// backend/temporal/worker/identity.go
package worker

import (
	"fmt"
	"os"
	"runtime"
)

// WorkerIdentity provides unique worker identification
type WorkerIdentity struct {
	Host        string
	ProcessID   int
	WorkerType  string
	Version     string
	BuildInfo   string
}

func NewWorkerIdentity(workerType, version string) WorkerIdentity {
	host, _ := os.Hostname()
	return WorkerIdentity{
		Host:       host,
		ProcessID:  os.Getpid(),
		WorkerType: workerType,
		Version:    version,
		BuildInfo:  fmt.Sprintf("go-%s", runtime.Version()),
	}
}

func (i WorkerIdentity) String() string {
	return fmt.Sprintf("%s@%s:%d-v%s", i.WorkerType, i.Host, i.ProcessID, i.Version)
}

// Versioning Strategy
const (
	// Use for backward-compatible changes
	CompatibleVersion = "1.0.x"
	// Use for breaking changes requiring new task queue
	BreakingVersion = "2.0.0"
)
```

### Deployment Versioning

```yaml
# deployment/worker-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: temporal-worker-appointments
  labels:
    app: temporal-worker
    domain: appointments
    version: "1.2.3"
spec:
  replicas: 3
  selector:
    matchLabels:
      app: temporal-worker
      domain: appointments
  template:
    metadata:
      labels:
        app: temporal-worker
        domain: appointments
        version: "1.2.3"
    spec:
      containers:
      - name: worker
        image: khanect/temporal-worker:1.2.3
        env:
        - name: WORKER_VERSION
          value: "1.2.3"
        - name: WORKER_TYPE
          value: "appointments"
```

---

## Worker Metrics

```go
// backend/temporal/worker/metrics.go
package worker

import (
	"github.com/prometheus/client_golang/prometheus"
)

var (
	// Worker task metrics
	workerTasksStarted = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "temporal_worker_tasks_started_total",
			Help: "Total number of tasks started by worker",
		},
		[]string{"task_queue", "task_type"},
	)

	workerTasksCompleted = prometheus.NewCounterVec(
		prometheus.CounterOpts{
			Name: "temporal_worker_tasks_completed_total",
			Help: "Total number of tasks completed by worker",
		},
		[]string{"task_queue", "task_type", "status"},
	)

	workerTaskDuration = prometheus.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "temporal_worker_task_duration_seconds",
			Help:    "Task execution duration",
			Buckets: prometheus.DefBuckets,
		},
		[]string{"task_queue", "task_type"},
	)

	workerPollLatency = prometheus.NewHistogramVec(
		prometheus.HistogramOpts{
			Name:    "temporal_worker_poll_latency_seconds",
			Help:    "Time spent polling for tasks",
			Buckets: []float64{.001, .005, .01, .025, .05, .1, .25, .5, 1},
		},
		[]string{"task_queue"},
	)
)

func init() {
	prometheus.MustRegister(workerTasksStarted)
	prometheus.MustRegister(workerTasksCompleted)
	prometheus.MustRegister(workerTaskDuration)
	prometheus.MustRegister(workerPollLatency)
}
```

---

## Deployment Patterns

### Kubernetes Deployment

```yaml
# deployment/temporal-worker.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: temporal-worker
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: temporal-worker
  template:
    metadata:
      labels:
        app: temporal-worker
    spec:
      terminationGracePeriodSeconds: 60
      containers:
      - name: worker
        image: khanect/temporal-worker:latest
        command: ["/app/worker"]
        args:
        - --task-queue=khanect-default
        - --worker-count=10
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        env:
        - name: TEMPORAL_HOST
          valueFrom:
            configMapKeyRef:
              name: temporal-config
              key: host
        - name: TEMPORAL_NAMESPACE
          valueFrom:
            configMapKeyRef:
              name: temporal-config
              key: namespace
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 5
        lifecycle:
          preStop:
            exec:
              command: ["/bin/sh", "-c", "sleep 30"]
```

### Multi-Queue Worker Deployment

```go
// backend/cmd/worker/main.go
package main

import (
	"context"
	"os"
	"os/signal"
	"syscall"

	"khanect/backend/temporal"
	"khanect/backend/temporal/worker"
)

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	// Setup signal handling
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, syscall.SIGINT, syscall.SIGTERM)
	go func() {
		<-sigChan
		cancel()
	}()

	// Create Temporal client
	client, err := temporal.NewClient(temporal.Config{
		HostPort:  os.Getenv("TEMPORAL_HOST"),
		Namespace: os.Getenv("TEMPORAL_NAMESPACE"),
	})
	if err != nil {
		panic(err)
	}
	defer client.Close()

	// Start multiple workers
	workers := []*worker.StandardWorker{
		worker.RegisterAppointmentWorker(client),
		worker.RegisterBillingWorker(client),
		worker.RegisterNotificationWorker(client),
	}

	// Run all workers
	var wg sync.WaitGroup
	for _, w := range workers {
		wg.Add(1)
		go func(w *worker.StandardWorker) {
			defer wg.Done()
			if err := w.Run(ctx); err != nil {
				log.Printf("Worker error: %v", err)
			}
		}(w)
	}

	wg.Wait()
}
```

---

## Log Correlation

```go
// backend/temporal/worker/logging.go
package worker

import (
	"context"

	"go.temporal.io/sdk/activity"
	"go.temporal.io/sdk/log"
	"go.temporal.io/sdk/workflow"
)

// CorrelatedLogger adds correlation IDs to logs
type CorrelatedLogger struct {
	logger log.Logger
}

func NewCorrelatedLogger(l log.Logger) *CorrelatedLogger {
	return &CorrelatedLogger{logger: l}
}

func (c *CorrelatedLogger) Debug(msg string, keyvals ...interface{}) {
	c.logger.Debug(msg, c.addCorrelationFields(keyvals...)...)
}

func (c *CorrelatedLogger) Info(msg string, keyvals ...interface{}) {
	c.logger.Info(msg, c.addCorrelationFields(keyvals...)...)
}

func (c *CorrelatedLogger) Warn(msg string, keyvals ...interface{}) {
	c.logger.Warn(msg, c.addCorrelationFields(keyvals...)...)
}

func (c *CorrelatedLogger) Error(msg string, keyvals ...interface{}) {
	c.logger.Error(msg, c.addCorrelationFields(keyvals...)...)
}

func (c *CorrelatedLogger) addCorrelationFields(keyvals ...interface{}) []interface{} {
	// Add standard correlation fields
	return append([]interface{}{
		"service", "khanect-worker",
		"version", os.Getenv("WORKER_VERSION"),
	}, keyvals...)
}

// WorkflowLogger creates logger with workflow context
func WorkflowLogger(ctx workflow.Context) log.Logger {
	info := workflow.GetInfo(ctx)
	return log.With(
		workflow.GetLogger(ctx),
		"workflow_id", info.WorkflowExecution.ID,
		"run_id", info.WorkflowExecution.RunID,
		"workflow_type", info.WorkflowType.Name,
	)
}

// ActivityLogger creates logger with activity context
func ActivityLogger(ctx context.Context) log.Logger {
	info := activity.GetInfo(ctx)
	return log.With(
		activity.GetLogger(ctx),
		"activity_id", info.ActivityID,
		"activity_type", info.ActivityType.Name,
		"workflow_id", info.WorkflowExecution.ID,
		"attempt", info.Attempt,
	)
}
```

### Log Format (JSON)

```json
{
  "timestamp": "2024-03-15T10:30:00Z",
  "level": "INFO",
  "message": "Appointment booking completed",
  "service": "khanect-worker",
  "version": "1.2.3",
  "workflow_id": "booking-123",
  "run_id": "abc-def-123",
  "workflow_type": "AppointmentBookingWorkflow",
  "activity_id": "activity-456",
  "activity_type": "ConfirmAppointment",
  "attempt": 1,
  "tenant_id": "tenant-1",
  "patient_id": "pt-789",
  "duration_ms": 150
}
```

---

## Summary

| Convention | Purpose | Implementation |
|------------|---------|----------------|
| StandardWorker | Worker lifecycle management | Go struct with graceful shutdown |
| Task Queue Naming | Organize work by domain | `{service}-{domain}-{priority}` |
| Health Checks | Kubernetes integration | HTTP endpoints on port 8080 |
| Identity | Debugging and tracing | `{type}@{host}:{pid}-v{version}` |
| Metrics | Observability | Prometheus counters/histograms |
| Log Correlation | Debugging | Workflow/Activity context in logs |

---

**End of Document**
