#!/usr/bin/env bash
# Apply Supabase shared migrations to the supabase_web database via kubectl exec.
# Only applies the 11 safe migrations in correct dependency order.
# Skips migrations that reference tables in separate Encore databases.
#
# Usage:
#   bash scripts/apply-supabase-migrations.sh
#
# Environment variables:
#   NAMESPACE    - K8s namespace for CNPG (default: supabase)
#   PG_POD       - CNPG pod name (default: khanect-pg-1)
#   PG_USER      - PG superuser (default: postgres)
#
# Prerequisites:
#   - kubectl configured with DOKS context
#   - CNPG cluster healthy with supabase_web database
#   - GoTrue schema (auth.users, auth.uid()) already initialized
#   - Supabase roles (anon, authenticated, service_role) already created

set -euo pipefail

NS="${NAMESPACE:-supabase}"
POD="${PG_POD:-khanect-pg-1}"
PG_USER="${PG_USER:-postgres}"
DB="supabase_web"
MIGRATIONS_DIR="supabase/migrations"

# Separate tracking table — GoTrue owns schema_migrations, we use our own
TRACKING_TABLE="supabase_app_migrations"

# --- Helpers ---

psql_run() {
  kubectl exec -i "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -v ON_ERROR_STOP=1 "$@"
}

is_applied() {
  local ver="$1"
  local result
  result=$(kubectl exec "$POD" -n "$NS" -- \
    psql -U "$PG_USER" -d "$DB" -tAc \
    "SELECT 1 FROM $TRACKING_TABLE WHERE version='$ver'" 2>/dev/null || echo "")
  [ "$result" = "1" ]
}

table_exists() {
  local tbl="$1"
  local result
  result=$(kubectl exec "$POD" -n "$NS" -- \
    psql -U "$PG_USER" -d "$DB" -tAc \
    "SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name='$tbl'" 2>/dev/null || echo "")
  [ "$result" = "1" ]
}

init_tracking() {
  psql_run -c "CREATE TABLE IF NOT EXISTS $TRACKING_TABLE (
    version TEXT NOT NULL PRIMARY KEY,
    filename TEXT NOT NULL,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );" 2>/dev/null || true
}

apply_migration() {
  local ver="$1" file="$2"
  local filename
  filename=$(basename "$file")

  if is_applied "$ver"; then
    echo "  [ok] $ver already applied ($filename)"
    return 0
  fi

  echo "  --> Applying $ver: $filename"
  cat "$file" | psql_run
  psql_run -c "INSERT INTO $TRACKING_TABLE (version, filename) VALUES ('$ver', '$filename');"
  echo "  [ok] $ver done"
}

mark_applied() {
  local ver="$1" file="$2" reason="$3"
  local filename
  filename=$(basename "$file")

  if is_applied "$ver"; then
    echo "  [ok] $ver already applied ($filename)"
    return 0
  fi

  echo "  [skip] $ver: $filename — $reason (marking as applied)"
  psql_run -c "INSERT INTO $TRACKING_TABLE (version, filename) VALUES ('$ver', '$filename');"
}

# --- Verify connectivity ---

echo "Verifying connectivity to $DB..."
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -c "SELECT 1" >/dev/null 2>&1 || {
  echo "ERROR: Cannot connect to $DB on $POD in namespace $NS"
  exit 1
}
echo "Connected to $DB on $POD"

# Verify auth schema exists (GoTrue must have initialized)
AUTH_OK=$(kubectl exec "$POD" -n "$NS" -- \
  psql -U "$PG_USER" -d "$DB" -tAc \
  "SELECT 1 FROM pg_namespace WHERE nspname='auth'" 2>/dev/null || echo "")
if [ "$AUTH_OK" != "1" ]; then
  echo "ERROR: auth schema not found — GoTrue must initialize first"
  exit 1
fi
echo "auth schema present (GoTrue initialized)"

init_tracking

echo ""
echo "=== Step 1: Foundation (multi-tenant infrastructure) ==="

# 001 — tenants table may already exist from manual/CNPG init setup
F="$MIGRATIONS_DIR/20260201042542_001_tenants.sql"
if table_exists "tenants"; then
  mark_applied "001_tenants" "$F" "tenants table already exists"
else
  apply_migration "001_tenants" "$F"
fi

# 014 — self-hosted Supabase collision repair + public signup directory
apply_migration "014_tenant_signup_directory" "$MIGRATIONS_DIR/20260321123000_014_tenant_signup_directory.sql"

# 002 — profiles linked to auth.users
apply_migration "002_profiles" "$MIGRATIONS_DIR/20260201042552_002_profiles.sql"

# 003 — get_my_tenant_id(), is_super_admin()
apply_migration "003_rls_helper_functions" "$MIGRATIONS_DIR/20260201042609_003_rls_helper_functions.sql"

