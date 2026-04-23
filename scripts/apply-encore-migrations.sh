#!/usr/bin/env bash
# Apply Encore service migrations to CNPG databases via kubectl exec.
# Run from repo root with kubectl configured for the DOKS cluster.
#
# Usage:
#   bash scripts/apply-encore-migrations.sh
#
# Environment variables:
#   NAMESPACE    - K8s namespace for CNPG (default: supabase)
#   PG_POD       - CNPG pod name (default: khanect-pg-1)
#   PG_USER      - PG superuser (default: postgres)
#   APP_USER     - Application DB user (default: encore_backend)
#
# Prerequisites:
#   - kubectl configured with DOKS context
#   - CNPG cluster healthy
#   - encore_backend user created with GRANT ALL ON SCHEMA public

set -euo pipefail

NS="${NAMESPACE:-supabase}"
POD="${PG_POD:-khanect-pg-1}"
PG_USER="${PG_USER:-postgres}"
APP_USER="${APP_USER:-encore_backend}"
BACKEND="services/backend"

# --- Helpers ---

psql_run() {
  local db="$1"; shift
  kubectl exec -i "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$db" -v ON_ERROR_STOP=1 "$@"
}

is_applied() {
  local db="$1" ver="$2"
  local result
  result=$(kubectl exec "$POD" -n "$NS" -- \
    psql -U "$PG_USER" -d "$db" -tAc \
    "SELECT 1 FROM schema_migrations WHERE version=$ver" 2>/dev/null || echo "")
  [ "$result" = "1" ]
}

init_tracking() {
  local db="$1"
  echo "=== $db ==="
  psql_run "$db" -c \
    "CREATE TABLE IF NOT EXISTS schema_migrations (version bigint NOT NULL PRIMARY KEY, dirty boolean NOT NULL DEFAULT false);" \
    2>/dev/null || true
}

apply_migration() {
  local db="$1" ver="$2" file="$3"
  if is_applied "$db" "$ver"; then
    echo "  [ok] v$ver already applied"
    return 0
  fi
  echo "  --> Applying v$ver: $(basename "$file")"
  cat "$file" | psql_run "$db"
  psql_run "$db" -c "INSERT INTO schema_migrations (version, dirty) VALUES ($ver, false);"
  echo "  [ok] v$ver done"
}

grant_app_access() {
  local db="$1"
  echo "  --> Granting $APP_USER access to all tables in $db"
  psql_run "$db" -c "GRANT ALL ON ALL TABLES IN SCHEMA public TO $APP_USER;"
  psql_run "$db" -c "GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO $APP_USER;"
  psql_run "$db" -c "ALTER DEFAULT PRIVILEGES FOR USER $PG_USER IN SCHEMA public GRANT ALL ON TABLES TO $APP_USER;"
  psql_run "$db" -c "ALTER DEFAULT PRIVILEGES FOR USER $PG_USER IN SCHEMA public GRANT ALL ON SEQUENCES TO $APP_USER;"
}

# --- Verify connectivity ---

echo "Verifying CNPG connectivity..."
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -c "SELECT 1" >/dev/null 2>&1 || {
  echo "ERROR: Cannot connect to CNPG pod $POD in namespace $NS"
  exit 1
}
echo "Connected to $POD"

# Ensure encore_backend can bypass RLS (matches Encore dev mode behavior).
# Background workers (job dequeue) run without tenant context and need cross-tenant access.
echo "Ensuring $APP_USER has BYPASSRLS..."
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -c "ALTER ROLE $APP_USER BYPASSRLS;" 2>/dev/null || true

# Grant schema-level CREATE to app user on all Encore databases
echo "Granting schema permissions..."
for db in agent abdm appointments auth billing inventory jobs patients reports; do
  kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$db" -c "GRANT ALL ON SCHEMA public TO $APP_USER;" 2>/dev/null || true
done

echo ""

# --- Agent database ---
# Needs tenants table as FK prereq for migrations 003-005

init_tracking agent
apply_migration agent 0 "$BACKEND/tenant/migrations/001_tenants.up.sql"
apply_migration agent 1 "$BACKEND/agent/migrations/001_agent_tables.up.sql"
apply_migration agent 2 "$BACKEND/agent/migrations/002_booking_confirmations.up.sql"
apply_migration agent 3 "$BACKEND/agent/migrations/003_agent_audit_log.up.sql"
apply_migration agent 4 "$BACKEND/agent/migrations/004_llm_usage_tracking.up.sql"
apply_migration agent 5 "$BACKEND/agent/migrations/005_voice_sessions.up.sql"
grant_app_access agent

# --- ABDM database ---

init_tracking abdm
apply_migration abdm 1 "$BACKEND/abdm/migrations/001_abdm_tables.up.sql"
grant_app_access abdm

# --- Appointments database ---

init_tracking appointments
apply_migration appointments 1 "$BACKEND/appointments/migrations/001_appointments_tables.up.sql"
apply_migration appointments 2 "$BACKEND/appointments/migrations/002_booking_tables.up.sql"
apply_migration appointments 3 "$BACKEND/appointments/migrations/003_booking_functions.up.sql"
grant_app_access appointments

# --- Billing database ---

init_tracking billing
apply_migration billing 1 "$BACKEND/billing/migrations/001_billing_tables.up.sql"
grant_app_access billing

# --- Inventory database ---

init_tracking inventory
apply_migration inventory 1 "$BACKEND/inventory/migrations/001_inventory_tables.up.sql"
grant_app_access inventory

# --- Jobs database ---

init_tracking jobs
apply_migration jobs 1 "$BACKEND/jobs/migrations/001_jobs_tables.up.sql"
grant_app_access jobs

# --- Patients database ---

init_tracking patients
apply_migration patients 1 "$BACKEND/patients/migrations/001_patients_tables.up.sql"
grant_app_access patients

# --- Reports database ---

init_tracking reports
apply_migration reports 1 "$BACKEND/reports/migrations/001_reports_tables.up.sql"
grant_app_access reports

echo ""
echo "=== All Encore service migrations applied ==="
echo ""
echo "Databases migrated: agent abdm appointments billing inventory jobs patients reports"
echo "Next steps:"
echo "  - Restart backend deployment: kubectl -n apps-production rollout restart deployment/backend"
echo "  - Verify health: kubectl -n apps-production rollout status deployment/backend"
