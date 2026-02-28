# EVID-P07: Service Role Key Handling Policy

**Phase:** 07 - Self-Hosted Supabase Platform Build  
**Date:** 2026-02-27  
**Compliance:** HIPAA, DPDP (India), SOC 2  
**Classification:** CONFIDENTIAL

---

## 1. Key Distinction: ANON_KEY vs SERVICE_ROLE_KEY

### 1.1 ANON_KEY (Anonymous/Public Key)

| Attribute | Value |
|-----------|-------|
| **Purpose** | Client-side authentication and public API access |
| **Permissions** | Respects Row Level Security (RLS) policies |
| **Exposure** | Safe to expose in client applications |
| **Environment Variable** | `SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **JWT Role** | `anon` |

**Usage Contexts:**
- Web applications (Next.js, React)
- Mobile applications (React Native, Expo)
- Public API endpoints
- Client-side JavaScript/TypeScript

### 1.2 SERVICE_ROLE_KEY (Secret Key)

| Attribute | Value |
|-----------|-------|
| **Purpose** | Server-side administrative operations |
| **Permissions** | Bypasses RLS policies (superuser access) |
| **Exposure** | **NEVER expose to clients** |
| **Environment Variable** | `SUPABASE_SERVICE_ROLE_KEY` |
| **JWT Role** | `service_role` |

**Usage Contexts:**
- Server-side API routes (Next.js API, Server Actions)
- Background jobs and workers
- Database migrations and seeding
- Admin dashboards (server-side only)
- ETL pipelines

---

## 2. Key Security Matrix

| Operation | ANON_KEY | SERVICE_ROLE_KEY | Notes |
|-----------|----------|------------------|-------|
| Client-side queries | ✅ | ❌ NEVER | RLS enforced |
| Server-side queries | ✅ | ✅ | Service role for admin ops |
| Bypass RLS | ❌ | ✅ | Only service_role |
| Create users | ❌ | ✅ | Admin only |
| Delete users | ❌ | ✅ | Admin only |
| Read all rows | ❌ | ✅ | Bypasses tenant isolation |
| Update any record | ❌ | ✅ | Bypasses ownership checks |

---

## 3. Kubernetes Secret Management

### 3.1 Secret Creation

```yaml
# supabase-secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: supabase-keys
  namespace: khanect-prod
  labels:
    app: supabase
    tier: security
    compliance: hipaa
    environment: production
type: Opaque
stringData:
  # Public keys - safe for client exposure
  ANON_KEY: "eyJhbGciOiJIUzI1NiIs..."
  
  # Service role keys - SERVER SIDE ONLY
  SERVICE_ROLE_KEY: "eyJhbGciOiJIUzI1NiIs..."
  
  # JWT secrets for token generation/validation
  JWT_SECRET: "your-256-bit-secret-minimum-32-chars"
  
  # Database passwords
  DB_PASSWORD: "<generated-secure-password>"
  POOLER_TENANT_ID: "<tenant-id>"
  
  # External secret manager integration (optional)
  VAULT_ADDR: "https://vault.khanect.internal:8200"
  VAULT_NAMESPACE: "khanect/supabase"
```

### 3.2 Secret Mounting

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: supabase-api
  namespace: khanect-prod
spec:
  template:
    spec:
      containers:
      - name: api
        image: supabase/gotrue:v2.x
        env:
        # ANON_KEY - can be referenced as env var
        - name: ANON_KEY
          valueFrom:
            secretKeyRef:
              name: supabase-keys
              key: ANON_KEY
        
        # SERVICE_ROLE_KEY - server containers only
        - name: SERVICE_ROLE_KEY
          valueFrom:
            secretKeyRef:
              name: supabase-keys
              key: SERVICE_ROLE_KEY
        
        # JWT secret for token validation
        - name: GOTRUE_JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: supabase-keys
              key: JWT_SECRET
        
        securityContext:
          allowPrivilegeEscalation: false
          readOnlyRootFilesystem: true
          runAsNonRoot: true
          runAsUser: 1000
          capabilities:
            drop:
            - ALL
```

### 3.3 Secret Access Controls

```yaml
# rbac.yaml - Restrict access to secrets
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: supabase-secret-reader
  namespace: khanect-prod
rules:
- apiGroups: [""]
  resources: ["secrets"]
  resourceNames: ["supabase-keys"]
  verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: supabase-secret-binding
  namespace: khanect-prod
subjects:
- kind: ServiceAccount
  name: supabase-api-sa
  namespace: khanect-prod
roleRef:
  kind: Role
  name: supabase-secret-reader
  apiGroup: rbac.authorization.k8s.io
```

