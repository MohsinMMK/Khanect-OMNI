#!/bin/bash
# Quick script to check CI status after push

echo "🔍 Checking CI status for Khanect-OMNI..."
echo ""

# Get the latest run
LATEST_RUN=$(gh run list --limit 1 --json databaseId,status,conclusion,workflowName,event,displayTitle -q '.[0]')
RUN_ID=$(echo $LATEST_RUN | jq -r '.databaseId')
STATUS=$(echo $LATEST_RUN | jq -r '.status')
CONCLUSION=$(echo $LATEST_RUN | jq -r '.conclusion')
WORKFLOW=$(echo $LATEST_RUN | jq -r '.workflowName')
EVENT=$(echo $LATEST_RUN | jq -r '.event')
TITLE=$(echo $LATEST_RUN | jq -r '.displayTitle')

echo "Latest Run:"
echo "  Workflow: $WORKFLOW"
echo "  Event: $EVENT"
echo "  Commit: $TITLE"
echo "  Status: $STATUS"
echo "  Conclusion: $CONCLUSION"
echo ""

# Get Deploy Production status specifically
DEPLOY_STATUS=$(gh run list --workflow="Deploy Production" --limit 1 --json status,conclusion -q '.[0]')
DEPLOY_CONCLUSION=$(echo $DEPLOY_STATUS | jq -r '.conclusion')

echo "Deploy Production (CI Gate):"
if [ "$DEPLOY_CONCLUSION" == "success" ]; then
    echo "  ✅ SUCCESS - All checks passed!"
elif [ "$DEPLOY_CONCLUSION" == "failure" ]; then
    echo "  ❌ FAILED - Check logs with: gh run view --log-failed"
else
    echo "  ⏳ $DEPLOY_CONCLUSION - Still running..."
fi
echo ""

# CI jobs use GitHub-hosted ubuntu-latest. Optional self-hosted registrations
# (e.g. DOKS actions-runner) are listed only if present.
echo "CI runners: GitHub-hosted ubuntu-latest"
echo "Optional registered self-hosted runners:"
RUNNER_LIST=$(gh api repos/MohsinMMK/Khanect-Omni-Health/actions/runners --jq '.runners[] | "  \(.name): \(if .status == "online" then "🟢" else "🔴" end) \(.status) \(if .busy then "(busy)" else "(idle)" end)"' 2>/dev/null || true)
if [ -n "$RUNNER_LIST" ]; then
  echo "$RUNNER_LIST"
else
  echo "  (none registered or info unavailable)"
fi
echo ""

# Show link
echo "View details: https://github.com/MohsinMMK/Khanect-Omni-Health/actions/runs/$RUN_ID"
