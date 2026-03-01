#!/bin/bash
#
# JWT Authentication Security Test Runner
# Phase 11: Auth Integration and JWT Gateway
#
# This script runs comprehensive security tests for the JWT authentication system
# including unit tests, integration tests, and security validation tests.
#

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color
BOLD='\033[1m'

# Configuration
GO_TEST_TIMEOUT="60s"
COVERAGE_THRESHOLD=80
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# Test results tracking
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# ============================================================================
# Helper Functions
# ============================================================================

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
}

log_error() {
    echo -e "${RED}[FAIL]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_section() {
    echo -e "\n${BOLD}${BLUE}══════════════════════════════════════════════════════════════${NC}"
    echo -e "${BOLD}${BLUE}  $1${NC}"
    echo -e "${BOLD}${BLUE}══════════════════════════════════════════════════════════════${NC}\n"
}

# ============================================================================
# Go Tests
# ============================================================================

run_go_unit_tests() {
    log_section "Go Unit Tests: services/backend/auth"
    
    cd "${PROJECT_ROOT}/services/backend/auth"
    
    # Run unit tests with coverage
    log_info "Running middleware tests..."
    if go test -v -race -timeout "${GO_TEST_TIMEOUT}" -coverprofile=coverage.out -run "^Test" . 2>&1 | tee /tmp/go-test-output.log; then
        PASSED_TESTS=$((PASSED_TESTS + 1))
        log_success "Go unit tests passed"
        
        # Generate coverage report
        if [ -f coverage.out ]; then
            COVERAGE=$(go tool cover -func=coverage.out | grep total | awk '{print $3}' | sed 's/%//')
            log_info "Code coverage: ${COVERAGE}%"
            
            # Check coverage threshold
            if (( $(echo "${COVERAGE} >= ${COVERAGE_THRESHOLD}" | bc -l) )); then
                log_success "Coverage threshold met (${COVERAGE_THRESHOLD}%)"
            else
                log_warn "Coverage below threshold: ${COVERAGE}% < ${COVERAGE_THRESHOLD}%"
            fi
            
            # Generate HTML report
            go tool cover -html=coverage.out -o coverage.html
            log_info "Coverage report generated: coverage.html"
        fi
    else
        FAILED_TESTS=$((FAILED_TESTS + 1))
        log_error "Go unit tests failed"
        return 1
    fi
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
}

run_go_security_tests() {
    log_section "Go Security Tests: Adversarial Testing"
    
    cd "${PROJECT_ROOT}/services/backend/auth"
    
    # Run security-specific tests
    log_info "Running security test suite..."
    
    # Test categories
    SECURITY_TEST_CATEGORIES=(
        "TokenTampering"
        "ExpiredToken"
        "FutureToken"
        "InvalidIssuer"
        "InvalidAudience"
        "MalformedToken"
        "ReplayProtection"
        "KeyConfusion"
        "MissingRequiredClaims"
        "SignatureStripping"
    )
    
    for category in "${SECURITY_TEST_CATEGORIES[@]}"; do
        log_info "Testing: ${category}"
        if go test -v -run "^Test${category}" . 2>&1 | tee -a /tmp/go-security-test.log; then
            log_success "${category} tests passed"
        else
            log_error "${category} tests failed"
            FAILED_TESTS=$((FAILED_TESTS + 1))
        fi
        TOTAL_TESTS=$((TOTAL_TESTS + 1))
    done
    
    # Run stress tests (not in CI/short mode)
    if [ "${RUN_STRESS_TESTS:-false}" = "true" ]; then
        log_info "Running stress tests..."
        if go test -v -run "^TestStress" . 2>&1 | tee -a /tmp/go-stress-test.log; then
            log_success "Stress tests passed"
        else
            log_warn "Some stress tests may have failed (check logs)"
        fi
    else
        log_info "Skipping stress tests (set RUN_STRESS_TESTS=true to run)"
    fi
    
    PASSED_TESTS=$((TOTAL_TESTS - FAILED_TESTS))
}

# ============================================================================
# Integration Tests
# ============================================================================

