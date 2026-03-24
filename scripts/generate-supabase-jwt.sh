#!/usr/bin/env bash
# Generate Supabase JWT secret + ANON_KEY + SERVICE_ROLE_KEY, patch the K8s secret,
# and keep Kong's declarative key-auth config in sync.
# Idempotent: skips generation if real keys already exist (not CHANGEME placeholders).
#
# Usage:
#   bash scripts/generate-supabase-jwt.sh
#
# Environment variables:
#   NAMESPACE    - K8s namespace (default: supabase)
#
# Prerequisites:
#   - kubectl configured with DOKS context
#   - Node.js available (for JWT signing)
#   - supabase namespace exists

set -euo pipefail

NS="${NAMESPACE:-supabase}"
SECRET_NAME="supabase-jwt"

# --- Load existing keys when present, otherwise generate them ---
# The supabase-jwt secret is managed exclusively by this script (not in Kustomize)
# to prevent kubectl apply from overwriting real keys with CHANGEME placeholders.

CURRENT_SECRET=$(kubectl -n "$NS" get secret "$SECRET_NAME" -o jsonpath='{.data.JWT_SECRET}' 2>/dev/null || echo "")
JWT_SECRET=""
ANON_KEY=""
SERVICE_ROLE_KEY=""
PATCH_SECRET=false

if [ -n "$CURRENT_SECRET" ]; then
  DECODED=$(echo "$CURRENT_SECRET" | base64 -d 2>/dev/null || echo "")
  if [ -n "$DECODED" ] && [[ "$DECODED" != CHANGEME* ]]; then
    JWT_SECRET="$DECODED"
    echo "JWT keys already configured (not placeholders) — reusing existing secret"

    CURRENT_ANON_KEY=$(kubectl -n "$NS" get secret "$SECRET_NAME" -o jsonpath='{.data.ANON_KEY}' 2>/dev/null || echo "")
    if [ -n "$CURRENT_ANON_KEY" ]; then
      ANON_KEY=$(echo "$CURRENT_ANON_KEY" | base64 -d 2>/dev/null || echo "")
    fi

    CURRENT_SERVICE_ROLE_KEY=$(kubectl -n "$NS" get secret "$SECRET_NAME" -o jsonpath='{.data.SERVICE_ROLE_KEY}' 2>/dev/null || echo "")
    if [ -n "$CURRENT_SERVICE_ROLE_KEY" ]; then
      SERVICE_ROLE_KEY=$(echo "$CURRENT_SERVICE_ROLE_KEY" | base64 -d 2>/dev/null || echo "")
    fi
  fi
fi

if [ -z "$JWT_SECRET" ]; then
  echo "Generating Supabase JWT keys..."
  JWT_SECRET=$(openssl rand -hex 32)
  echo "  [ok] JWT_SECRET generated (64-char hex)"
  PATCH_SECRET=true
fi

# --- Generate ANON_KEY and SERVICE_ROLE_KEY ---
# These are JWTs signed with HS256 using the JWT_SECRET.
# Uses Node.js crypto (no npm packages needed).

generate_jwt() {
  local role="$1" secret="$2"
  JWT_ROLE="$role" JWT_SEC="$secret" node -e "
    const crypto = require('crypto');

    function base64url(buf) {
      return buf.toString('base64')
        .replace(/=/g, '')
        .replace(/\\+/g, '-')
        .replace(/\\//g, '_');
    }

    const header = base64url(Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
    const now = Math.floor(Date.now() / 1000);
    const payload = base64url(Buffer.from(JSON.stringify({
      role: process.env.JWT_ROLE,
      iss: 'supabase',
      iat: now,
      exp: now + 315360000  // 10 years
    })));

    const sig = base64url(
      crypto.createHmac('sha256', process.env.JWT_SEC)
        .update(header + '.' + payload)
        .digest()
    );

    console.log(header + '.' + payload + '.' + sig);
  "
}

if [ -z "$ANON_KEY" ] || [[ "$ANON_KEY" == CHANGEME* ]]; then
  ANON_KEY=$(generate_jwt "anon" "$JWT_SECRET")
  echo "  [ok] ANON_KEY generated"
  PATCH_SECRET=true
else
  echo "  [ok] Reusing existing ANON_KEY"
fi

if [ -z "$SERVICE_ROLE_KEY" ] || [[ "$SERVICE_ROLE_KEY" == CHANGEME* ]]; then
  SERVICE_ROLE_KEY=$(generate_jwt "service_role" "$JWT_SECRET")
  echo "  [ok] SERVICE_ROLE_KEY generated"
  PATCH_SECRET=true
else
  echo "  [ok] Reusing existing SERVICE_ROLE_KEY"
fi

# --- Patch K8s secret ---

if [ "$PATCH_SECRET" = true ]; then
  echo "  --> Patching $SECRET_NAME in namespace $NS..."
  kubectl -n "$NS" create secret generic "$SECRET_NAME" \
    --from-literal=JWT_SECRET="$JWT_SECRET" \
    --from-literal=ANON_KEY="$ANON_KEY" \
    --from-literal=SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY" \
    --dry-run=client -o yaml | kubectl apply -f -

  echo "  [ok] Secret $SECRET_NAME updated"
else
  echo "  [ok] Secret $SECRET_NAME already up to date"
fi

# --- Patch Kong key-auth config ---

patch_kong_config() {
  local current_config updated_config temp_file

  current_config=$(kubectl -n "$NS" get configmap kong-config -o jsonpath='{.data.kong\.yml}')

  updated_config=$(
    ANON_KEY="$ANON_KEY" SERVICE_ROLE_KEY="$SERVICE_ROLE_KEY" node -e "
      const fs = require('fs');
      const input = fs.readFileSync(0, 'utf8');
      const anonKey = process.env.ANON_KEY;
      const serviceRoleKey = process.env.SERVICE_ROLE_KEY;

      const updated = input
        .replace(
          /(- username: anon\\s+keyauth_credentials:\\s+- key: ).+/m,
          (_, prefix) => prefix + anonKey
        )
        .replace(
          /(- username: service_role\\s+keyauth_credentials:\\s+- key: ).+/m,
          (_, prefix) => prefix + serviceRoleKey
        );

      if (updated === input) {
        console.error('Failed to patch kong-config with generated JWT keys');
        process.exit(1);
      }

      process.stdout.write(updated);
    " <<<"$current_config"
  )

  temp_file=$(mktemp)
  printf '%s' "$updated_config" > "$temp_file"

  kubectl -n "$NS" create configmap kong-config \
    --from-file=kong.yml="$temp_file" \
    --dry-run=client -o yaml | kubectl apply -f -

  rm -f "$temp_file"
}

echo "  --> Patching kong-config in namespace $NS..."
patch_kong_config
echo "  [ok] kong-config updated"

# --- Restart services that use JWT ---

echo "  --> Restarting Supabase services..."
for deploy in gotrue postgrest realtime kong; do
  if kubectl -n "$NS" get deployment "$deploy" >/dev/null 2>&1; then
    kubectl -n "$NS" rollout restart deployment/"$deploy"
    echo "  [ok] Restarted $deploy"
  else
    echo "  [skip] $deploy deployment not found"
  fi
done

echo ""
echo "=== Supabase JWT keys configured ==="
echo ""
echo "Verify services are healthy:"
echo "  kubectl -n $NS get pods"
echo "  kubectl -n $NS logs deployment/gotrue --tail=5"
echo "  kubectl -n $NS logs deployment/postgrest --tail=5"
