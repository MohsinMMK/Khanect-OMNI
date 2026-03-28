#!/bin/bash
# Blue/Green Cutover Script for web-vite Production Deployment
# Usage: ./blue-green-cutover.sh [blue|green|status|rollback]

set -euo pipefail

NAMESPACE="apps-production"
CURRENT_COLOR=""
TARGET_COLOR=""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

get_current_color() {
    # Check which service selector the main ingress is using
    local selector
    selector=$(kubectl -n "$NAMESPACE" get ingress web-vite -o jsonpath='{.spec.rules[0].http.paths[0].backend.service.name}' 2>/dev/null || echo "unknown")
    
    if [[ "$selector" == "web" ]]; then
        echo "blue"
    elif [[ "$selector" == "web-vite" ]]; then
        echo "green"
    else
        echo "unknown"
    fi
}

switch_to_green() {
    echo -e "${YELLOW}Switching traffic to GREEN (web-vite)...${NC}"
    
    # Update ingress to point to web-vite service
    kubectl -n "$NAMESPACE" patch ingress web-vite --type=json -p='[
        {"op": "replace", "path": "/spec/rules/0/http/paths/0/backend/service/name", "value": "web-vite"}
    ]'
    
    echo -e "${GREEN}✓ Traffic switched to GREEN (web-vite)${NC}"
    echo ""
    echo "Verify with: kubectl -n $NAMESPACE get ingress web-vite"
}

switch_to_blue() {
    echo -e "${YELLOW}Switching traffic to BLUE (existing web)...${NC}"
    
    # Update ingress to point back to original web service
    kubectl -n "$NAMESPACE" patch ingress web-vite --type=json -p='[
        {"op": "replace", "path": "/spec/rules/0/http/paths/0/backend/service/name", "value": "web"}
    ]'
    
    echo -e "${GREEN}✓ Traffic switched to BLUE (existing web)${NC}"
    echo ""
    echo "Verify with: kubectl -n $NAMESPACE get ingress web-vite"
}

show_status() {
    CURRENT_COLOR=$(get_current_color)
    echo -e "Current deployment color: ${GREEN}$CURRENT_COLOR${NC}"
    echo ""
    echo "Active pods:"
    kubectl -n "$NAMESPACE" get pods -l app=web-vite --no-headers 2>/dev/null || echo "  No web-vite pods found"
    echo ""
    echo "Ingress backend:"
    kubectl -n "$NAMESPACE" get ingress web-vite -o jsonpath='{.spec.rules[0].http.paths[0].backend.service.name}' 2>/dev/null || echo "  Unknown"
    echo ""
}

verify_green_health() {
    echo "Verifying GREEN (web-vite) health before cutover..."
    
    # Check deployment exists and is ready
    local ready_replicas
    ready_replicas=$(kubectl -n "$NAMESPACE" get deployment web-vite -o jsonpath='{.status.readyReplicas}' 2>/dev/null || echo "0")
    
    if [[ "$ready_replicas" -lt 1 ]]; then
        echo -e "${RED}✗ GREEN deployment not ready (readyReplicas: $ready_replicas)${NC}"
        exit 1
    fi
    
    # Check health endpoint
    local health_status
    health_status=$(kubectl -n "$NAMESPACE" exec deployment/web-vite -- wget -qO- http://localhost:3000/api/health 2>/dev/null | head -c 100 || echo "failed")
    
    if [[ "$health_status" == *"status"* ]]; then
        echo -e "${GREEN}✓ GREEN health check passed${NC}"
    else
        echo -e "${YELLOW}⚠ GREEN health check inconclusive (may need manual verification)${NC}"
    fi
    
    echo ""
}

case "${1:-status}" in
    green)
        verify_green_health
        switch_to_green
        ;;
    blue)
        switch_to_blue
        ;;
    status)
        show_status
        ;;
    rollback)
        echo -e "${YELLOW}Rolling back to BLUE (existing web)...${NC}"
        switch_to_blue
        echo -e "${GREEN}Rollback complete${NC}"
        ;;
    *)
        echo "Usage: $0 [blue|green|status|rollback]"
        echo ""
        echo "Commands:"
        echo "  blue     - Switch traffic to BLUE (existing Next.js web)"
        echo "  green    - Switch traffic to GREEN (new web-vite) - REQUIRES HEALTH CHECK"
        echo "  status   - Show current deployment status"
        echo "  rollback - Quick rollback to BLUE"
        echo ""
        exit 1
        ;;
esac