run_integration_tests() {
    log_section "Integration Tests"
    
    cd "${PROJECT_ROOT}"
    
    # Check if integration test fixtures are available
    if [ -d "services/backend/test/integration" ]; then
        log_info "Running Go integration tests..."
        cd "services/backend/test/integration/auth"
        
        if go test -v -race -timeout "${GO_TEST_TIMEOUT}" ./... 2>&1 | tee /tmp/go-integration-test.log; then
            log_success "Go integration tests passed"
            PASSED_TESTS=$((PASSED_TESTS + 1))
        else
            log_error "Go integration tests failed"
            FAILED_TESTS=$((FAILED_TESTS + 1))
        fi
        TOTAL_TESTS=$((TOTAL_TESTS + 1))
    else
        log_warn "Integration test directory not found, skipping..."
    fi
}

# ============================================================================
# TypeScript Tests
# ============================================================================

run_typescript_tests() {
    log_section "TypeScript Integration Tests"
    
    cd "${PROJECT_ROOT}"
    
    # Check if TypeScript tests exist
    if [ -f "tests/integration/auth.test.ts" ]; then
        log_info "Running TypeScript auth tests with Vitest..."
        
        # Check if bun/npm is available
        if command -v bun &> /dev/null; then
            if bun test tests/integration/auth.test.ts 2>&1 | tee /tmp/ts-test-output.log; then
                log_success "TypeScript tests passed"
                PASSED_TESTS=$((PASSED_TESTS + 1))
            else
                log_error "TypeScript tests failed"
                FAILED_TESTS=$((FAILED_TESTS + 1))
            fi
        elif command -v npm &> /dev/null; then
            if npm test -- tests/integration/auth.test.ts 2>&1 | tee /tmp/ts-test-output.log; then
                log_success "TypeScript tests passed"
                PASSED_TESTS=$((PASSED_TESTS + 1))
            else
                log_error "TypeScript tests failed"
                FAILED_TESTS=$((FAILED_TESTS + 1))
            fi
        else
            log_warn "No package manager found, skipping TypeScript tests"
        fi
        TOTAL_TESTS=$((TOTAL_TESTS + 1))
    else
        log_warn "TypeScript test file not found, skipping..."
    fi
}

# ============================================================================
# Security Audit
# ============================================================================

