#!/usr/bin/env bash
# One-shot fix: Grant PostgREST role switching permissions
# Run this once on existing CNPG clusters where supabase_services
# needs SET ROLE access to anon/authenticated/service_role.
#
# Usage:
#   bash scripts/fix-postgrest-role-grant.sh
#
# Environment variables:
#   NAMESPACE    - K8s namespace for CNPG (default: supabase)
#   PG_POD       - CNPG pod name (default: khanect-pg-1)

set -euo pipefail

NS="${NAMESPACE:-supabase}"
POD="${PG_POD:-khanect-pg-1}"
PG_USER="postgres"
DB="supabase_web"

echo "=== PostgREST Role Grant Fix ==="
echo "Cluster: $POD in namespace $NS"
echo ""

# Verify connectivity
echo "Verifying connectivity..."
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -c "SELECT 1" >/dev/null 2>&1 || {
  echo "ERROR: Cannot connect to $DB on $POD in namespace $NS"
  exit 1
}

# Check current state
echo "Checking current role memberships..."
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -tAc \
  "SELECT r.rolname AS role, m.rolname AS member_of
   FROM pg_auth_members am
   JOIN pg_roles r ON r.oid = am.member
   JOIN pg_roles m ON m.oid = am.roleid
   WHERE r.rolname = 'supabase_services';" || true

echo ""
echo "Granting RLS roles to supabase_services..."

kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -v ON_ERROR_STOP=1 -c \
  "GRANT anon TO supabase_services;
   GRANT authenticated TO supabase_services;
   GRANT service_role TO supabase_services;"

echo "[ok] Role membership grants applied"
echo ""

# Verify
echo "Verifying role memberships after fix..."
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -tAc \
  "SELECT r.rolname AS role, m.rolname AS member_of
   FROM pg_auth_members am
   JOIN pg_roles r ON r.oid = am.member
   JOIN pg_roles m ON m.oid = am.roleid
   WHERE r.rolname = 'supabase_services';"

echo ""
echo "Testing SET ROLE..."
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -c \
  "SET ROLE supabase_services; SET ROLE anon; RESET ROLE; SELECT 'SET ROLE anon: OK';"
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -c \
  "SET ROLE supabase_services; SET ROLE authenticated; RESET ROLE; SELECT 'SET ROLE authenticated: OK';"
kubectl exec "$POD" -n "$NS" -- psql -U "$PG_USER" -d "$DB" -c \
  "SET ROLE supabase_services; SET ROLE service_role; RESET ROLE; SELECT 'SET ROLE service_role: OK';"

echo ""
echo "=== Fix complete ==="
echo ""
echo "PostgREST should now be able to SET ROLE to anon/authenticated/service_role."
echo "Restart PostgREST to pick up the change:"
echo "  kubectl rollout restart deployment/postgrest -n $NS"
