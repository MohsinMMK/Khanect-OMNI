# Phase 08 QA Acceptance Test Procedures

**Project:** Khanect Omni Health - Stack Migration  
**Phase:** 08 - Redis And Temporal Workflow Platform  
**Document Version:** 1.0.0  
**Date:** 2026-02-27  
**Tester:** QA Validation Team  

---

## Table of Contents

1. [Test Environment](#test-environment)
2. [Redis Connectivity Tests](#redis-connectivity-tests)
3. [Redis Operations Tests](#redis-operations-tests)
4. [Redis Persistence Tests](#redis-persistence-tests)
5. [Redis Pub/Sub Tests](#redis-pubsub-tests)
6. [Temporal Server Health Tests](#temporal-server-health-tests)
7. [Temporal Namespace Tests](#temporal-namespace-tests)
8. [Temporal Workflow Execution Tests](#temporal-workflow-execution-tests)
9. [Temporal Activity Tests](#temporal-activity-tests)
10. [Temporal Signal Tests](#temporal-signal-tests)
11. [Temporal Query Tests](#temporal-query-tests)
12. [Queue Behavior Tests](#queue-behavior-tests)

---

## Test Environment

| Parameter | Value |
|-----------|-------|
| Environment | `data` namespace (Kubernetes) |
| Redis Host | `redis.data.svc.cluster.local:6379` |
| Redis Version | 7.2+ |
| Temporal Frontend | `temporal-frontend.data.svc.cluster.local:7233` |
| Temporal Web UI | `https://temporal.khanect.local` |
| Temporal Version | 1.22+ |
| Test Namespace | `khanect-test` |
| Test Date | 2026-02-27 |

### Prerequisites

```bash
# Required tools installed
redis-cli --version
temporal --version
curl --version
kubectl version --client

# Network connectivity verified
nc -zv redis.data.svc.cluster.local 6379
nc -zv temporal-frontend.data.svc.cluster.local 7233
```

---

## Redis Connectivity Tests

### Test R01: Redis PING Command

**Category:** Connectivity  
**Priority:** Critical  

#### Preconditions
- Redis server is running in `data` namespace
- Network connectivity to `redis.data.svc.cluster.local:6379`
- `redis-cli` is available

#### Test Steps

```bash
# Step 1: Basic PING test
redis-cli -h redis.data.svc.cluster.local -p 6379 PING

# Step 2: PING with custom message
redis-cli -h redis.data.svc.cluster.local -p 6379 PING "Khanect-Test"

# Step 3: TLS PING (if TLS enabled)
redis-cli -h redis.data.svc.cluster.local -p 6380 PING --tls
```

#### Expected Results

| Step | Expected Output |
|------|-----------------|
| 1 | `PONG` |
| 2 | `"Khanect-Test"` |
| 3 | `PONG` (if TLS configured) |

#### Pass Criteria
- [ ] Redis responds to PING with PONG within 100ms
- [ ] Custom message is echoed back correctly
- [ ] No connection errors or timeouts

---

### Test R02: Redis Authentication

**Category:** Security/Connectivity  
**Priority:** Critical  

#### Preconditions
- Redis AUTH is configured with password
- Test credentials available in Kubernetes secret

#### Test Steps

```bash
# Step 1: Get credentials
REDIS_PASSWORD=$(kubectl get secret redis-auth -n data -o jsonpath='{.data.password}' | base64 -d)

# Step 2: Successful authentication
redis-cli -h redis.data.svc.cluster.local -p 6379 -a "$REDIS_PASSWORD" PING

# Step 3: Failed authentication (wrong password)
redis-cli -h redis.data.svc.cluster.local -p 6379 -a "wrong_password" PING

# Step 4: AUTH command explicit
redis-cli -h redis.data.svc.cluster.local -p 6379 \
  AUTH "$REDIS_USERNAME" "$REDIS_PASSWORD"
```

#### Expected Results

| Step | Expected Output |
|------|-----------------|
| 1 | `PONG` |
| 2 | `PONG` |
| 3 | `(error) ERR invalid password` |
| 4 | `OK` |

#### Pass Criteria
- [ ] Valid credentials return PONG
- [ ] Invalid credentials return authentication error
- [ ] No access granted without authentication

---

## Redis Operations Tests

### Test R03: SET and GET Operations

**Category:** Operations  
**Priority:** Critical  

#### Preconditions
- Redis is accessible and authenticated
- Test namespace is isolated

#### Test Steps

```bash
# Setup
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
# Step 1: Basic SET
SET khanect:test:basic "Hello Khanect"

# Step 2: SET with expiration
SET khanect:test:expiring "Temporary Data" EX 60

# Step 3: SET with NX (only if not exists)
SET khanect:test:nx "First Value" NX
SET khanect:test:nx "Second Value" NX

# Step 4: SET with XX (only if exists)
SET khanect:test:xx "Wont Work" XX
SET khanect:test:nx "Updated Value" XX

# Step 5: GET operations
GET khanect:test:basic
GET khanect:test:expiring
GET khanect:test:nx
GET khanect:test:missing
EOF
```

#### Expected Results

| Operation | Expected Output |
|-----------|-----------------|
| SET basic | `OK` |
| SET expiring | `OK` |
| SET NX (first) | `OK` |
| SET NX (second) | `(nil)` |
| SET XX (non-existent) | `(nil)` |
| SET XX (existing) | `OK` |
| GET basic | `"Hello Khanect"` |
| GET expiring | `"Temporary Data"` |
| GET nx | `"First Value"` |
| GET missing | `(nil)` |

#### Pass Criteria
- [ ] All SET operations complete successfully
- [ ] GET returns correct values
- [ ] NX/XX modifiers work as expected
- [ ] Missing keys return nil

---

### Test R04: EXPIRE and TTL Operations

**Category:** Operations  
**Priority:** High  

#### Test Steps

```bash
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
# Step 1: Create key with TTL
SET khanect:test:ttl "Data with TTL" EX 120

# Step 2: Check TTL
TTL khanect:test:ttl

# Step 3: Check with PTTL (milliseconds)
PTTL khanect:test:ttl

# Step 4: Update expiration
EXPIRE khanect:test:ttl 300
TTL khanect:test:ttl

# Step 5: Persist (remove expiration)
PERSIST khanect:test:ttl
TTL khanect:test:ttl

# Step 6: Verify key still exists
EXISTS khanect:test:ttl
EOF
```

#### Expected Results

| Operation | Expected Output |
|-----------|-----------------|
| SET with EX | `OK` |
| TTL | `120` (or close, decreasing) |
| PTTL | `119000` (or close) |
| EXPIRE | `1` (success) |
| TTL after EXPIRE | `300` (or close) |
| PERSIST | `1` (success) |
| TTL after PERSIST | `-1` (no expiration) |
| EXISTS | `1` |

#### Pass Criteria
- [ ] TTL accurately reflects remaining time
- [ ] EXPIRE updates expiration correctly
- [ ] PERSIST removes expiration
- [ ] Key remains accessible after persist

---

### Test R05: DEL and UNLINK Operations

**Category:** Operations  
**Priority:** High  

#### Test Steps

```bash
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
# Setup
SET khanect:test:del1 "Value 1"
SET khanect:test:del2 "Value 2"
SET khanect:test:del3 "Value 3"
MSET khanect:test:del4 "Value 4" khanect:test:del5 "Value 5"

# Step 1: Single key deletion
DEL khanect:test:del1
EXISTS khanect:test:del1

# Step 2: Multiple key deletion
DEL khanect:test:del2 khanect:test:del3
EXISTS khanect:test:del2 khanect:test:del3

# Step 3: UNLINK (async deletion)
UNLINK khanect:test:del4
EXISTS khanect:test:del4

# Step 4: Delete non-existent key
DEL khanect:test:nonexistent
EOF
```

#### Expected Results

| Operation | Expected Output |
|-----------|-----------------|
| DEL single | `1` |
| EXISTS after DEL | `0` |
| DEL multiple | `2` |
| EXISTS after multi-DEL | `0` for both |
| UNLINK | `1` |
| EXISTS after UNLINK | `0` |
| DEL non-existent | `0` |

#### Pass Criteria
- [ ] DEL returns count of deleted keys
- [ ] UNLINK performs async deletion
- [ ] Non-existent key deletion returns 0
- [ ] Keys are no longer accessible after deletion

---

## Redis Persistence Tests

### Test R06: AOF File Existence

**Category:** Persistence  
**Priority:** Critical  

#### Preconditions
- Redis persistence is configured with AOF
- Access to Redis pod filesystem

#### Test Steps

```bash
# Step 1: Check AOF configuration
kubectl exec -it redis-0 -n data -- redis-cli CONFIG GET appendonly
kubectl exec -it redis-0 -n data -- redis-cli CONFIG GET appendfilename

# Step 2: Verify AOF file exists
kubectl exec -it redis-0 -n data -- ls -la /data/*.aof

# Step 3: Check AOF file size
kubectl exec -it redis-0 -n data -- du -h /data/appendonly.aof

# Step 4: Verify AOF is being written
kubectl exec -it redis-0 -n data -- redis-cli INFO Persistence | grep aof
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| appendonly | `1` (enabled) |
| appendfilename | `appendonly.aof` |
| AOF file | File exists at `/data/appendonly.aof` |
| AOF size | Non-zero, growing size |
| aof_enabled | `1` |
| aof_rewrite_in_progress | `0` (unless rewriting) |
| aof_last_write_status | `ok` |

#### Pass Criteria
- [ ] AOF persistence is enabled
- [ ] AOF file exists and has content
- [ ] Last write status is OK
- [ ] No AOF write errors

---

### Test R07: AOF Recovery

**Category:** Persistence  
**Priority:** Critical  

#### Test Steps

```bash
# Step 1: Create test data
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
SET khanect:recovery:test1 "Recovery Data 1"
SET khanect:recovery:test2 "Recovery Data 2"
EXPIRE khanect:recovery:test2 3600
SAVE
EOF

# Step 2: Trigger AOF rewrite
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" BGREWRITEAOF

# Step 3: Wait for rewrite to complete
sleep 5

# Step 4: Verify data persists after simulated restart
# (In production: restart Redis pod or simulate failover)
kubectl rollout restart statefulset/redis -n data
kubectl rollout status statefulset/redis -n data --timeout=120s

# Step 5: Verify data recovered
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
GET khanect:recovery:test1
GET khanect:recovery:test2
TTL khanect:recovery:test2
EOF
```

#### Expected Results

| Operation | Expected Output |
|-----------|-----------------|
| Data creation | `OK` for both keys |
| BGREWRITEAOF | `Background append only file rewriting started` |
| GET test1 after restart | `"Recovery Data 1"` |
| GET test2 after restart | `"Recovery Data 2"` |
| TTL test2 after restart | Positive value (~3600) |

#### Pass Criteria
- [ ] Data is written to AOF
- [ ] AOF rewrite completes successfully
- [ ] Data is recovered after restart
- [ ] TTL values are preserved

---

## Redis Pub/Sub Tests

### Test R08: PUBLISH and SUBSCRIBE

**Category:** Pub/Sub  
**Priority:** High  

#### Test Steps

```bash
# Terminal 1: Subscriber
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
SUBSCRIBE khanect:channel:test
EOF

# Terminal 2: Publisher (run after subscriber is ready)
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
PUBLISH khanect:channel:test "Test Message 1"
PUBLISH khanect:channel:test "Test Message 2"
PUBLISH khanect:channel:other "Other Channel"
EOF

# Terminal 1: Verify subscriber receives messages
# Expected output in subscriber:
# 1) "subscribe"
# 2) "khanect:channel:test"
# 3) (integer) 1
# 1) "message"
# 2) "khanect:channel:test"
# 3) "Test Message 1"
# 1) "message"
# 2) "khanect:channel:test"
# 3) "Test Message 2"
```

#### Expected Results

| Operation | Expected Output |
|-----------|-----------------|
| SUBSCRIBE | Subscription confirmation |
| PUBLISH (test) | `(integer) 1` (1 subscriber) |
| PUBLISH (other) | `(integer) 0` (no subscribers) |
| Message receipt | Both test messages received |

#### Pass Criteria
- [ ] Subscriber receives messages on subscribed channel
- [ ] Publisher returns correct subscriber count
- [ ] Messages on other channels are not received
- [ ] No message loss in test

---

### Test R09: Pattern Subscribe

**Category:** Pub/Sub  
**Priority:** Medium  

#### Test Steps

```bash
# Terminal 1: Pattern subscriber
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
PSUBSCRIBE khanect:channel:*
EOF

# Terminal 2: Publisher
redis-cli -h redis.data.svc.cluster.local -a "$REDIS_PASSWORD" << 'EOF'
PUBLISH khanect:channel:orders "Order Event"
PUBLISH khanect:channel:payments "Payment Event"
PUBLISH khanect:other:channel "Should Not Match"
EOF
```

#### Expected Results

| Operation | Expected Output |
|-----------|-----------------|
| PSUBSCRIBE | Pattern subscription confirmation |
| orders publish | Match received |
| payments publish | Match received |
| other publish | Not received |

#### Pass Criteria
- [ ] Pattern matches multiple channels
- [ ] Non-matching channels are excluded
- [ ] Pattern format is correct

---

## Temporal Server Health Tests

### Test T01: Temporal Server Health Check

**Category:** Health  
**Priority:** Critical  

#### Test Steps

```bash
# Step 1: Check all Temporal services via tctl
temporal operator cluster health \
  --address temporal-frontend.data.svc.cluster.local:7233

# Step 2: Check specific service health
temporal operator cluster describe \
  --address temporal-frontend.data.svc.cluster.local:7233

# Step 3: Check via HTTP API
curl -s http://temporal-frontend.data.svc.cluster.local:7233/health

# Step 4: List namespaces (requires server to be healthy)
temporal operator namespace list \
  --address temporal-frontend.data.svc.cluster.local:7233
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Cluster health | `SERVING` status for all services |
| Frontend | `SERVING` |
| History | `SERVING` |
| Matching | `SERVING` |
| Worker | `SERVING` |
| Namespace list | Returns list of namespaces |

#### Pass Criteria
- [ ] All 4 Temporal services report SERVING
- [ ] HTTP health endpoint returns 200 OK
- [ ] Namespace list operation succeeds
- [ ] No connection errors

---

### Test T02: Service Version Check

**Category:** Health  
**Priority:** Medium  

#### Test Steps

```bash
# Check Temporal server version
temporal operator cluster describe \
  --address temporal-frontend.data.svc.cluster.local:7233 \
  --output json | jq '.clusterMetadata.versionInfo'
```

#### Expected Results

| Field | Expected Value |
|-------|----------------|
| server_version | `1.22.x` or higher |
| compatible | `true` |

#### Pass Criteria
- [ ] Server version meets minimum requirements
- [ ] Version compatibility check passes

---

## Temporal Namespace Tests

### Test T03: Namespace Creation

**Category:** Configuration  
**Priority:** Critical  

#### Test Steps

```bash
# Step 1: Create test namespace
temporal operator namespace create \
  --address temporal-frontend.data.svc.cluster.local:7233 \
  --namespace khanect-test \
  --description "Test namespace for Khanect validation" \
  --retention 3 \
  --visibility-archival-state disabled \
  --history-archival-state disabled

# Step 2: Verify namespace exists
temporal operator namespace describe \
  --address temporal-frontend.data.svc.cluster.local:7233 \
  --namespace khanect-test

# Step 3: List all namespaces
temporal operator namespace list \
  --address temporal-frontend.data.svc.cluster.local:7233
```

#### Expected Results

| Operation | Expected Output |
|-----------|-----------------|
| Create namespace | Success confirmation |
| Describe namespace | Namespace details including retention, config |
| List namespaces | `khanect-test` appears in list |

#### Pass Criteria
- [ ] Namespace is created successfully
- [ ] Namespace configuration matches specification
- [ ] Namespace is visible in list operation
- [ ] No duplicate namespace errors

---

### Test T04: Production Namespace Verification

**Category:** Configuration  
**Priority:** Critical  

#### Test Steps

```bash
# Verify production namespace exists
temporal operator namespace describe \
  --address temporal-frontend.data.svc.cluster.local:7233 \
  --namespace khanect \
  --output json | jq '{
    namespaceInfo: .namespaceInfo,
    config: .config,
    replicationConfig: .replicationConfig
  }'
```

#### Expected Results

| Field | Expected Value |
|-------|----------------|
| namespaceInfo.name | `khanect` |
| config.workflowExecutionRetentionTtl | `604800s` (7 days) or configured value |
| replicationConfig.activeClusterName | `active` or configured cluster |

#### Pass Criteria
- [ ] Production namespace `khanect` exists
- [ ] Retention policy is configured correctly
- [ ] Replication is configured appropriately

---

## Temporal Workflow Execution Tests

### Test T05: Simple Workflow Start

**Category:** Workflow  
**Priority:** Critical  

#### Test Steps

```bash
# Build and run test workflow
cd /tmp
cat > test_workflow.go << 'GOEOF'
package main

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/workflow"
)

func SimpleWorkflow(ctx workflow.Context, name string) (string, error) {
	ctx = workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 10 * time.Second,
	})
	var result string
	err := workflow.ExecuteActivity(ctx, SimpleActivity, name).Get(ctx, &result)
	return result, err
}

func SimpleActivity(ctx context.Context, name string) (string, error) {
	return fmt.Sprintf("Hello, %s!", name), nil
}

func main() {
	c, err := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	if err != nil {
		panic(err)
	}
	defer c.Close()

	workflowOptions := client.StartWorkflowOptions{
		ID:        "test-simple-workflow-" + fmt.Sprintf("%d", time.Now().Unix()),
		TaskQueue: "test-queue",
	}

	we, err := c.ExecuteWorkflow(context.Background(), workflowOptions, SimpleWorkflow, "Khanect")
	if err != nil {
		panic(err)
	}

	fmt.Printf("Started workflow: %s\n", we.GetID())
	fmt.Printf("Run ID: %s\n", we.GetRunID())
}
GOEOF

go run test_workflow.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Client connection | Successful |
| Workflow start | Workflow ID returned |
| Run ID | Valid UUID returned |

#### Pass Criteria
- [ ] Workflow client connects successfully
- [ ] Workflow is started with unique ID
- [ ] Run ID is generated correctly
- [ ] No errors during execution start

---

### Test T06: Workflow Completion

**Category:** Workflow  
**Priority:** Critical  

#### Test Steps

```bash
# Run worker and complete workflow
cat > complete_test.go << 'GOEOF'
package main

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

func CompleteWorkflow(ctx workflow.Context) (string, error) {
	return "Workflow completed successfully", nil
}

func main() {
	// Start worker
	c, _ := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	defer c.Close()

	w := worker.New(c, "complete-test-queue", worker.Options{})
	w.RegisterWorkflow(CompleteWorkflow)

	go w.Run(nil)

	// Start and wait for workflow
	we, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-complete-" + fmt.Sprintf("%d", time.Now().Unix()),
		TaskQueue: "complete-test-queue",
	}, CompleteWorkflow)

	var result string
	err := we.Get(context.Background(), &result)
	if err != nil {
		panic(err)
	}

	fmt.Printf("Result: %s\n", result)
	w.Stop()
}
GOEOF

go run complete_test.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Worker starts | No errors |
| Workflow execution | Completes successfully |
| Result | `"Workflow completed successfully"` |
| Duration | < 5 seconds |

#### Pass Criteria
- [ ] Worker processes workflow tasks
- [ ] Workflow completes with success status
- [ ] Correct result is returned
- [ ] No task timeouts or failures

---

## Temporal Activity Tests

### Test T07: Activity Success Execution

**Category:** Activity  
**Priority:** Critical  

#### Test Steps

```bash
# Test successful activity execution
cat > activity_test.go << 'GOEOF'
package main

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

func SuccessActivity(ctx context.Context, input string) (string, error) {
	return fmt.Sprintf("Processed: %s", input), nil
}

func SuccessWorkflow(ctx workflow.Context, input string) (string, error) {
	ctx = workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 10 * time.Second,
	})
	var result string
	err := workflow.ExecuteActivity(ctx, SuccessActivity, input).Get(ctx, &result)
	return result, err
}

func main() {
	c, _ := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	defer c.Close()

	w := worker.New(c, "activity-test-queue", worker.Options{})
	w.RegisterWorkflow(SuccessWorkflow)
	w.RegisterActivity(SuccessActivity)

	go w.Run(nil)
	time.Sleep(1 * time.Second)

	we, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-activity-success",
		TaskQueue: "activity-test-queue",
	}, SuccessWorkflow, "Test Input")

	var result string
	err := we.Get(context.Background(), &result)
	fmt.Printf("Success: %v, Result: %s\n", err == nil, result)
	w.Stop()
}
GOEOF

go run activity_test.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Activity execution | Success |
| Result | `"Processed: Test Input"` |
| Error | `nil` |

#### Pass Criteria
- [ ] Activity executes without errors
- [ ] Correct result is produced
- [ ] No retries needed for success case

---

### Test T08: Activity Failure and Retry

**Category:** Activity  
**Priority:** High  

#### Test Steps

```bash
# Test activity failure handling
cat > failure_test.go << 'GOEOF'
package main

import (
	"context"
	"errors"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/temporal"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

var attemptCount = 0

func FailingActivity(ctx context.Context) error {
	attemptCount++
	if attemptCount < 3 {
		return errors.New("simulated failure")
	}
	return nil
}

func FailureWorkflow(ctx workflow.Context) error {
	ctx = workflow.WithActivityOptions(ctx, workflow.ActivityOptions{
		StartToCloseTimeout: 5 * time.Second,
		RetryPolicy: &temporal.RetryPolicy{
			InitialInterval:    1 * time.Second,
			BackoffCoefficient: 1.0,
			MaximumAttempts:    3,
		},
	})
	return workflow.ExecuteActivity(ctx, FailingActivity).Get(ctx, nil)
}

func main() {
	c, _ := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	defer c.Close()

	w := worker.New(c, "failure-test-queue", worker.Options{})
	w.RegisterWorkflow(FailureWorkflow)
	w.RegisterActivity(FailingActivity)

	go w.Run(nil)
	time.Sleep(1 * time.Second)

	we, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-activity-failure",
		TaskQueue: "failure-test-queue",
	}, FailureWorkflow)

	err := we.Get(context.Background(), nil)
	fmt.Printf("Workflow completed: %v, Attempts: %d\n", err == nil, attemptCount)
	w.Stop()
}
GOEOF

go run failure_test.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Activity attempts | 3 (2 failures, 1 success) |
| Workflow completion | Success |
| Total time | ~3 seconds (1s interval × 2 retries) |

#### Pass Criteria
- [ ] Activity fails twice before succeeding
- [ ] Retry policy is honored
- [ ] Workflow eventually completes successfully
- [ ] All attempts are logged

---

## Temporal Signal Tests

### Test T09: Signal Send and Receive

**Category:** Signal  
**Priority:** High  

#### Test Steps

```bash
# Test signal handling
cat > signal_test.go << 'GOEOF'
package main

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

type SignalData struct {
	Message string
	Value   int
}

func SignalWorkflow(ctx workflow.Context) (string, error) {
	var signal SignalData
	ch := workflow.GetSignalChannel(ctx, "test-signal")
	ch.Receive(ctx, &signal)
	return fmt.Sprintf("Received: %s (value: %d)", signal.Message, signal.Value), nil
}

func main() {
	c, _ := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	defer c.Close()

	w := worker.New(c, "signal-test-queue", worker.Options{})
	w.RegisterWorkflow(SignalWorkflow)

	go w.Run(nil)
	time.Sleep(1 * time.Second)

	// Start workflow
	we, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-signal-workflow",
		TaskQueue: "signal-test-queue",
	}, SignalWorkflow)

	// Send signal
	time.Sleep(500 * time.Millisecond)
	err := c.SignalWorkflow(context.Background(), we.GetID(), we.GetRunID(), "test-signal", SignalData{
		Message: "Hello Signal",
		Value:   42,
	})
	if err != nil {
		panic(err)
	}

	// Wait for result
	var result string
	we.Get(context.Background(), &result)
	fmt.Printf("Result: %s\n", result)
	w.Stop()
}
GOEOF

go run signal_test.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Workflow starts | Waiting for signal |
| Signal sent | Success |
| Workflow completes | After signal received |
| Result | `"Received: Hello Signal (value: 42)"` |

#### Pass Criteria
- [ ] Workflow waits for signal
- [ ] Signal is delivered successfully
- [ ] Workflow completes after processing signal
- [ ] Signal data is correctly received

---

### Test T10: Multiple Signals

**Category:** Signal  
**Priority:** Medium  

#### Test Steps

```bash
# Test multiple signals
cat > multi_signal_test.go << 'GOEOF'
package main

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

func MultiSignalWorkflow(ctx workflow.Context) (int, error) {
	ch := workflow.GetSignalChannel(ctx, "counter-signal")
	count := 0
	for i := 0; i < 3; i++ {
		ch.Receive(ctx, nil)
		count++
	}
	return count, nil
}

func main() {
	c, _ := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	defer c.Close()

	w := worker.New(c, "multi-signal-queue", worker.Options{})
	w.RegisterWorkflow(MultiSignalWorkflow)

	go w.Run(nil)
	time.Sleep(1 * time.Second)

	we, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-multi-signal",
		TaskQueue: "multi-signal-queue",
	}, MultiSignalWorkflow)

	// Send 3 signals
	for i := 0; i < 3; i++ {
		c.SignalWorkflow(context.Background(), we.GetID(), we.GetRunID(), "counter-signal", nil)
		time.Sleep(100 * time.Millisecond)
	}

	var result int
	we.Get(context.Background(), &result)
	fmt.Printf("Count: %d\n", result)
	w.Stop()
}
GOEOF

go run multi_signal_test.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Signal count | 3 signals sent |
| Workflow result | `3` |

#### Pass Criteria
- [ ] All signals are received
- [ ] Workflow counts signals correctly
- [ ] No signal loss

---

## Temporal Query Tests

### Test T11: Query Workflow State

**Category:** Query  
**Priority:** High  

#### Test Steps

```bash
# Test query handler
cat > query_test.go << 'GOEOF'
package main

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

type QueryResult struct {
	Status    string
	Progress  int
	StartTime time.Time
}

func QueryWorkflow(ctx workflow.Context) error {
	state := QueryResult{
		Status:    "running",
		Progress:  0,
		StartTime: workflow.Now(ctx),
	}

	// Register query handler
	err := workflow.SetQueryHandler(ctx, "get-state", func() (QueryResult, error) {
		return state, nil
	})
	if err != nil {
		return err
	}

	// Simulate work
	for i := 1; i <= 5; i++ {
		workflow.Sleep(ctx, 500*time.Millisecond)
		state.Progress = i * 20
	}
	state.Status = "completed"

	return nil
}

func main() {
	c, _ := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	defer c.Close()

	w := worker.New(c, "query-test-queue", worker.Options{})
	w.RegisterWorkflow(QueryWorkflow)

	go w.Run(nil)
	time.Sleep(1 * time.Second)

	we, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-query-workflow",
		TaskQueue: "query-test-queue",
	}, QueryWorkflow)

	// Query during execution
	time.Sleep(1 * time.Second)
	var midState QueryResult
	err := c.QueryWorkflow(context.Background(), we.GetID(), we.GetRunID(), "get-state", &midState)
	fmt.Printf("Mid-execution: Status=%s, Progress=%d\n", midState.Status, midState.Progress)

	// Wait for completion and query again
	we.Get(context.Background(), nil)
	err = c.QueryWorkflow(context.Background(), we.GetID(), we.GetRunID(), "get-state", &midState)
	fmt.Printf("Completed: Status=%s, Progress=%d, Error: %v\n", midState.Status, midState.Progress, err)
	w.Stop()
}
GOEOF

go run query_test.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Mid-execution query | `Status=running, Progress=40` (or similar) |
| Post-completion query | Query fails or returns final state |

#### Pass Criteria
- [ ] Query handler is registered
- [ ] Query returns current state during execution
- [ ] Progress value updates correctly
- [ ] Query response time < 100ms

---

## Queue Behavior Tests

### Test T12: Task Queue Routing

**Category:** Queue  
**Priority:** Critical  

#### Test Steps

```bash
# Test task queue routing
cat > routing_test.go << 'GOEOF'
package main

import (
	"context"
	"fmt"
	"time"

	"go.temporal.io/sdk/client"
	"go.temporal.io/sdk/worker"
	"go.temporal.io/sdk/workflow"
)

func RoutingWorkflow(ctx workflow.Context, queueName string) (string, error) {
	return fmt.Sprintf("Processed on queue: %s", queueName), nil
}

func main() {
	c, _ := client.NewClient(client.Options{
		HostPort: "temporal-frontend.data.svc.cluster.local:7233",
		Namespace: "khanect-test",
	})
	defer c.Close()

	// Create workers on different queues
	w1 := worker.New(c, "queue-alpha", worker.Options{})
	w1.RegisterWorkflow(RoutingWorkflow)
	go w1.Run(nil)

	w2 := worker.New(c, "queue-beta", worker.Options{})
	w2.RegisterWorkflow(RoutingWorkflow)
	go w2.Run(nil)

	time.Sleep(1 * time.Second)

	// Start workflows on different queues
	we1, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-queue-alpha",
		TaskQueue: "queue-alpha",
	}, RoutingWorkflow, "queue-alpha")

	we2, _ := c.ExecuteWorkflow(context.Background(), client.StartWorkflowOptions{
		ID:        "test-queue-beta",
		TaskQueue: "queue-beta",
	}, RoutingWorkflow, "queue-beta")

	var result1, result2 string
	we1.Get(context.Background(), &result1)
	we2.Get(context.Background(), &result2)

	fmt.Printf("Queue Alpha: %s\n", result1)
	fmt.Printf("Queue Beta: %s\n", result2)

	w1.Stop()
	w2.Stop()
}
GOEOF

go run routing_test.go
```

#### Expected Results

| Check | Expected Output |
|-------|-----------------|
| Queue Alpha result | `"Processed on queue: queue-alpha"` |
| Queue Beta result | `"Processed on queue: queue-beta"` |
| Worker isolation | Each worker only processes its queue |

#### Pass Criteria
- [ ] Workflows route to correct queue workers
- [ ] No cross-queue processing
- [ ] Both workflows complete successfully

---

### Test T13: Sticky vs Normal Task Queues

**Category:** Queue  
**Priority:** Medium  

#### Test Steps

```bash
# Check task queue metrics
temporal task-queue describe \
  --address temporal-frontend.data.svc.cluster.local:7233 \
  --namespace khanect-test \
  --task-queue test-queue \
  --output json

# Verify sticky task queue behavior in worker logs
```

#### Expected Results

| Check | Expected Value |
|-------|----------------|
| Task queue type | `Normal` and `Sticky` |
| Backlog count | `0` (or minimal) |
| Rate per second | > 0 when processing |

#### Pass Criteria
- [ ] Sticky task queues are used for workflow caching
- [ ] Task queue metrics are available
- [ ] No backlog buildup under normal load

---

## Summary

### Test Results Template

| Test ID | Category | Description | Status | Duration | Notes |
|---------|----------|-------------|--------|----------|-------|
| R01 | Connectivity | Redis PING | ⬜ | - | - |
| R02 | Connectivity | Redis AUTH | ⬜ | - | - |
| R03 | Operations | SET/GET | ⬜ | - | - |
| R04 | Operations | EXPIRE/TTL | ⬜ | - | - |
| R05 | Operations | DEL/UNLINK | ⬜ | - | - |
| R06 | Persistence | AOF File | ⬜ | - | - |
| R07 | Persistence | AOF Recovery | ⬜ | - | - |
| R08 | Pub/Sub | PUBLISH/SUBSCRIBE | ⬜ | - | - |
| R09 | Pub/Sub | Pattern Subscribe | ⬜ | - | - |
| T01 | Health | Server Health | ⬜ | - | - |
| T02 | Health | Version Check | ⬜ | - | - |
| T03 | Namespace | Create Namespace | ⬜ | - | - |
| T04 | Namespace | Production Namespace | ⬜ | - | - |
| T05 | Workflow | Simple Start | ⬜ | - | - |
| T06 | Workflow | Completion | ⬜ | - | - |
| T07 | Activity | Success Execution | ⬜ | - | - |
| T08 | Activity | Failure & Retry | ⬜ | - | - |
| T09 | Signal | Send & Receive | ⬜ | - | - |
| T10 | Signal | Multiple Signals | ⬜ | - | - |
| T11 | Query | Query State | ⬜ | - | - |
| T12 | Queue | Task Routing | ⬜ | - | - |
| T13 | Queue | Sticky Queues | ⬜ | - | - |

### Acceptance Criteria Verification

- [ ] **Sample workflows execute end-to-end reliably** - Verified through tests T05, T06
- [ ] **Redis operations verified** - Verified through tests R01-R09
- [ ] **Temporal namespaces configured** - Verified through tests T03, T04
- [ ] **Monitoring configured** - Verified through Web UI accessibility
- [ ] **Runbooks reviewed** - Document referenced

---

## Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| QA Engineer | | 2026-02-27 | |
| Platform Engineer | | 2026-02-27 | |
| Tech Lead | | 2026-02-27 | |

---

*Document generated: 2026-02-27*  
*Phase 08 QA Acceptance Tests - Version 1.0.0*