run_security_audit() {
    log_section "Security Audit"
    
    cd "${PROJECT_ROOT}"
    
    # Check for common security issues in auth code
    log_info "Running security audit checks..."
    
    AUDIT_ISSUES=0
    
    # Check for hardcoded secrets
    if grep -r "sk-proj-" services/backend/auth/ 2>/dev/null || \
       grep -r "private_key.*=" services/backend/auth/*.go 2>/dev/null | grep -v "func\|var\|type" || \
       grep -r "password.*=" services/backend/auth/*.go 2>/dev/null | grep -v "// "; then
        log_warn "Potential hardcoded secrets found - review recommended"
        AUDIT_ISSUES=$((AUDIT_ISSUES + 1))
    fi
    
    # Check for insecure algorithms
    if grep -r "HS256\|HS384\|HS512\|none" services/backend/auth/*.go 2>/dev/null | grep -v "WithValidMethods\|// "; then
        log_warn "Potential insecure algorithm usage - review recommended"
        AUDIT_ISSUES=$((AUDIT_ISSUES + 1))
    fi
    
    # Check for debug/logging of sensitive data
    if grep -rn "log.*token\|fmt.*token\|print.*token" services/backend/auth/*.go 2>/dev/null | grep -v "// "; then
        log_warn "Potential sensitive data logging - review recommended"
        AUDIT_ISSUES=$((AUDIT_ISSUES + 1))
    fi
    
    if [ $AUDIT_ISSUES -eq 0 ]; then
        log_success "No obvious security issues found in audit"
    else
        log_warn "Security audit found ${AUDIT_ISSUES} potential issues"
    fi
    
    log_info "Security audit complete"
}

# ============================================================================
# Benchmark Tests
# ============================================================================

run_benchmarks() {
    log_section "Performance Benchmarks"
    
    cd "${PROJECT_ROOT}/services/backend/auth"
    
    log_info "Running benchmark tests..."
    
    if go test -bench=. -benchmem -run=^$ . 2>&1 | tee /tmp/benchmark-output.log; then
        log_success "Benchmarks completed"
        
        # Extract benchmark results
        if grep -q "Benchmark" /tmp/benchmark-output.log; then
            log_info "Benchmark results:"
            grep "Benchmark" /tmp/benchmark-output.log | head -10
        fi
    else
        log_warn "Benchmarks encountered issues"
    fi
}

# ============================================================================
# Coverage Report
# ============================================================================

generate_coverage_report() {
    log_section "Coverage Report Summary"
    
    cd "${PROJECT_ROOT}/services/backend/auth"
    
    if [ -f coverage.out ]; then
        echo ""
        echo "Package Coverage:"
        echo "-----------------"
        go tool cover -func=coverage.out | grep -E "^services/backend/auth" | while read -r line; do
            FILE=$(echo "$line" | awk '{print $1}')
            COV=$(echo "$line" | awk '{print $3}')
            echo "  ${FILE}: ${COV}"
        done
        
        TOTAL_COV=$(go tool cover -func=coverage.out | grep total | awk '{print $3}')
        echo ""
        echo "Total Coverage: ${TOTAL_COV}"
        
        # Coverage badge suggestion
        COV_NUM=$(echo "$TOTAL_COV" | sed 's/%//')
        if (( $(echo "$COV_NUM >= 80" | bc -l) )); then
            log_success "Coverage: ${TOTAL_COV} (Excellent)"
        elif (( $(echo "$COV_NUM >= 60" | bc -l) )); then
            log_warn "Coverage: ${TOTAL_COV} (Good)"
        else
            log_error "Coverage: ${TOTAL_COV} (Needs Improvement)"
        fi
    else
        log_warn "No coverage data available"
    fi
}

# ============================================================================
# Final Summary
# ============================================================================

print_summary() {
    log_section "Test Summary"
    
    echo ""
    echo -e "${BOLD}Test Results:${NC}"
    echo "  Total Tests:   ${TOTAL_TESTS}"
    echo -e "  ${GREEN}Passed:${NC}        ${PASSED_TESTS}"
    echo -e "  ${RED}Failed:${NC}        ${FAILED_TESTS}"
    
    if [ $FAILED_TESTS -eq 0 ]; then
        echo ""
        log_success "All tests passed! ✓"
        echo ""
        echo -e "${GREEN}Security validation complete. Auth system is ready for deployment.${NC}"
        return 0
    else
        echo ""
        log_error "Some tests failed! ✗"
        echo ""
        echo -e "${RED}Please review failed tests before deployment.${NC}"
        return 1
    fi
}

# ============================================================================
# Main
# ============================================================================

main() {
    echo -e "${BOLD}"
    echo "╔════════════════════════════════════════════════════════════════╗"
    echo "║        JWT Authentication Security Test Suite                  ║"
    echo "║        Phase 11: Auth Integration and JWT Gateway              ║"
    echo "╚════════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
    
    # Parse arguments
    RUN_BENCHMARKS=false
    RUN_AUDIT=true
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --benchmarks)
                RUN_BENCHMARKS=true
                shift
                ;;
            --no-audit)
                RUN_AUDIT=false
                shift
                ;;
            --stress)
                export RUN_STRESS_TESTS=true
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo ""
                echo "Options:"
                echo "  --benchmarks    Run performance benchmarks"
                echo "  --no-audit      Skip security audit"
                echo "  --stress        Include stress tests"
                echo "  --help          Show this help message"
                exit 0
                ;;
            *)
                log_error "Unknown option: $1"
                exit 1
                ;;
        esac
    done
    
    # Check prerequisites
    if ! command -v go &> /dev/null; then
        log_error "Go is not installed"
        exit 1
    fi
    
    # Run tests
    run_go_unit_tests
    run_go_security_tests
    run_integration_tests
    run_typescript_tests
    
    if [ "$RUN_AUDIT" = true ]; then
        run_security_audit
    fi
    
    if [ "$RUN_BENCHMARKS" = true ]; then
        run_benchmarks
    fi
    
    generate_coverage_report
    print_summary
    
    exit $FAILED_TESTS
}

# Run main function
main "$@"
