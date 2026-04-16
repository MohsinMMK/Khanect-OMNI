#!/bin/bash
set -uo pipefail

# Node Drain Resilience Test Script
# Usage: ./scripts/pilot/node-drain-test.sh [staging|production] <node-name>

ENVIRONMENT="${1:-}"
NODE_NAME="${2:-}"

if [[ -z "$ENVIRONMENT" || -z "$NODE_NAME" ]]; then
  echo "Error: Usage: $0 [staging|production] <node-name>"
  exit 1
fi

if [[ "$ENVIRONMENT" != "staging" && "$ENVIRONMENT" != "production" ]]; then
  echo "Error: Unknown environment '$ENVIRONMENT'. Use 'staging' or 'production'."
  exit 1
fi

if [[ "$ENVIRONMENT" == "staging" ]]; then
  WEB_URL="https://omni-staging.khanect.com/"
  BACKEND_URL="https://api-staging.khanect.com/__encore/healthz"
  NAMESPACE="apps-staging"
else
  WEB_URL="https://omni.khanect.com/"
  BACKEND_URL="https://api.khanect.com/__encore/healthz"
  NAMESPACE="apps-production"
fi

LOG_FILE="downtime-$(date +%Y%m%d-%H%M%S).log"
EVIDENCE_DIR=".planning/phases/04-pilot-hardening/evidence"

echo "=== Node Drain Resilience Test ==="
echo "Environment: $ENVIRONMENT"
echo "Node: $NODE_NAME"
echo "Web URL: $WEB_URL"
echo "Backend URL: $BACKEND_URL"
echo "Namespace: $NAMESPACE"
echo "Log file: $LOG_FILE"
echo ""

# Start background monitor
monitor() {
  echo "timestamp,web_status,backend_status" > "$LOG_FILE"
  while true; do
    TS=$(date -Iseconds)
    WEB_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$WEB_URL" 2>/dev/null || echo "000")
    BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL" 2>/dev/null || echo "000")
    echo "$TS,$WEB_STATUS,$BACKEND_STATUS" >> "$LOG_FILE"
    sleep 5
  done
}

monitor &
MONITOR_PID=$!

# Trap to stop monitor on exit
cleanup() {
  if kill -0 "$MONITOR_PID" 2>/dev/null; then
    kill "$MONITOR_PID" 2>/dev/null || true
    wait "$MONITOR_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

# Baseline
sleep 5

echo "Draining node $NODE_NAME..."
if ! kubectl drain "$NODE_NAME" --ignore-daemonsets --delete-emptydir-data --force --grace-period=30 --timeout=120s; then
  echo "WARNING: kubectl drain failed (expected if PDBs block eviction)"
fi

echo "Waiting for pods to be ready..."
kubectl wait --for=condition=ready pod -l app=web -n "$NAMESPACE" --timeout=120s
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=backend -n "$NAMESPACE" --timeout=120s

echo "Uncordoning node $NODE_NAME..."
kubectl uncordon "$NODE_NAME"

# Stop monitor
sleep 2
cleanup

# Parse downtime
FIRST_FAIL=""
LAST_FAIL=""
while IFS=, read -r ts web backend; do
  [[ "$ts" == "timestamp" ]] && continue
  if [[ "$web" != "200" || "$backend" != "200" ]]; then
    if [[ -z "$FIRST_FAIL" ]]; then
      FIRST_FAIL="$ts"
    fi
    LAST_FAIL="$ts"
  fi
done < "$LOG_FILE"

mkdir -p "$EVIDENCE_DIR"
EVIDENCE_FILE="$EVIDENCE_DIR/node-drain-${ENVIRONMENT}-$(date +%Y%m%d-%H%M%S).log"
cp "$LOG_FILE" "$EVIDENCE_FILE"

echo ""
echo "=== Test Complete ==="
echo "Evidence saved: $EVIDENCE_FILE"

if [[ -n "$FIRST_FAIL" && -n "$LAST_FAIL" ]]; then
  echo "Downtime window: $FIRST_FAIL to $LAST_FAIL"
else
  echo "No downtime detected"
fi

echo ""
echo "Log summary:"
head -10 "$LOG_FILE"
echo "..."
tail -10 "$LOG_FILE"