---

## 4. External Secret Manager Integration (HashiCorp Vault)

### 4.1 Vault Configuration

```hcl
# vault/supabase-policy.hcl
path "secret/data/khanect/supabase/*" {
  capabilities = ["read"]
}

path "secret/data/khanect/supabase/service-role" {
  capabilities = ["read"]
  allowed_parameters = {
    "data" = []
  }
}

# Enable audit logging for key access
path "sys/audit/*" {
  capabilities = ["read", "list"]
}
```

### 4.2 External Secrets Operator

```yaml
# external-secrets.yaml
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: supabase-keys
  namespace: khanect-prod
spec:
  refreshInterval: "1h"
  secretStoreRef:
    name: vault-backend
    kind: SecretStore
  target:
    name: supabase-keys
    creationPolicy: Owner
    template:
      type: Opaque
      metadata:
        annotations:
          reloader.stakater.com/auto: "true"
  data:
  - secretKey: SERVICE_ROLE_KEY
    remoteRef:
      key: khanect/supabase/service-role
      property: key
  - secretKey: ANON_KEY
    remoteRef:
      key: khanect/supabase/anon
      property: key
  - secretKey: JWT_SECRET
    remoteRef:
      key: khanect/supabase/jwt
      property: secret
```

### 4.3 Secret Store Configuration

```yaml
# secret-store.yaml
apiVersion: external-secrets.io/v1beta1
kind: SecretStore
metadata:
  name: vault-backend
  namespace: khanect-prod
spec:
  provider:
    vault:
      server: "https://vault.khanect.internal:8200"
      path: "secret"
      version: "v2"
      auth:
        kubernetes:
          mountPath: "kubernetes"
          role: "supabase-secret-reader"
          serviceAccountRef:
            name: external-secrets-sa
```

---

## 5. Key Rotation Procedures

### 5.1 Scheduled Rotation (90-Day Policy)

```bash
#!/bin/bash
# rotate-supabase-keys.sh

set -euo pipefail

NAMESPACE="khanect-prod"
SECRET_NAME="supabase-keys"
VAULT_PATH="khanect/supabase"

# Generate new JWT secret (minimum 32 bytes)
NEW_JWT_SECRET=$(openssl rand -base64 48)

# Generate new service role key
NEW_SERVICE_ROLE_KEY=$(generate_service_role_key "$NEW_JWT_SECRET")

# Phase 1: Update Vault (source of truth)
vault kv put "secret/${VAULT_PATH}/jwt" secret="$NEW_JWT_SECRET"
vault kv put "secret/${VAULT_PATH}/service-role" key="$NEW_SERVICE_ROLE_KEY"

# Phase 2: Trigger rolling restart (K8s will pick up new secrets)
kubectl rollout restart deployment/supabase-api -n "$NAMESPACE"
kubectl rollout restart deployment/supabase-auth -n "$NAMESPACE"
kubectl rollout restart deployment/supabase-rest -n "$NAMESPACE"

# Phase 3: Verify rollout
kubectl rollout status deployment/supabase-api -n "$NAMESPACE" --timeout=300s

# Phase 4: Log rotation event
echo "$(date -Iseconds) - Key rotation completed" >> /var/log/khanect/key-rotation.log

# Phase 5: Invalidate old tokens (force re-login)
psql -c "SELECT auth.invalidate_all_sessions();"
```

### 5.2 Emergency Rotation Procedure

```bash
#!/bin/bash
# emergency-key-revocation.sh

# IMMEDIATE ACTIONS (0-5 minutes)

# 1. Revoke current keys in Vault (prevents new fetches)
vault kv delete secret/khanect/supabase/service-role

# 2. Scale down API to prevent usage
kubectl scale deployment/supabase-api --replicas=0 -n khanect-prod

# 3. Generate emergency keys
EMERGENCY_JWT_SECRET="EMERGENCY_$(openssl rand -hex 32)"
EMERGENCY_SERVICE_KEY=$(generate_service_role_key "$EMERGENCY_JWT_SECRET")

# 4. Inject emergency keys directly
kubectl create secret generic supabase-keys-emergency \
  --from-literal=SERVICE_ROLE_KEY="$EMERGENCY_SERVICE_KEY" \
  --from-literal=JWT_SECRET="$EMERGENCY_JWT_SECRET" \
  -n khanect-prod \
  --dry-run=client -o yaml | kubectl apply -f -

# 5. Scale back up with emergency keys
kubectl set env deployment/supabase-api \
  SERVICE_ROLE_KEY="--from=secretKeyRef:name=supabase-keys-emergency,key=SERVICE_ROLE_KEY" \
  -n khanect-prod

kubectl scale deployment/supabase-api --replicas=3 -n khanect-prod

# 6. Notify security team
curl -X POST "$SECURITY_WEBHOOK" \
  -H "Content-Type: application/json" \
  -d '{"severity":"CRITICAL","event":"emergency_key_rotation","timestamp":"'$(date -Iseconds)'"}'
```

