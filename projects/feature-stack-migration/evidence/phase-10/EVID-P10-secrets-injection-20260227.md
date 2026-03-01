# Secret Injection Patterns
# Khanect Omni Health - Phase 10 Security Hardening
# Date: 2026-02-27
# Version: 1.0.0

## Executive Summary

This document defines secure secret injection patterns for the Khanect Omni Health platform. All patterns leverage HashiCorp Vault and External Secrets Operator (ESO) to ensure secrets are never hardcoded, never logged, and never exposed in container images.

## Injection Patterns Overview

| Pattern | Use Case | Security Level | Complexity | Recommendation |
|---------|----------|----------------|------------|----------------|
| **Environment Variables** | Simple config, non-sensitive | Medium | Low | Development only |
| **Volume Mounts** | Config files, certificates | High | Medium | Recommended |
| **Init Containers** | Complex setup, transformation | High | Medium | Specific use cases |
| **Dynamic Secrets** | Database credentials, short-lived | Very High | High | Production default |
| **Vault Agent Sidecar** | Advanced templating, caching | Very High | High | Enterprise workloads |

## Pattern 1: Environment Variable Injection

### Overview
Secrets are injected as environment variables via External Secrets Operator. Suitable for simple string secrets.

### Architecture
```
┌─────────────────┐     ┌──────────────┐     ┌─────────────────┐
│  ExternalSecret │────▶│  Kubernetes  │────▶│     Pod Env     │
│    (ESO)        │     │    Secret    │     │   Variables     │
└─────────────────┘     └──────────────┘     └─────────────────┘
         │                                           │
         │          ┌───────────────────┐           │
         └─────────▶│  HashiCorp Vault  │◀──────────┘
                    │   (source of truth)  │
                    └───────────────────┘
```

### Implementation
```yaml
# 1. ExternalSecret definition
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: app-env-secrets
  namespace: default
spec:
  refreshInterval: "1h"
  secretStoreRef:
    kind: ClusterSecretStore
    name: vault-backend
  target:
    name: app-env-secrets
    creationPolicy: Owner
    template:
      type: Opaque
      data:
        # Individual key mapping
        DATABASE_URL: "{{ .db_url }}"
        REDIS_URL: "{{ .redis_url }}"
        API_KEY: "{{ .api_key }}"
  data:
    - secretKey: db_url
      remoteRef:
        key: secret/data/app/production
        property: database_url
    - secretKey: redis_url
      remoteRef:
        key: secret/data/app/production
        property: redis_url
    - secretKey: api_key
      remoteRef:
        key: secret/data/app/production
        property: api_key
```

```yaml
# 2. Pod deployment with env injection
apiVersion: apps/v1
kind: Deployment
metadata:
  name: khanect-web
spec:
  template:
    spec:
      containers:
        - name: app
          image: khanect/web:latest
          env:
            # Direct secret reference
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: app-env-secrets
                  key: DATABASE_URL
            - name: REDIS_URL
              valueFrom:
                secretKeyRef:
                  name: app-env-secrets
                  key: REDIS_URL
            # Optional: Combine multiple secrets
            - name: CONNECTION_STRING
              value: "$(DATABASE_URL)?sslmode=require"
```

### Security Considerations
⚠️ **WARNING**: Environment variables can be exposed via:
- `/proc/<pid>/environ` (accessible to root on host)
- `docker inspect` (container metadata)
- Application crash dumps/core dumps
- Process listings (`ps e`)

### Best Practices
```yaml
# Use secrets only for actual secrets
env:
  # ✅ Good: Non-sensitive config as plain env
  - name: LOG_LEVEL
    value: "info"
  - name: NODE_ENV
    value: "production"
  
  # ✅ Good: Sensitive data from secrets
  - name: DB_PASSWORD
    valueFrom:
      secretKeyRef:
        name: app-secrets
        key: db_password

# ❌ Bad: Never do this
env:
  - name: DATABASE_URL
    value: "postgres://user:PASSWORD@host/db"  # Hardcoded!
```

## Pattern 2: Volume Mount Injection

### Overview
Secrets are mounted as files in the container filesystem. Preferred for certificates, complex configs, and when applications expect file-based secrets.

### Architecture
```
┌─────────────────┐     ┌──────────────┐     ┌─────────────────┐
│  ExternalSecret │────▶│  Kubernetes  │────▶│  Volume Mount   │
│    (ESO)        │     │    Secret    │     │  (tmpfs/ramfs)  │
└─────────────────┘     └──────────────┘     └─────────────────┘
                                                      │
                                               ┌──────┴──────┐
                                               │   Pod FS    │
                                               │ /etc/secrets│
                                               └─────────────┘
```