# 004 — auto-create profile on GoTrue signup
apply_migration "004_profile_trigger" "$MIGRATIONS_DIR/20260201044017_004_profile_auto_creation_trigger.sql"

# profile_status — account lifecycle management (safe, only touches profiles)
apply_migration "profile_status" "$MIGRATIONS_DIR/20260415030000_profile_status.sql"

# wards_beds — inpatient management (safe, standalone tables)
apply_migration "wards_beds_tables" "$MIGRATIONS_DIR/20260415010000_wards_beds_tables.sql"

# 007 — mobile sync infrastructure (upload_sessions, sync_checkpoints, tombstones)
apply_migration "007_mobile_sync" "$MIGRATIONS_DIR/007_mobile_sync.sql"

# 008 — push tokens and notification queue
apply_migration "008_push_notifications" "$MIGRATIONS_DIR/008_push_notifications.sql"

echo ""
echo "=== Step 2: RLS + RBAC ==="

# RLS policies on tenants + profiles (requires helper functions from step 1)
apply_migration "004_rls_policies" "$MIGRATIONS_DIR/004_rls_policies.sql"

# RBAC tables: roles, permissions, role_permissions, user_roles
apply_migration "005_rbac_system" "$MIGRATIONS_DIR/005_rbac_system.sql"

# Audit logs table
apply_migration "006_audit_logs" "$MIGRATIONS_DIR/006_audit_logs.sql"

echo ""
echo "=== Step 3: Standalone safe migrations ==="

# KV store (no dependencies)
apply_migration "kv_store" "$MIGRATIONS_DIR/20260131103632_create_kv_table_24f09bbb.sql"

# Inventory + reports tables (references tenants only, uses IF NOT EXISTS)
apply_migration "inventory_and_reports" "$MIGRATIONS_DIR/20260228160000_inventory_and_reports_tables.sql"

# 009 — consent management (ABDM compliance, references patients + auth.users)
apply_migration "009_consent_management" "$MIGRATIONS_DIR/009_consent_management.sql"

# 010 — comprehensive audit logging (references patients + consent_artifacts)
apply_migration "010_audit_logging" "$MIGRATIONS_DIR/010_audit_logging.sql"

# 012 — harden service role policies (requires consent_audit_log from 009)
apply_migration "012_harden_service_role_policies" "$MIGRATIONS_DIR/20260224093000_012_harden_service_role_policies.sql"

# 020 — compliance alerts (references patients, uses get_my_tenant_id)
apply_migration "020_compliance_alerts" "$MIGRATIONS_DIR/020_compliance_alerts.sql"

# 021 — compliance scheduler (references tenants + auth.users only)
apply_migration "021_compliance_scheduler" "$MIGRATIONS_DIR/021_compliance_scheduler.sql"

echo ""
echo "=== Step 4: Supabase role grants ==="

echo "  --> Granting PostgREST role switching (SET ROLE) to supabase_services..."
psql_run -c "GRANT anon TO supabase_services;"
psql_run -c "GRANT authenticated TO supabase_services;"
psql_run -c "GRANT service_role TO supabase_services;"
echo "  [ok] Role membership grants applied"
echo ""

echo "  --> Granting schema access to Supabase roles..."
# Schema usage
psql_run -c "GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;"

# Default privileges for future tables
psql_run -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO anon;"
psql_run -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO authenticated;"
psql_run -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO service_role;"

# Grant on existing tables
psql_run -c "GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;"
psql_run -c "GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;"
psql_run -c "GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;"

# Sequences
psql_run -c "GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated, service_role;"
psql_run -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE ON SEQUENCES TO authenticated, service_role;"

echo "  [ok] Role grants applied"

echo ""
echo "=== Step 5: Self-hosted auth compatibility ==="

# Re-apply after broad grants so compatibility views stay locked down and
# supabase_services keeps auth-first search_path on fresh rollouts.
apply_migration \
  "013_auth_compatibility" \
  "$MIGRATIONS_DIR/20260320181500_013_restore_public_users_compat_view.sql"

echo ""
echo "=== Supabase shared migrations complete ==="
echo ""
echo "Migrations applied (18 safe, 16 skipped with cross-DB dependencies):"
echo "  Step 1: tenants, tenant_signup_directory, profiles, rls_helper_functions, profile_auto_creation_trigger, profile_status, wards_beds, mobile_sync, push_notifications"
echo "  Step 2: rls_policies, rbac_system, audit_logs"
echo "  Step 3: kv_store, inventory_and_reports, consent_management, audit_logging, compliance_alerts, compliance_scheduler"
echo "  Step 4: role membership + schema grants (anon, authenticated, service_role)"
echo "  Step 5: auth_compatibility, harden_service_role_policies"
echo ""
echo "Verify with:"
echo "  kubectl exec $POD -n $NS -- psql -U $PG_USER -d $DB -c '\\dt public.*'"