### 5.3 Rotation Schedule

| Key Type | Rotation Frequency | Last Rotation | Next Rotation |
|----------|-------------------|---------------|---------------|
| JWT_SECRET | 90 days | 2026-01-15 | 2026-04-15 |
| SERVICE_ROLE_KEY | 90 days | 2026-01-15 | 2026-04-15 |
| ANON_KEY | 180 days | 2026-01-15 | 2026-07-15 |
| DB_PASSWORD | 90 days | 2026-01-15 | 2026-04-15 |

---

## 6. Key Usage Audit Logging

### 6.1 Audit Log Schema

```sql
-- Key usage audit table
CREATE TABLE IF NOT EXISTS security.key_usage_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_type TEXT NOT NULL CHECK (key_type IN ('anon', 'service_role')),
  key_fingerprint TEXT NOT NULL, -- First 16 chars of key hash
  operation TEXT NOT NULL,
  resource_path TEXT,
  ip_address INET,
  user_agent TEXT,
  tenant_id UUID,
  user_id UUID,
  success BOOLEAN NOT NULL,
  error_message TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  
  -- Partitioning for performance
  log_date DATE GENERATED ALWAYS AS (DATE(timestamp)) STORED
) PARTITION BY RANGE (log_date);

-- Create monthly partitions
CREATE TABLE security.key_usage_audit_2026_02 
  PARTITION OF security.key_usage_audit
  FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

-- Retention: 7 years for HIPAA
```

### 6.2 Audit Triggers

```sql
-- Function to log service role usage
CREATE OR REPLACE FUNCTION security.log_service_role_usage()
RETURNS TRIGGER AS $$
BEGIN
  IF current_user = 'service_role' THEN
    INSERT INTO security.key_usage_audit (
      key_type,
      key_fingerprint,
      operation,
      resource_path,
      tenant_id,
      user_id,
      success
    ) VALUES (
      'service_role',
      LEFT(MD5(current_setting('app.current_key')), 16),
      TG_OP,
      TG_TABLE_NAME,
      NULLIF(current_setting('app.current_tenant', true), '')::UUID,
      auth.uid(),
      TRUE
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply to sensitive tables
CREATE TRIGGER audit_service_role_patients
  BEFORE INSERT OR UPDATE OR DELETE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION security.log_service_role_usage();
```

### 6.3 Audit Log Monitoring

```yaml
# prometheus-alerts.yaml
groups:
- name: key-security
  rules:
  # Alert on excessive service role usage
  - alert: HighServiceRoleUsage
    expr: |
      sum(rate(key_usage_audit_total{key_type="service_role"}[5m])) > 100
    for: 2m
    labels:
      severity: warning
    annotations:
      summary: "High service role key usage detected"
      description: "Service role key usage exceeds 100 req/min"
  
  # Alert on failed authentication attempts
  - alert: KeyAuthenticationFailures
    expr: |
      sum(rate(key_usage_audit_total{success="false"}[5m])) > 10
    for: 1m
    labels:
      severity: critical
    annotations:
      summary: "Multiple key authentication failures"
      description: "Possible key compromise attempt"
  
  # Alert on unusual IP access patterns
  - alert: UnusualKeyAccessPattern
    expr: |
      count by (ip_address) (key_usage_audit_total[1h]) > 1000
    for: 5m
    labels:
      severity: warning
    annotations:
      summary: "Unusual access pattern from IP"
```

---

## 7. Emergency Key Revocation

### 7.1 Revocation Triggers

| Scenario | Response Time | Action |
|----------|---------------|--------|
| Suspected compromise | Immediate | Emergency rotation |
| Employee termination | 1 hour | Key rotation + audit |
| Security incident | Immediate | Full key regeneration |
| Routine expiration | 7 days advance | Scheduled rotation |

### 7.2 Revocation Checklist