### Implementation
```yaml
# 1. ExternalSecret with file template
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: app-file-secrets
  namespace: default
spec:
  refreshInterval: "1h"
  secretStoreRef:
    kind: ClusterSecretStore
    name: vault-backend
  target:
    name: app-file-secrets
    template:
      type: Opaque
      # Template entire config files
      data:
        # Database config file
        database.conf: |
          [database]
          host={{ .db_host }}
          port={{ .db_port }}
          user={{ .db_user }}
          password={{ .db_password }}
          database={{ .db_name }}
          ssl_mode=require
        
        # JSON config
        config.json: |
          {
            "api": {
              "key": "{{ .api_key }}",
              "endpoint": "{{ .api_endpoint }}"
            },
            "sentry": {
              "dsn": "{{ .sentry_dsn }}"
            }
          }
        
        # Raw certificate files
        tls.crt: "{{ .tls_cert }}"
        tls.key: "{{ .tls_key }}"
  dataFrom:
    - extract:
        key: secret/data/app/production/files
```

```yaml
# 2. Pod with volume mounts
apiVersion: apps/v1
kind: Deployment
metadata:
  name: khanect-web
spec:
  template:
    spec:
      containers:
        - name: app
          image: khanect/web:latest
          volumeMounts:
            # Mount secrets as files
            - name: secrets
              mountPath: "/etc/khanect/secrets"
              readOnly: true
            # Specific file mount for TLS
            - name: tls
              mountPath: "/etc/khanect/tls"
              readOnly: true
          env:
            # Point app to file locations
            - name: CONFIG_PATH
              value: "/etc/khanect/secrets/config.json"
            - name: DB_CONFIG_PATH
              value: "/etc/khanect/secrets/database.conf"
            - name: TLS_CERT_PATH
              value: "/etc/khanect/tls/tls.crt"
            - name: TLS_KEY_PATH
              value: "/etc/khanect/tls/tls.key"
      volumes:
        - name: secrets
          secret:
            secretName: app-file-secrets
            # CRITICAL: Use memory-backed storage
            defaultMode: 0400  # Read-only for owner
        - name: tls
          secret:
            secretName: khanect-tls
            defaultMode: 0400
```

### tmpfs/ramfs Security
```yaml
# Alternative: EmptyDir with memory medium (automatic)
# Kubernetes automatically uses tmpfs for secrets

# For additional security, explicitly use memory:
volumes:
  - name: secrets-work
    emptyDir:
      medium: Memory
      sizeLimit: 100Mi
```

### Security Benefits
✅ Secrets not visible in process environment  
✅ Files have explicit permissions (0400)  
✅ Memory-backed (tmpfs) - never written to disk  
✅ Application can read and immediately unset from memory  

## Pattern 3: Init Container Injection

### Overview
Init containers fetch and transform secrets before the main application starts. Useful for complex initialization or secret format conversion.

### Architecture
```
┌──────────────────┐
│   Init Container │────▶ Fetches secrets from Vault
│  (secret-init)   │────▶ Transforms/format converts
└────────┬─────────┘────▶ Writes to shared volume
         │
         ▼
┌──────────────────┐
│  Main Container  │────▶ Reads prepared secrets
│     (app)        │────▶ Normal startup
└──────────────────┘
```

