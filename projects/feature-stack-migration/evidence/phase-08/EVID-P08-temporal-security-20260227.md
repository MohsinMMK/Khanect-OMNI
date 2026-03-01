# Temporal Security Configuration

> **Phase 08: Redis And Temporal Workflow Platform**  
> **Date:** 2026-02-27  
> **Version:** Temporal 1.22+  
> **Target:** BLR1 DOKS Cluster  
> **Compliance:** HIPAA, SOC2, DPDP (India)

---

## Table of Contents

1. [Security Overview](#security-overview)
2. [mTLS Configuration](#mtls-configuration)
3. [Authentication](#authentication)
4. [Authorization](#authorization)
5. [Network Policies](#network-policies)
6. [Audit Logging](#audit-logging)
7. [Secret Management](#secret-management)
8. [Web UI Access Control](#web-ui-access-control)
9. [Encryption at Rest](#encryption-at-rest)
10. [Security Best Practices](#security-best-practices)

---

## Security Overview

### Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         SECURITY LAYERS                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Layer 1: Network Security                                               │
│  ├── Network Policies (Kubernetes)                                      │
│  ├── Ingress TLS termination                                            │
│  └── VPC isolation                                                      │
│                                                                         │
│  Layer 2: Transport Security                                             │
│  ├── mTLS between Temporal services                                     │
│  └── TLS for client connections                                         │
│                                                                         │
│  Layer 3: Authentication                                                 │
│  ├── OIDC for Web UI                                                    │
│  └── API keys for service accounts                                      │
│                                                                         │
│  Layer 4: Authorization                                                  │
│  ├── Namespace-level permissions                                        │
│  └── Role-based access control                                          │
│                                                                         │
│  Layer 5: Data Protection                                                │
│  ├── Encryption at rest (Postgres)                                      │
│  ├── Payload encryption in workflows                                    │
│  └── Audit logging                                                      │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Security Requirements Matrix

| Requirement | Implementation | Compliance |
|-------------|----------------|------------|
| Data Encryption in Transit | mTLS + TLS 1.3 | HIPAA, SOC2 |
| Data Encryption at Rest | Postgres encryption + Application-level | HIPAA, SOC2 |
| Authentication | OIDC + API Keys | SOC2 |
| Authorization | Namespace RBAC | HIPAA, SOC2 |
| Audit Logging | Structured logs to SIEM | HIPAA, SOC2, DPDP |
| Network Segmentation | Kubernetes NetworkPolicies | SOC2 |
| Secret Management | Kubernetes Secrets + External Secrets Operator | SOC2 |

---

## mTLS Configuration

### Overview

Mutual TLS (mTLS) provides authenticated, encrypted communication between all Temporal services and clients.

### Certificate Structure

```
┌─────────────────────────────────────────────────────────────────┐
│                     PKI HIERARCHY                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              Khanect Root CA                             │   │
│  │    (Managed by cert-manager or external PKI)            │   │
│  └────────────────────┬────────────────────────────────────┘   │
│                       │                                         │
│         ┌─────────────┼─────────────┐                          │
│         │             │             │                          │
│  ┌──────▼──────┐ ┌────▼────┐ ┌──────▼──────┐                  │
│  │ Temporal    │ │ Client  │ │ Worker      │                  │
│  │ Server CA   │ │ CA      │ │ Process CA  │                  │
│  └──────┬──────┘ └────┬────┘ └──────┬──────┘                  │
│         │             │             │                          │
│         │    ┌────────▼────────┐    │                          │
│         │    │                 │    │                          │
│  ┌──────▼────▼────┐    ┌──────▼────▼────┐                     │
│  │ Temporal       │    │ Application    │                     │
│  │ Server Certs   │    │ Worker Certs   │                     │
│  │ (frontend,     │    │                │                     │
│  │ history, etc.) │    │                │                     │
│  └────────────────┘    └────────────────┘                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Certificate Generation

```bash
#!/bin/bash
# generate-temporal-certs.sh
# Generate certificates for Temporal mTLS

TEMPORAL_DIR="temporal-certs"
mkdir -p $TEMPORAL_DIR

# Generate CA key and certificate
openssl genrsa -out $TEMPORAL_DIR/ca.key 4096
openssl req -new -x509 -days 3650 \
  -key $TEMPORAL_DIR/ca.key \
  -out $TEMPORAL_DIR/ca.crt \
  -subj "/CN=Khanect-Temporal-CA/O=Khanect/C=IN"

# Generate server certificate (for Temporal services)
openssl genrsa -out $TEMPORAL_DIR/server.key 2048
openssl req -new \
  -key $TEMPORAL_DIR/server.key \
  -out $TEMPORAL_DIR/server.csr \
  -subj "/CN=temporal-server/O=Khanect/C=IN" \
  -addext "subjectAltName=DNS:temporal-frontend,DNS:temporal-frontend.temporal,DNS:temporal-frontend.temporal.svc.cluster.local,DNS:temporal-history,DNS:temporal-matching,DNS:temporal-worker"

openssl x509 -req -days 365 \
  -in $TEMPORAL_DIR/server.csr \
  -CA $TEMPORAL_DIR/ca.crt \
  -CAkey $TEMPORAL_DIR/ca.key \
  -CAcreateserial \
  -out $TEMPORAL_DIR/server.crt \
  -extfile <(printf "subjectAltName=DNS:temporal-frontend,DNS:temporal-frontend.temporal,DNS:temporal-frontend.temporal.svc.cluster.local,DNS:temporal-history,DNS:temporal-matching,DNS:temporal-worker")

# Generate client certificate (for workers)
openssl genrsa -out $TEMPORAL_DIR/client.key 2048
openssl req -new \
  -key $TEMPORAL_DIR/client.key \
  -out $TEMPORAL_DIR/client.csr \
  -subj "/CN=temporal-client/O=Khanect/C=IN"

openssl x509 -req -days 365 \
  -in $TEMPORAL_DIR/client.csr \
  -CA $TEMPORAL_DIR/ca.crt \
  -CAkey $TEMPORAL_DIR/ca.key \
  -CAcreateserial \
  -out $TEMPORAL_DIR/client.crt

echo "Certificates generated in $TEMPORAL_DIR/"
```

### Kubernetes Secret Creation

```bash
# Create Kubernetes secret with TLS certificates
kubectl create secret generic temporal-tls-certs \
  --namespace=temporal \
  --from-file=ca.crt=temporal-certs/ca.crt \
  --from-file=server.crt=temporal-certs/server.crt \
  --from-file=server.key=temporal-certs/server.key \
  --from-file=client.crt=temporal-certs/client.crt \
  --from-file=client.key=temporal-certs/client.key
```

### Temporal Server mTLS Configuration

```yaml
# temporal-server-config ConfigMap - TLS section
global:
  tls:
    # Internode communication (frontend, history, matching, worker)
    internode:
      server:
        certFile: "/etc/temporal/certs/server.crt"
        keyFile: "/etc/temporal/certs/server.key"
        requireClientAuth: true
        clientCaFiles:
          - "/etc/temporal/certs/ca.crt"
      client:
        certFile: "/etc/temporal/certs/client.crt"
        keyFile: "/etc/temporal/certs/client.key"
        serverCaFiles:
          - "/etc/temporal/certs/ca.crt"
    
    # Frontend client connections
    frontend:
      server:
        certFile: "/etc/temporal/certs/server.crt"
        keyFile: "/etc/temporal/certs/server.key"
        requireClientAuth: true
        clientCaFiles:
          - "/etc/temporal/certs/ca.crt"
      client:
        certFile: "/etc/temporal/certs/client.crt"
        keyFile: "/etc/temporal/certs/client.key"
        serverCaFiles:
          - "/etc/temporal/certs/ca.crt"
```

### Client SDK mTLS Configuration

```typescript
// TypeScript SDK - mTLS client
import { Connection, Client } from '@temporalio/client';
import * as fs from 'fs';

const connection = await Connection.connect({
  address: 'temporal-grpc.khanect.io:443',
  tls: {
    // Client certificate for mTLS
    clientCertPair: {
      crt: fs.readFileSync('/certs/client.crt'),
      key: fs.readFileSync('/certs/client.key'),
    },
    // CA certificate to verify server
    serverRootCACertificate: fs.readFileSync('/certs/ca.crt'),
    serverName: 'temporal-frontend',
  },
});

const client = new Client({ connection, namespace: 'production' });
```

```go
// Go SDK - mTLS client
package main

import (
    "crypto/tls"
    "crypto/x509"
    "os"
    
    "go.temporal.io/sdk/client"
)

func main() {
    // Load certificates
    cert, err := tls.LoadX509KeyPair("/certs/client.crt", "/certs/client.key")
    if err != nil {
        panic(err)
    }
    
    caCert, err := os.ReadFile("/certs/ca.crt")
    if err != nil {
        panic(err)
    }
    
    caCertPool := x509.NewCertPool()
    caCertPool.AppendCertsFromPEM(caCert)
    
    // Configure TLS
    tlsConfig := &tls.Config{
        Certificates: []tls.Certificate{cert},
        RootCAs:      caCertPool,
        ServerName:   "temporal-frontend",
    }
    
    c, err := client.Dial(client.Options{
        HostPort:  "temporal-grpc.khanect.io:443",
        Namespace: "production",
        ConnectionOptions: client.ConnectionOptions{
            TLS: tlsConfig,
        },
    })
    if err != nil {
        panic(err)
    }
    defer c.Close()
}
```

### cert-manager Integration (Recommended)

```yaml
# cert-manager Certificate resource
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: temporal-server-tls
  namespace: temporal
spec:
  secretName: temporal-tls-certs
  issuerRef:
    name: khanect-internal-ca
    kind: ClusterIssuer
  dnsNames:
    - temporal-frontend
    - temporal-frontend.temporal
    - temporal-frontend.temporal.svc.cluster.local
    - temporal-history
    - temporal-history.temporal
    - temporal-history.temporal.svc.cluster.local
    - temporal-matching
    - temporal-matching.temporal
    - temporal-matching.temporal.svc.cluster.local
    - temporal-worker
    - temporal-worker.temporal
    - temporal-worker.temporal.svc.cluster.local
  usages:
    - server auth
    - client auth
  duration: 2160h  # 90 days
  renewBefore: 360h  # 15 days
```

---

## Authentication

### Authentication Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │   Web UI     │     │   OIDC       │     │  Temporal    │    │
│  │   User       │────▶│   Provider   │────▶│  Server      │    │
│  │              │     │  (Keycloak,  │     │              │    │
│  │              │     │   Auth0)     │     │              │    │
│  └──────────────┘     └──────────────┘     └──────────────┘    │
│                                                                 │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │  Application │     │   API Key    │     │  Temporal    │    │
│  │  Worker      │────▶│   Auth       │────▶│  Server      │    │
│  │              │     │  (mTLS +     │     │              │    │
│  │              │     │   Service    │     │              │    │
│  │              │     │   Account)   │     │              │    │
│  └──────────────┘     └──────────────┘     └──────────────┘    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Web UI OIDC Configuration

```yaml
# Temporal Web UI environment variables
env:
  - name: TEMPORAL_AUTH_ENABLED
    value: "true"
  - name: TEMPORAL_AUTH_PROVIDER_URL
    value: "https://auth.khanect.io/realms/khanect"
  - name: TEMPORAL_AUTH_CLIENT_ID
    value: "temporal-web"
  - name: TEMPORAL_AUTH_CLIENT_SECRET
    valueFrom:
      secretKeyRef:
        name: temporal-oidc-credentials
        key: OIDC_CLIENT_SECRET
  - name: TEMPORAL_AUTH_CALLBACK_URL
    value: "https://temporal.khanect.io/auth/callback"
  - name: TEMPORAL_AUTH_SCOPES
    value: "openid profile email groups"
```

### OIDC Provider Configuration (Keycloak)

```json
{
  "clientId": "temporal-web",
  "name": "Temporal Web UI",
  "description": "Temporal Workflow Platform Web Interface",
  "rootUrl": "https://temporal.khanect.io",
  "redirectUris": [
    "https://temporal.khanect.io/*"
  ],
  "webOrigins": [
    "https://temporal.khanect.io"
  ],
  "protocol": "openid-connect",
  "publicClient": false,
  "clientAuthenticatorType": "client-secret",
  "secret": "${TEMPORAL_OIDC_SECRET}",
  "attributes": {
    "pkce.code.challenge.method": "S256",
    "access.token.lifespan": "300",
    "session.max.lifespan": "36000"
  },
  "protocolMappers": [
    {
      "name": "groups",
      "protocol": "openid-connect",
      "protocolMapper": "oidc-group-membership-mapper",
      "config": {
        "claim.name": "groups",
        "full.path": "true",
        "id.token.claim": "true",
        "access.token.claim": "true"
      }
    }
  ]
}
```

### API Key Authentication for Services

```yaml
# API Key configuration for programmatic access
# Stored in Kubernetes secret
apiVersion: v1
kind: Secret
metadata:
  name: temporal-api-keys
  namespace: temporal
type: Opaque
stringData:
  # Format: namespace:api-key-hash
  billing-service: "${BILLING_API_KEY_HASH}"
  clinical-service: "${CLINICAL_API_KEY_HASH}"
  patient-service: "${PATIENT_API_KEY_HASH}"
  admin-service: "${ADMIN_API_KEY_HASH}"
```

### Authentication Headers

```typescript
// Service-to-service authentication
import { Connection, Client } from '@temporalio/client';

const connection = await Connection.connect({
  address: 'temporal-grpc.khanect.io:443',
  tls: { /* mTLS config */ },
  metadata: {
    'x-api-key': process.env.TEMPORAL_API_KEY,
    'x-service-name': 'billing-service',
  },
});
```

---

## Authorization

### Namespace-Level Authorization

Temporal supports namespace-level access control. Each namespace can have different permissions for different users/groups.

### RBAC Configuration

```yaml
# Temporal authorization configuration
# Maps OIDC groups to namespace permissions

authorization:
  # Default deny-all policy
  defaultDecision: deny
  
  # Group to permission mappings
  policies:
    # Super admins - all namespaces, all operations
    - groups: ["temporal-admins"]
      namespaces: ["*"]
      permissions: ["read", "write", "admin"]
    
    # Billing team - billing namespace only
    - groups: ["billing-admins"]
      namespaces: ["production-billing", "staging"]
      permissions: ["read", "write"]
    
    - groups: ["billing-viewers"]
      namespaces: ["production-billing"]
      permissions: ["read"]
    
    # Clinical team - clinical workflows
    - groups: ["clinical-admins"]
      namespaces: ["production-hipaa", "staging"]
      permissions: ["read", "write"]
    
    - groups: ["clinical-users"]
      namespaces: ["production-hipaa"]
      permissions: ["read"]
    
    # Dev team - non-production only
    - groups: ["developers"]
      namespaces: ["default", "staging"]
      permissions: ["read", "write"]
    
    # QA team - staging only
    - groups: ["qa-team"]
      namespaces: ["staging"]
      permissions: ["read", "write"]
    
    # Support team - read-only production
    - groups: ["support-team"]
      namespaces: ["production", "production-billing", "production-hipaa"]
      permissions: ["read"]

  # Permission definitions
  permissions:
    read:
      - ListWorkflowExecutions
      - DescribeWorkflowExecution
      - GetWorkflowExecutionHistory
      - QueryWorkflow
    write:
      - StartWorkflowExecution
      - SignalWorkflowExecution
      - SignalWithStartWorkflowExecution
      - RequestCancelWorkflowExecution
      - TerminateWorkflowExecution
      - ResetWorkflowExecution
    admin:
      - RegisterNamespace
      - UpdateNamespace
      - DeleteNamespace
      - AddSearchAttributes
      - RespondQueryTaskCompleted
```

### Authorization via tctl

```bash
# Note: Temporal Server 1.22+ requires custom authorization plugin
# This section shows recommended RBAC design

# Namespace access can be controlled via:
# 1. Network policies (network level)
# 2. mTLS client certificates (certificate level)
# 3. Application-level authorization (custom interceptor)
```

### Application-Level Authorization

```typescript
// Custom authorization interceptor (TypeScript SDK)
import { WorkflowClientInterceptor } from '@temporalio/client';
import { Context } from '@temporalio/common';

class AuthorizationInterceptor implements WorkflowClientInterceptor {
  constructor(private readonly userGroups: string[]) {}

  async start(
    input: WorkflowStartInput,
    next: Next<WorkflowClientCalls, 'start'>
  ): Promise<WorkflowStartOutput> {
    // Check if user has permission to start workflows in this namespace
    const requiredGroup = this.getRequiredGroup(input.workflowType);
    if (!this.userGroups.includes(requiredGroup)) {
      throw new Error(`Access denied: requires ${requiredGroup}`);
    }
    return next(input);
  }

  private getRequiredGroup(workflowType: string): string {
    if (workflowType.startsWith('Billing')) return 'billing-admins';
    if (workflowType.startsWith('Clinical')) return 'clinical-admins';
    if (workflowType.startsWith('Patient')) return 'clinical-users';
    return 'temporal-admins';
  }
}
```

---

## Network Policies

### Kubernetes Network Policies

Restrict network traffic to/from Temporal pods:

```yaml
# Deny all ingress/egress by default
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: temporal-deny-all
  namespace: temporal
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress

---
# Allow ingress from ingress controller
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: temporal-allow-ingress
  namespace: temporal
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/name: temporal
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: ingress-nginx
      ports:
        - protocol: TCP
          port: 7233   # gRPC
        - protocol: TCP
          port: 7243   # HTTP
        - protocol: TCP
          port: 8080   # Web UI

---
# Allow inter-service communication
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: temporal-allow-interservice
  namespace: temporal
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/name: temporal
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app.kubernetes.io/name: temporal
  egress:
    - to:
        - podSelector:
            matchLabels:
              app.kubernetes.io/name: temporal

---
# Allow egress to Postgres (Supabase)
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: temporal-allow-postgres
  namespace: temporal
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/name: temporal
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: ${SUPABASE_DB_CIDR}
      ports:
        - protocol: TCP
          port: 5432

---
# Allow egress to OIDC provider
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: temporal-allow-oidc
  namespace: temporal
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/component: web
  policyTypes:
    - Egress
  egress:
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
      ports:
        - protocol: TCP
          port: 443

---
# Allow from application namespaces
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: temporal-allow-applications
  namespace: temporal
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/component: frontend
  policyTypes:
    - Ingress
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: data
        - namespaceSelector:
            matchLabels:
              name: web
        - namespaceSelector:
            matchLabels:
              name: api
        - namespaceSelector:
            matchLabels:
              name: workers
      ports:
        - protocol: TCP
          port: 7233
```

---

## Audit Logging

### Audit Log Configuration

```yaml
# Temporal server logging configuration
global:
  logging:
    stdout: true
    level: info
    format: json
    outputFile: ""  # Use stdout for containerized logging
    
  # Enable RPC audit logging
  rpcAuditLog:
    enabled: true
    mode: "headers"  # Log request headers (sanitized)

# Service-specific audit settings
services:
  frontend:
    rpc:
      auditLogEnabled: true
```

### Audit Log Format

```json
{
  "timestamp": "2026-02-27T10:15:30Z",
  "level": "info",
  "service": "frontend",
  "method": "StartWorkflowExecution",
  "namespace": "production",
  "workflowType": "BillingInvoiceWorkflow",
  "workflowId": "invoice-INV-001",
  "runId": "3c7c5e9e-...",
  "identity": "billing-service@khanect.io",
  "clientVersion": "1.22.0",
  "requestId": "req-uuid",
  "responseTime": "45ms",
  "status": "success"
}
```

### Audit Log Shipping

```yaml
# Vector configuration for audit log shipping
sources:
  temporal_audit:
    type: kubernetes_logs
    pod_selector:
      matchLabels:
        app.kubernetes.io/name: temporal
    include_containers:
      - temporal-frontend
      - temporal-history
      - temporal-matching
      - temporal-worker

transforms:
  temporal_audit_filter:
    type: filter
    inputs:
      - temporal_audit
    condition: |
      .level == "info" && .message.service != null

sinks:
  audit_to_siem:
    type: elasticsearch
    inputs:
      - temporal_audit_filter
    endpoint: "https://siem.khanect.io:9200"
    index: "temporal-audit-%Y.%m.%d"
    auth:
      strategy: basic
      user: "${SIEM_USER}"
      password: "${SIEM_PASSWORD}"
    tls:
      ca_file: "/etc/ssl/certs/ca.crt"
```

### HIPAA Audit Requirements

| Requirement | Implementation |
|-------------|----------------|
| User identification | OIDC subject in audit logs |
| Timestamp | ISO 8601 with millisecond precision |
| Action | API method name |
| Resource | Workflow ID, namespace |
| Outcome | Success/failure status |
| Retention | 7 years in SIEM |
| Tamper-proof | Write-once storage |

---

## Secret Management

### Kubernetes Secrets

```yaml
# Database credentials
apiVersion: v1
kind: Secret
metadata:
  name: temporal-postgres-credentials
  namespace: temporal
  annotations:
    # External Secrets Operator annotation
    externalsecrets.kubernetes.io/provider: aws-secrets-manager
type: Opaque
stringData:
  SQL_USER: temporal
  SQL_PASSWORD: "${TEMPORAL_SQL_PASSWORD}"
  SQL_HOST: "${SUPABASE_DB_HOST}"
  SQL_PORT: "5432"
  SQL_DATABASE: temporal_persistence

---
# Encryption key for payload encryption
apiVersion: v1
kind: Secret
metadata:
  name: temporal-encryption-key
  namespace: temporal
type: Opaque
stringData:
  # AES-256-GCM key (32 bytes, base64)
  ENCRYPTION_KEY: "${TEMPORAL_ENCRYPTION_KEY_BASE64}"

---
# OIDC credentials
apiVersion: v1
kind: Secret
metadata:
  name: temporal-oidc-credentials
  namespace: temporal
type: Opaque
stringData:
  OIDC_ISSUER_URL: "${OIDC_ISSUER_URL}"
  OIDC_CLIENT_ID: "${OIDC_CLIENT_ID}"
  OIDC_CLIENT_SECRET: "${OIDC_CLIENT_SECRET}"

---
# TLS certificates (managed by cert-manager)
apiVersion: v1
kind: Secret
metadata:
  name: temporal-tls-certs
  namespace: temporal
  annotations:
    cert-manager.io/certificate-name: temporal-server-tls
type: kubernetes.io/tls
data:
  tls.crt: "${SERVER_CERT}"
  tls.key: "${SERVER_KEY}"
  ca.crt: "${CA_CERT}"
```

### External Secrets Operator

```yaml
# External Secret for database password
apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: temporal-postgres-credentials
  namespace: temporal
spec:
  refreshInterval: 1h
  secretStoreRef:
    kind: ClusterSecretStore
    name: aws-secrets-manager
  target:
    name: temporal-postgres-credentials
    creationPolicy: Owner
  data:
    - secretKey: SQL_PASSWORD
      remoteRef:
        key: khanect/temporal/postgres
        property: password
    - secretKey: ENCRYPTION_KEY
      remoteRef:
        key: khanect/temporal/encryption
        property: key
```

### Secret Rotation

```bash
#!/bin/bash
# rotate-temporal-secrets.sh

# Database password rotation
echo "Rotating database password..."
NEW_PASSWORD=$(openssl rand -base64 32)

# Update in secrets manager
aws secretsmanager put-secret-value \
  --secret-id khanect/temporal/postgres \
  --secret-string "{\"password\":\"$NEW_PASSWORD\"}"

# Trigger rolling restart
kubectl rollout restart deployment/temporal-frontend -n temporal
kubectl rollout restart deployment/temporal-history -n temporal
kubectl rollout restart deployment/temporal-matching -n temporal
kubectl rollout restart deployment/temporal-worker -n temporal

echo "Password rotated. Deployments restarting..."
```

---

## Web UI Access Control

### Ingress Configuration

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: temporal-ingress
  namespace: temporal
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
    nginx.ingress.kubernetes.io/proxy-body-size: "100m"
    # Rate limiting
    nginx.ingress.kubernetes.io/limit-rps: "10"
    nginx.ingress.kubernetes.io/limit-connections: "5"
    # CORS
    nginx.ingress.kubernetes.io/enable-cors: "true"
    nginx.ingress.kubernetes.io/cors-allow-origin: "https://khanect.io"
    # WAF
    nginx.ingress.kubernetes.io/enable-modsecurity: "true"
    nginx.ingress.kubernetes.io/enable-owasp-core-rules: "true"
    # Cert manager
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
spec:
  ingressClassName: nginx
  tls:
    - hosts:
        - temporal.khanect.io
      secretName: temporal-tls-public
  rules:
    - host: temporal.khanect.io
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: temporal-web
                port:
                  number: 8080
```

### IP Allowlisting

```yaml
# Restrict Web UI to office IPs
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: temporal-web-ingress
  namespace: temporal
  annotations:
    nginx.ingress.kubernetes.io/whitelist-source-range: |
      203.0.113.0/24,
      198.51.100.0/24,
      10.0.0.0/8
```

### Session Management

```yaml
# Temporal Web UI session settings
env:
  - name: TEMPORAL_SESSION_SECRET
    valueFrom:
      secretKeyRef:
        name: temporal-session-secret
        key: secret
  - name: TEMPORAL_SESSION_MAX_AGE
    value: "3600"  # 1 hour
  - name: TEMPORAL_SESSION_SECURE
    value: "true"  # HTTPS only
  - name: TEMPORAL_SESSION_HTTP_ONLY
    value: "true"
  - name: TEMPORAL_SESSION_SAME_SITE
    value: "strict"
```

---

## Encryption at Rest

### Postgres Encryption

```yaml
# Supabase provides encryption at rest by default
# Additional application-level encryption for PHI

# Connection encryption
datastores:
  default:
    sql:
      tls:
        enabled: true
        enableHostVerification: true
```

### Workflow Payload Encryption

```typescript
// TypeScript SDK - Payload encryption for PHI
import { DataConverter } from '@temporalio/common';
import { EncryptionCodec } from './encryption-codec';

const encryptionCodec = new EncryptionCodec({
  key: Buffer.from(process.env.TEMPORAL_ENCRYPTION_KEY, 'base64'),
});

export const dataConverter: DataConverter = {
  payloadCodecs: [encryptionCodec],
};

// Usage
const client = new Client({
  connection,
  namespace: 'production-hipaa',
  dataConverter,
});
```

```typescript
// encryption-codec.ts
import { PayloadCodec, Payload } from '@temporalio/common';
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

export class EncryptionCodec implements PayloadCodec {
  constructor(private readonly options: { key: Buffer }) {}

  async encode(payloads: Payload[]): Promise<Payload[]> {
    return Promise.all(payloads.map(p => this.encodePayload(p)));
  }

  async decode(payloads: Payload[]): Promise<Payload[]> {
    return Promise.all(payloads.map(p => this.decodePayload(p)));
  }

  private async encodePayload(payload: Payload): Promise<Payload> {
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, this.options.key, iv);
    
    const encrypted = Buffer.concat([
      cipher.update(payload.data),
      cipher.final(),
    ]);
    const authTag = cipher.getAuthTag();
    
    return {
      metadata: {
        ...payload.metadata,
        encoding: Buffer.from('encrypted'),
        'encryption-algorithm': Buffer.from(ALGORITHM),
      },
      data: Buffer.concat([iv, authTag, encrypted]),
    };
  }

  private async decodePayload(payload: Payload): Promise<Payload> {
    if (payload.metadata?.encoding?.toString() !== 'encrypted') {
      return payload;
    }

    const iv = payload.data.slice(0, IV_LENGTH);
    const authTag = payload.data.slice(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const encrypted = payload.data.slice(IV_LENGTH + AUTH_TAG_LENGTH);

    const decipher = createDecipheriv(ALGORITHM, this.options.key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    return {
      metadata: {
        encoding: Buffer.from('json/plain'),  // Assuming JSON
      },
      data: decrypted,
    };
  }
}
```

---

## Security Best Practices

### Checklist

#### Deployment Security
- [ ] mTLS enabled between all services
- [ ] TLS 1.3 for client connections
- [ ] Network policies restricting traffic
- [ ] Secrets managed by External Secrets Operator
- [ ] Certificate rotation automated
- [ ] Resource limits and quotas enforced

#### Access Control
- [ ] OIDC authentication for Web UI
- [ ] API keys for service accounts
- [ ] Namespace-level RBAC configured
- [ ] IP allowlisting for Web UI (if required)
- [ ] Session timeout configured
- [ ] MFA enforced for admin access

#### Data Protection
- [ ] Encryption at rest (Postgres TDE)
- [ ] Encryption in transit (mTLS)
- [ ] Workflow payload encryption for PHI
- [ ] Archival encryption
- [ ] Key rotation policy defined

#### Audit and Compliance
- [ ] Audit logging enabled
- [ ] Logs shipped to SIEM
- [ ] Log retention: 7 years for HIPAA
- [ ] Tamper-proof log storage
- [ ] Regular compliance audits scheduled

#### Monitoring and Alerting
- [ ] Failed authentication alerts
- [ ] Unusual access pattern detection
- [ ] Certificate expiration alerts
- [ ] Secret rotation reminders
- [ ] Security scanning in CI/CD

### Security Incident Response

```yaml
# Alert configuration for security events
alerting:
  rules:
    - name: temporal-auth-failures
      condition: rate(temporal_auth_failures[5m]) > 5
      severity: warning
      action: notify-security-team
      
    - name: temporal-privilege-escalation
      condition: temporal_admin_action{user!~"admin.*"} > 0
      severity: critical
      action: page-oncall
      
    - name: temporal-unusual-access
      condition: temporal_access{source_ip!~"10\\..*|203\\.0\\.113\\..*"} > 0
      severity: warning
      action: notify-security-team
```

### Regular Security Tasks

| Frequency | Task | Owner |
|-----------|------|-------|
| Daily | Review audit logs | Security Team |
| Weekly | Check certificate expiration | Platform Team |
| Weekly | Review access logs | Security Team |
| Monthly | Rotate API keys | Platform Team |
| Monthly | Security scan dependencies | DevSecOps |
| Quarterly | Penetration testing | External |
| Quarterly | Access review | Security Team |
| Annually | Full security audit | External |

---

## References

- [Temporal Security Documentation](https://docs.temporal.io/security)
- [Temporal mTLS Setup](https://docs.temporal.io/security/tls)
- [Temporal Authentication](https://docs.temporal.io/security/authentication)
- [HIPAA Compliance Guide](https://www.hhs.gov/hipaa/for-professionals/index.html)
- [OWASP Kubernetes Security](https://cheatsheetseries.owasp.org/cheatsheets/Kubernetes_Security_Cheat_Sheet.html)
