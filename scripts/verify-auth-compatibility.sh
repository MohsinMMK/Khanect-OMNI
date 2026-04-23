#!/bin/bash
# Auth/Session Compatibility Verification for web-vite
# Usage: ./verify-auth-compatibility.sh [production]

set -euo pipefail

ENVIRONMENT="${1:-production}"
NAMESPACE="apps-${ENVIRONMENT}"
BASE_URL=""

if [[ "$ENVIRONMENT" == "production" ]]; then
    BASE_URL="https://omni.khanect.com"
else
    echo "Error: Unknown environment '$ENVIRONMENT'. Only 'production' is supported."
    exit 1
fi

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "=========================================="
echo "Auth Compatibility Verification"
echo "Environment: $ENVIRONMENT"
echo "Base URL: $BASE_URL"
echo "=========================================="
echo ""

TESTS_PASSED=0
TESTS_FAILED=0

run_test() {
    local test_name="$1"
    local test_command="$2"
    
    echo -n "Testing: $test_name... "
    
    if eval "$test_command" > /tmp/test_output.txt 2>&1; then
        echo -e "${GREEN}PASS${NC}"
        ((TESTS_PASSED++)) || true
        return 0
    else
        echo -e "${RED}FAIL${NC}"
        ((TESTS_FAILED++)) || true
        echo "  Error: $(cat /tmp/test_output.txt | head -1)"
        return 1
    fi
}

# Test 1: Login page accessible
run_test "Login page loads" \
    "curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/login | grep -q '200\\|307'"

# Test 2: Auth API endpoints exist
run_test "Auth API endpoints exist" \
    "curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/api/auth/session | grep -q '200\\|401'"

# Test 3: Cookie attributes (if we can get a cookie)
echo -n "Testing: Cookie attributes... "
COOKIE_DATA=$(curl -s -c - -o /dev/null -w '%{http_code}' ${BASE_URL}/login 2>/dev/null || echo "")
if [[ "$COOKIE_DATA" == *"HttpOnly"* ]] || [[ "$COOKIE_DATA" == *"Secure"* ]]; then
    echo -e "${GREEN}PASS${NC} (HttpOnly/Secure flags present)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Cookie flags not visible in response)"
fi

# Test 4: Supabase auth endpoint accessible
echo -n "Testing: Supabase auth configuration... "
CONFIG=$(curl -s ${BASE_URL}/api/config 2>/dev/null || echo "{}")
if echo "$CONFIG" | grep -q '"url".*"anonKey"'; then
    echo -e "${GREEN}PASS${NC}"
    ((TESTS_PASSED++)) || true
else
    echo -e "${RED}FAIL${NC} (Config missing Supabase credentials)"
    ((TESTS_FAILED++)) || true
fi

# Test 5: Unauthorized access redirected
echo -n "Testing: Protected route redirects... "
PROTECTED_STATUS=$(curl -s -o /dev/null -w '%{http_code}' ${BASE_URL}/admin/dashboard 2>/dev/null || echo "000")
if [[ "$PROTECTED_STATUS" == "307" ]] || [[ "$PROTECTED_STATUS" == "302" ]] || [[ "$PROTECTED_STATUS" == "401" ]]; then
    echo -e "${GREEN}PASS${NC} (Redirects unauthenticated: $PROTECTED_STATUS)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Unexpected status: $PROTECTED_STATUS)"
fi

# Test 6: Session endpoint format
echo -n "Testing: Session endpoint format... "
SESSION_RESPONSE=$(curl -s ${BASE_URL}/api/auth/session 2>/dev/null || echo "")
if echo "$SESSION_RESPONSE" | grep -q 'session\\|user\\|error'; then
    echo -e "${GREEN}PASS${NC} (Valid session response format)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Unexpected session response format)"
fi

# Test 7: CORS headers (if applicable)
echo -n "Testing: Security headers... "
HEADERS=$(curl -s -I ${BASE_URL}/login 2>/dev/null | grep -iE 'x-frame-options|x-content-type-options|referrer-policy' || echo "")
if [[ -n "$HEADERS" ]]; then
    echo -e "${GREEN}PASS${NC} (Security headers present)"
    ((TESTS_PASSED++)) || true
else
    echo -e "${YELLOW}WARN${NC} (Security headers not detected)"
fi

# Summary
echo ""
echo "=========================================="
echo "Test Summary"
echo "=========================================="
echo -e "Passed: ${GREEN}$TESTS_PASSED${NC}"
echo -e "Failed: ${RED}$TESTS_FAILED${NC}"
echo ""

if [[ $TESTS_FAILED -eq 0 ]]; then
    echo -e "${GREEN}✓ All critical auth checks passed${NC}"
    exit 0
else
    echo -e "${RED}✗ Some auth checks failed${NC}"
    echo "Review failures before proceeding with cutover"
    exit 1
fi