### Implementation
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: khanect-web
spec:
  template:
    spec:
      initContainers:
        - name: secret-init
          image: hashicorp/vault:1.15.0
          command:
            - /bin/sh
            - -c
            - |
              set -e
              
              # Authenticate to Vault using Kubernetes auth
              export VAULT_TOKEN=$(vault write -field=token auth/kubernetes/login \
                role=app-init \
                jwt="$(cat /var/run/secrets/kubernetes.io/serviceaccount/token)")
              
              # Fetch and transform database credentials
              DB_CREDS=$(vault read -format=json database/creds/app-role)
              DB_USER=$(echo "$DB_CREDS" | jq -r .data.username)
              DB_PASS=$(echo "$DB_CREDS" | jq -r .data.password)
              
              # Create connection string
              cat > /shared-secrets/database-url.txt <<EOF
              postgres://${DB_USER}:${DB_PASS}@db.khanect.health:5432/khanect?sslmode=require
              EOF
              
              # Fetch API keys and create env file
              vault kv get -format=json secret/app/production | \
                jq -r '.data.data | to_entries | .[] | "\(.key)=\(.value)"' > /shared-secrets/api-keys.env
              
              # Fetch TLS cert and create PEM bundle
              vault kv get -field=certificate secret/tls/production > /shared-secrets/cert.pem
              vault kv get -field=private_key secret/tls/production > /shared-secrets/key.pem
              
              # Set secure permissions
              chmod 600 /shared-secrets/*
              
              echo "Secret initialization complete"
          env:
            - name: VAULT_ADDR
              value: "https://vault.vault.svc:8200"
            - name: VAULT_CACERT
              value: "/vault/tls/ca.crt"
          volumeMounts:
            - name: shared-secrets
              mountPath: /shared-secrets
            - name: vault-tls
              mountPath: /vault/tls
              readOnly: true
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            runAsNonRoot: true
            runAsUser: 100
      
      containers:
        - name: app
          image: khanect/web:latest
          volumeMounts:
            - name: shared-secrets
              mountPath: /run/secrets
              readOnly: true
          env:
            - name: DATABASE_URL_FILE
              value: "/run/secrets/database-url.txt"
      
      volumes:
        - name: shared-secrets
          emptyDir:
            medium: Memory
            sizeLimit: 10Mi
        - name: vault-tls
          secret:
            secretName: vault-tls
```

### Use Cases for Init Containers
1. **Secret transformation**: Convert Vault format to app-specific format
2. **Template rendering**: Use consul-template or similar
3. **Multi-source aggregation**: Combine secrets from multiple Vault paths
4. **Credential generation**: Create derived credentials (e.g., JWT from parts)
5. **Permission setup**: Create files with specific ownership

## Pattern 4: Dynamic Secret Injection

### Overview
Database credentials and other dynamic secrets are generated on-demand with short TTLs. This is the most secure pattern for database access.

### Architecture
```
Pod Start ──▶ Request dynamic credentials ──▶ Vault generates credentials
                                            └──▶ Creates DB user with TTL
                                                 └──▶ Returns credentials
                                                          └──▶ App connects
                                                               └──▶ Auto-revoke at TTL
```

### Implementation
```yaml
# 1. Vault Database Secret Engine Configuration
# (Applied via Terraform or vault CLI)
```

```hcl
# vault-database-config.tf
resource "vault_database_secrets_mount" "db" {
  path = "database"
}

resource "vault_database_secret_backend_connection" "postgres" {
  backend = vault_database_secrets_mount.db.path
  name    = "postgres-prod"

  postgresql {
    connection_url = "postgresql://{{username}}:{{password}}@db.khanect.health:5432/khanect"
  }
}

resource "vault_database_secret_backend_role" "app" {
  backend = vault_database_secrets_mount.db.path
  name    = "app-role"
  db_name = vault_database_secret_backend_connection.postgres.name

  creation_statements = [
    "CREATE ROLE \"{{name}}\" WITH LOGIN PASSWORD '{{password}}' VALID UNTIL '{{expiration}}';",
    "GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO \"{{name}}\";",
  ]

  default_ttl = 3600  # 1 hour
  max_ttl     = 86400 # 24 hours
}
```

```yaml
# 2. ExternalSecret for dynamic database credentials
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: db-dynamic-creds
  namespace: default
spec:
  # Short refresh interval for dynamic secrets
  refreshInterval: "15m"
  secretStoreRef:
    kind: ClusterSecretStore
    name: vault-database
  target:
    name: db-credentials
    creationPolicy: Owner
    deletionPolicy: Delete  # Delete when ExternalSecret removed = revoke lease
    template:
      type: Opaque
      data:
        # Connection string with dynamic credentials
        DATABASE_URL: "postgres://{{ .username }}:{{ .password }}@db.khanect.health:5432/khanect?sslmode=require"
        DB_HOST: "db.khanect.health"
        DB_PORT: "5432"
        DB_NAME: "khanect"
        DB_USER: "{{ .username }}"
        DB_PASSWORD: "{{ .password }}"
  data:
    - secretKey: username
      remoteRef:
        key: database/creds/app-role
        property: username
    - secretKey: password
      remoteRef:
        key: database/creds/app-role
        property: password
```

```yaml
# 3. Pod with automatic credential refresh handling
apiVersion: apps/v1
kind: Deployment
metadata:
  name: khanect-web
spec:
  template:
    spec:
      containers:
        - name: app
          image: khanect/web:latest
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-credentials
                  key: DATABASE_URL
          # Application must handle connection re-establishment
          # when credentials are rotated
```

### Application-Level Handling
```typescript
// Example: Next.js with connection pooling and rotation handling
// lib/db.ts
import { Pool } from 'pg';

let pool: Pool | null = null;

export function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      // Handle connection errors (credential expiry)
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      max: 20,
    });
    
    // Log connection issues
    pool.on('error', (err) => {
      console.error('Unexpected database error', err);
      // Force reconnection on next query
      pool = null;
    });
  }
  return pool;
}

// Middleware to handle credential rotation
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (err: any) {
      // Check for authentication failure
      if (err.code === '28P01' && i < maxRetries - 1) {
        console.log('Database credentials may have rotated, retrying...');
        pool = null; // Force new connection
        await new Promise(r => setTimeout(r, 1000));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Max retries exceeded');
}
```

### Benefits
✅ **Short-lived credentials**: Minimize exposure window  
✅ **Automatic revocation**: Vault revokes DB users at TTL expiry  
✅ **Audit trail**: Every credential issuance is logged  
✅ **No static passwords**: No long-lived credentials to leak  

## Pattern 5: Vault Agent Sidecar Injection

### Overview
Vault Agent runs as a sidecar, authenticates to Vault, and manages secret fetching, caching, and templating. Most flexible but most complex pattern.

### Architecture
```
┌─────────────────────────────────────────────────────────┐
│                         Pod                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────┐  │
│  │     App      │◀───│ Shared Volume│◀───│  Vault   │  │
│  │  (consumer)  │    │ (secrets)    │    │  Agent   │  │
│  └──────────────┘    └──────────────┘    │ (sidecar)│  │
│                                          └────┬─────┘  │
│                                               │         │
└───────────────────────────────────────────────│─────────┘
                                                ▼
                                    ┌───────────────────┐
                                    │  HashiCorp Vault  │
                                    └───────────────────┘
```

### Implementation
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: khanect-web-with-agent
spec:
  template:
    metadata:
      annotations:
        # Enable Vault Agent injection
        vault.hashicorp.com/agent-inject: "true"
        vault.hashicorp.com/role: "khanect-web"
        vault.hashicorp.com/auth-path: "auth/kubernetes"
        
        # Agent configuration
        vault.hashicorp.com/agent-pre-populate: "true"
        vault.hashicorp.com/agent-pre-populate-only: "false"
        vault.hashicorp.com/agent-run-as-user: "1000"
        
        # Secret injections
        vault.hashicorp.com/agent-inject-secret-config.json: "secret/data/app/production"
        vault.hashicorp.com/agent-inject-template-config.json: |
          {{ with secret "secret/data/app/production" -}}
          {
            "database": {
              "host": "{{ .Data.data.db_host }}",
              "port": {{ .Data.data.db_port }},
              "user": "{{ .Data.data.db_user }}",
              "password": "{{ .Data.data.db_password }}"
            },
            "api": {
              "key": "{{ .Data.data.api_key }}"
            }
          }
          {{- end }}
        
        vault.hashicorp.com/agent-inject-secret-database-url: "database/creds/app-role"
        vault.hashicorp.com/agent-inject-template-database-url: |
          {{ with secret "database/creds/app-role" -}}
          postgres://{{ .Data.username }}:{{ .Data.password }}@db.khanect.health:5432/khanect?sslmode=require
          {{- end }}
        
        # TLS configuration
        vault.hashicorp.com/tls-secret: "vault-tls"
        vault.hashicorp.com/ca-cert: "/vault/tls/ca.crt"
        
        # Resource limits for agent
        vault.hashicorp.com/agent-requests-cpu: "50m"
        vault.hashicorp.com/agent-requests-mem: "64Mi"
        vault.hashicorp.com/agent-limits-cpu: "100m"
        vault.hashicorp.com/agent-limits-mem: "128Mi"
    spec:
      serviceAccountName: khanect-web
      containers:
        - name: app
          image: khanect/web:latest
          volumeMounts:
            - name: vault-secrets
              mountPath: /vault/secrets
              readOnly: true
          env:
            - name: CONFIG_PATH
              value: "/vault/secrets/config.json"
            - name: DATABASE_URL_FILE
              value: "/vault/secrets/database-url"
```

### Vault Agent Configuration (Manual)
```yaml
# ConfigMap for Vault Agent configuration
apiVersion: v1
kind: ConfigMap
metadata:
  name: vault-agent-config
data:
  config.hcl: |
    auto_auth {
      method "kubernetes" {
        mount_path = "auth/kubernetes"
        config = {
          role = "khanect-web"
        }
      }
      sink "file" {
        config = {
          path = "/vault/.vault-token"
        }
      }
    }
    
    template {
      destination = "/vault/secrets/config.json"
      contents = <<EOT
    {{ with secret "secret/data/app/production" }}
    {
      "database": {
        "url": "{{ .Data.data.database_url }}"
      }
    }
    {{ end }}
    EOT
      
      command = "sh -c 'kill -HUP 1'"  # Signal app to reload
    }
    
    # Cache configuration
    cache {
      use_auto_auth_token = true
    }
    
    listener "tcp" {
      address = "127.0.0.1:8100"
      tls_disable = true
    }
```

### Agent Features
| Feature | Description |
|---------|-------------|
| **Auto-auth** | Automatic Kubernetes authentication |
| **Templating** | Go-template for secret transformation |
| **Caching** | Local cache reduces Vault load |
| **Renewal** | Automatic lease renewal for dynamic secrets |
| **Signal handling** | Notify app of secret changes |
| **Retry logic** | Built-in exponential backoff |

## Pattern Comparison Matrix

| Criteria | Env Var | Volume | Init Container | Dynamic | Agent Sidecar |
|----------|---------|--------|----------------|---------|---------------|
| **Security** | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Complexity** | ⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Performance** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐ |
| **Flexibility** | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Rotation support** | ⭐⭐ | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Memory safety** | ⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

## Recommended Usage by Secret Type

| Secret Type | Recommended Pattern | Rationale |
|-------------|---------------------|-----------|
| Database credentials | Dynamic + Agent | Short TTL, automatic rotation |
| API keys | Volume Mount | File-based, easy rotation |
| TLS certificates | Volume Mount | Kubernetes-native, cert-manager |
| JWT signing keys | Volume Mount + Init | Complex transformation |
| Configuration | Env Var (non-sensitive) | Simplicity |
| Encryption keys | Agent Sidecar | Caching, renewal |

## Security Checklist

### For All Patterns
- [ ] Secrets never committed to Git
- [ ] Secrets never logged or printed
- [ ] Secrets mounted as read-only
- [ ] Memory-backed storage (tmpfs) used
- [ ] Minimal permissions (0400)
- [ ] Network policies restrict access
- [ ] Audit logging enabled

### Pattern-Specific
- [ ] **Env Var**: Clear after reading in application
- [ ] **Volume**: Unset after loading into memory
- [ ] **Init Container**: Secure temp file handling
- [ ] **Dynamic**: Application handles reconnection
- [ ] **Agent**: Proper token lifecycle management

## Migration Path

### From Hardcoded Secrets
```bash
# 1. Identify hardcoded secrets
grep -r "password\|secret\|key" --include="*.yaml" --include="*.json" .

# 2. Store in Vault
vault kv put secret/app/production/db \
  password="<extracted-secret>"

# 3. Create ExternalSecret
cat > externalsecret.yaml <<EOF
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: db-credentials
spec:
  secretStoreRef:
    kind: ClusterSecretStore
    name: vault-backend
  target:
    name: db-credentials
  data:
    - secretKey: password
      remoteRef:
        key: secret/data/app/production/db
        property: password
EOF
kubectl apply -f externalsecret.yaml

# 4. Update deployment to use secret reference
# Replace hardcoded value with secretKeyRef

# 5. Verify and redeploy
kubectl rollout restart deployment/khanect-web
kubectl rollout status deployment/khanect-web
```

## Troubleshooting

### Common Issues
```bash
# ExternalSecret not syncing
kubectl describe externalsecret <name>
kubectl logs -n external-secrets deployment/external-secrets

# Vault authentication failures
kubectl logs -n vault deployment/vault
vault read auth/kubernetes/config

# Secret not found in pod
kubectl exec <pod> -- ls -la /etc/secrets/
kubectl exec <pod> -- cat /etc/secrets/<file>

# Permission denied
kubectl exec <pod> -- id
kubectl get pod <pod> -o yaml | grep securityContext
```

---

**Document Owner**: Security Engineering Team  
**Review Cycle**: Quarterly  
**Next Review**: 2026-05-27
