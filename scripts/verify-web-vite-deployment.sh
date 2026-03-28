#!/bin/bash
set -e

# Web-Vite Deployment Verification Script
# Usage: ./scripts/verify-web-vite-deployment.sh [staging|production]

ENVIRONMENT="${1:-staging}"
NAMESPACE="apps-${ENVIRONMENT}"
HOST=""

if [ "$ENVIRONMENT" = "staging" ]; then
  HOST="omni-staging.khanect.com"
elif [ "$ENVIRONMENT" = "production" ]; then
  HOST="omni.khanect.com"
else
  echo "Error: Unknown environment '$ENVIRONMENT'. Use 'staging' or 'production'."
  exit 1
fi

echo "=== Web-Vite Deployment Verification ==="
echo "Environment: $ENVIRONMENT"
echo "Namespace: $NAMESPACE"
echo "Host: $HOST"
echo ""

# Track results
FAILED=0
PASSED=0

check_pass() {
  echo "✅ $1"
  ((PASSED++))
}

check_fail() {
  echo "❌ $1"
  ((FAILED++))
}

# 1. Check deployment exists
echo "1. Checking deployment..."
if kubectl -n "$NAMESPACE" get deployment web-vite > /dev/null 2>&1; then
  check_pass "Deployment web-vite exists"
  
  # Get deployment details
  REPLICAS=$(kubectl -n "$NAMESPACE" get deployment web-vite -o jsonpath='{.status.readyReplicas}/{.spec.replicas}')
  echo "   Replicas ready: $REPLICAS"
else
  check_fail "Deployment web-vite not found"
fi
echo ""

# 2. Check pods are running
echo "2. Checking pods..."
PODS=$(kubectl -n "$NAMESPACE" get pods -l app=web-vite -o name 2>/dev/null || true)
if [ -n "$PODS" ]; then
  RUNNING=$(kubectl -n "$NAMESPACE" get pods -l app=web-vite --field-selector=status.phase=Running --no-headers 2>/dev/null | wc -l)
  TOTAL=$(echo "$PODS" | wc -l)
  if [ "$RUNNING" -eq "$TOTAL" ]; then
    check_pass "All pods running ($RUNNING/$TOTAL)"
  else
    check_fail "Not all pods running ($RUNNING/$TOTAL)"
  fi
else
  check_fail "No pods found"
fi
echo ""

# 3. Check service exists
echo "3. Checking service..."
if kubectl -n "$NAMESPACE" get service web-vite > /dev/null 2>&1; then
  check_pass "Service web-vite exists"
else
  check_fail "Service web-vite not found"
fi
echo ""

# 4. Check ingress exists
echo "4. Checking ingress..."
if kubectl -n "$NAMESPACE" get ingress web-vite > /dev/null 2>&1; then
  check_pass "Ingress web-vite exists"
  
  INGRESS_HOST=$(kubectl -n "$NAMESPACE" get ingress web-vite -o jsonpath='{.spec.rules[0].host}')
  echo "   Host: $INGRESS_HOST"
else
  check_fail "Ingress web-vite not found"
fi
echo ""

# 5. Check health endpoint via port-forward
echo "5. Checking health endpoint..."
kubectl -n "$NAMESPACE" port-forward svc/web-vite 8888:80 > /dev/null 2>&1 &
PF_PID=$!
sleep 2

if HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8888/api/health 2>/dev/null); then
  if [ "$HEALTH" = "200" ]; then
    check_pass "Health endpoint returns 200"
  else
    check_fail "Health endpoint returned $HEALTH"
  fi
else
  check_fail "Health endpoint unreachable"
fi

kill $PF_PID 2>/dev/null || true
echo ""

# 6. Check readiness endpoint
echo "6. Checking readiness endpoint..."
kubectl -n "$NAMESPACE" port-forward svc/web-vite 8889:80 > /dev/null 2>&1 &
PF_PID=$!
sleep 2

if READY=$(curl -s http://localhost:8889/api/ready 2>/dev/null); then
  READY_STATUS=$(echo "$READY" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
  if [ "$READY_STATUS" = "ok" ]; then
    check_pass "Readiness endpoint returns ok"
  else
    check_fail "Readiness status: $READY_STATUS"
    echo "   Response: $READY"
  fi
else
  check_fail "Readiness endpoint unreachable"
fi

kill $PF_PID 2>/dev/null || true
echo ""

# 7. Check external HTTPS endpoint (if DNS is configured)
echo "7. Checking external endpoint..."
if command -v curl > /dev/null; then
  if HTTPS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "https://${HOST}/api/health" 2>/dev/null); then
    if [ "$HTTPS_STATUS" = "200" ]; then
      check_pass "HTTPS endpoint returns 200"
    else
      check_fail "HTTPS endpoint returned $HTTPS_STATUS"
    fi
  else
    echo "⚠️  HTTPS check skipped (may need DNS propagation)"
  fi
else
  echo "⚠️  curl not available, skipping HTTPS check"
fi
echo ""

# 8. Check logs for errors
echo "8. Checking recent logs..."
if kubectl -n "$NAMESPACE" logs -l app=web-vite --tail=20 2>/dev/null | grep -i "error" > /dev/null; then
  check_fail "Errors found in logs"
  kubectl -n "$NAMESPACE" logs -l app=web-vite --tail=5
else
  check_pass "No errors in recent logs"
fi
echo ""

# Summary
echo "=== Verification Summary ==="
echo "Passed: $PASSED"
echo "Failed: $FAILED"

if [ $FAILED -eq 0 ]; then
  echo ""
  echo "✅ All checks passed! Deployment is healthy."
  exit 0
else
  echo ""
  echo "❌ Some checks failed. Review the output above."
  exit 1
fi