```markdown
## Emergency Key Revocation Checklist

### Immediate (0-15 minutes)
- [ ] Identify compromised key scope
- [ ] Revoke key in Vault/AWS Secrets Manager
- [ ] Scale down affected services
- [ ] Activate incident response team
- [ ] Notify stakeholders (Security, DevOps, Compliance)

### Short-term (15-60 minutes)
- [ ] Generate new keys
- [ ] Deploy emergency key configuration
- [ ] Scale up services with new keys
- [ ] Verify service health
- [ ] Force token refresh for all sessions

### Follow-up (1-24 hours)
- [ ] Full audit of key usage logs
- [ ] Identify potential data exposure
- [ ] Update incident report
- [ ] Schedule post-incident review
- [ ] Update runbooks if needed

### Compliance (24-72 hours)
- [ ] HIPAA breach assessment (if PHI involved)
- [ ] DPDP notification (if required)
- [ ] Document lessons learned
- [ ] Update security policies
```

### 7.3 Automated Revocation

```python
# key_revocation_service.py
from datetime import datetime
import hvac
import kubernetes

class KeyRevocationService:
    def __init__(self):
        self.vault = hvac.Client(url='https://vault.khanect.internal')
        self.k8s = kubernetes.client.CoreV1Api()
    
    async def revoke_key(self, key_id: str, reason: str):
        """Revoke a key immediately"""
        
        # 1. Log revocation event
        await self.log_revocation(key_id, reason)
        
        # 2. Revoke in Vault
        self.vault.secrets.kv.v2.delete_metadata_and_all_versions(
            path=f'khanect/supabase/{key_id}'
        )
        
        # 3. Trigger immediate rotation
        await self.emergency_rotation()
        
        # 4. Invalidate active sessions
        await self.invalidate_sessions(key_id)
        
        # 5. Notify security team
        await self.send_alert(f"Key {key_id} revoked: {reason}")
    
    async def emergency_rotation(self):
        """Perform emergency key rotation"""
        # Implementation details...
        pass
```

---

## 8. Client-Side Key Security

### 8.1 Environment Variable Rules

```javascript
// ✅ CORRECT: ANON_KEY in public env
// .env.local
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...

// ❌ WRONG: Never expose service role key
// .env.local
// NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=... ❌ NEVER DO THIS
```

### 8.2 Build-Time Validation

```javascript
// scripts/validate-env.js
const forbiddenEnvs = [
  'NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY',
  'NEXT_PUBLIC_SERVICE_ROLE_KEY',
  'EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY',
];

for (const env of forbiddenEnvs) {
  if (process.env[env]) {
    console.error(`❌ SECURITY VIOLATION: ${env} must never be public`);
    process.exit(1);
  }
}

console.log('✅ Environment validation passed');
```

### 8.3 CI/CD Enforcement

```yaml
# .github/workflows/security-check.yml
name: Security Validation
on: [push, pull_request]

jobs:
  check-keys:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    - name: Check for exposed service role keys
      run: |
        if grep -r "SERVICE_ROLE_KEY" --include="*.tsx" --include="*.ts" --include="*.jsx" --include="*.js" apps/web/src/ apps/mobile-*/src/; then
          echo "❌ Service role key found in client code!"
          exit 1
        fi
    
    - name: Validate environment files
      run: node scripts/validate-env.js
    
    - name: Check for hardcoded keys
      run: |
        if grep -r "eyJhbGciOiJIUzI1NiIs" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" .; then
          echo "❌ Hardcoded JWT found!"
          exit 1
        fi
```

---

## 9. Compliance Mapping

| Control | Requirement | Implementation | Evidence |
|---------|-------------|----------------|----------|
| HIPAA §164.312(a)(1) | Access Control | Key-based authentication | This document |
| HIPAA §164.312(a)(2)(i) | Unique User ID | Service role key tracking | Audit logs |
| HIPAA §164.312(a)(2)(iv) | Encryption/Decryption | JWT secret encryption | Vault config |
| DPDP §8(3) | Data Security | Key rotation procedures | Rotation scripts |
| DPDP §12 | Data Breach Notification | Emergency revocation | Incident response |
| SOC 2 CC6.1 | Logical access security | RBAC + key management | K8s RBAC config |
| SOC 2 CC6.6 | Encryption key management | Vault integration | Secret store config |
| SOC 2 CC7.2 | System monitoring | Audit logging | Audit schema |

---

## 10. References

- [Supabase Security Docs](https://supabase.com/docs/guides/database/secure-data)
- [Kubernetes Secrets Best Practices](https://kubernetes.io/docs/concepts/security/secrets-good-practices/)
- [HashiCorp Vault Documentation](https://developer.hashicorp.com/vault/docs)
- [HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/index.html)
- [DPDP Act 2023](https://www.meity.gov.in/digital-personal-data-protection-act-2023)

---

**Document Owner:** Security Engineering Team  
**Review Cycle:** Quarterly  
**Next Review:** 2026-05-27
