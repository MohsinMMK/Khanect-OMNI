# Redis Security Configuration Guide
## Khanect Omni Health - Phase 08: Redis And Temporal Workflow Platform

**Document ID:** EVID-P08-redis-security-20260227  
**Version:** 1.0  
**Date:** 2026-02-27  
**Classification:** INTERNAL USE - Healthcare Data Security  
**Target:** BLR1 DOKS cluster, namespace: data  

---

## Table of Contents

1. [Security Overview](#security-overview)
2. [Authentication Configuration](#authentication-configuration)
3. [Authorization & ACLs](#authorization--acls)
4. [Network Security](#network-security)
5. [TLS/SSL Configuration](#tlsssl-configuration)
6. [Data Protection](#data-protection)
7. [Security Monitoring](#security-monitoring)
8. [Compliance Considerations](#compliance-considerations)
9. [Security Scanning Recommendations](#security-scanning-recommendations)

---

## Security Overview

Redis security is implemented in multiple layers following defense-in-depth principles:

```
┌─────────────────────────────────────────────────────────────┐
│                    Network Security Layer                   │
│         (NetworkPolicy, Namespace Isolation, VPC)           │
├─────────────────────────────────────────────────────────────┤
│                    Authentication Layer                     │
│            (requirepass, ACLs, TLS Client Certs)            │
├─────────────────────────────────────────────────────────────┤
│                    Authorization Layer                      │
│                (ACL Users, Command Restrictions)            │
├─────────────────────────────────────────────────────────────┤
│                    Data Protection Layer                    │
│              (TLS Encryption, No Persistent Logs)           │
├─────────────────────────────────────────────────────────────┤
│                    Application Layer                        │
│          (Key Naming Conventions, TTL, Sanitization)        │
└─────────────────────────────────────────────────────────────┘
```

---

## Authentication Configuration

### Password Authentication (requirepass)

Redis uses password authentication via the `requirepass` configuration:

```conf
# redis.conf
protected-mode yes
requirepass <strong-password>
```

**Implementation in Kubernetes:**

```yaml
# Password stored in Kubernetes Secret
apiVersion: v1
kind: Secret
metadata:
  name: redis-auth
  namespace: data
type: Opaque
data:
  password: <base64-encoded-password>
```

```yaml
# Referenced in StatefulSet
env:
  - name: REDIS_PASSWORD
    valueFrom:
      secretKeyRef:
        name: redis-auth
        key: password
```

**Password Requirements:**

| Requirement | Specification |
|-------------|---------------|
| Minimum Length | 32 characters |
| Character Set | Uppercase, lowercase, numbers, special characters |
| Rotation | Every 90 days |
| Storage | Kubernetes Secret + External Vault (recommended) |

**Password Generation:**

```bash
# Generate a secure password
openssl rand -base64 48 | tr -d "=+/" | cut -c1-32

# Create Kubernetes Secret
kubectl create secret generic redis-auth \
  --from-literal=password=$(openssl rand -base64 48 | tr -d "=+/" | cut -c1-32) \
  -n data
```

### Client Authentication

```bash
# Connect with authentication
redis-cli -h redis.data.svc.cluster.local -a <password> PING

# Or authenticate after connection
redis-cli -h redis.data.svc.cluster.local
AUTH <password>
PING
```

---

## Authorization & ACLs

### Redis 6+ ACL (Access Control Lists)

Redis 6.0+ supports fine-grained access control:

```conf
# redis.conf ACL configuration

# Default user - disabled (no password)
user default off

# Application user - full access for web applications
user appuser on >apppassword ~* &* +@all

# Cache-only user - limited to caching operations
user cacheuser on >cachepassword ~cache:* &* +get +set +del +expire +ttl +mget +mset

# Session user - session management only
user sessionuser on >sessionpassword ~session:* &* +get +set +del +expire +ttl

# Rate limiter user - rate limiting operations
user ratelimituser on >ratelimitpassword ~ratelimit:* &* +incr +expire +ttl +get +del

# Pub/Sub user - messaging only
user pubsubuser on >pubsubpassword ~* &* +subscribe +unsubscribe +publish +pubsub

# Read-only user - monitoring and read operations
user readonlyuser on >readonlypassword ~* &* +@read +info +ping
```

### ACL Implementation

**Method 1: ConfigMap (Static)**

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: redis-acl
  namespace: data
data:
  users.acl: |
    user default on >changeme ~* &* +@all
    user cache on >cachepass ~cache:* &* +get +set +del +expire +ttl
    user sessions on >sessionpass ~sessions:* &* +get +set +del +expire
```

**Method 2: Runtime ACL Management**

```bash
# Add ACL user dynamically
redis-cli ACL SETUSER cache on >cachepass ~cache:* &* +get +set +del +expire +ttl

# List all users
redis-cli ACL LIST

# Get user details
redis-cli ACL GETUSER cache

# Save ACLs to disk
redis-cli ACL SAVE
```

### Recommended ACL Users for Khanect

| User | Purpose | Key Pattern | Commands |
|------|---------|-------------|----------|
| `app` | General application use | `~*` | `+@all` |
| `cache` | Data caching | `~cache:*` | `+get +set +del +expire +ttl +mget +mset` |
| `sessions` | User sessions | `~session:*` | `+get +set +del +expire +ttl` |
| `ratelimit` | Rate limiting | `~ratelimit:*` | `+incr +incrby +expire +ttl +get +del` |
| `locks` | Distributed locks | `~lock:*` | `+set +get +del +expire` |
| `pubsub` | Notifications | `~*` `&*` | `+subscribe +unsubscribe +publish` |
| `monitor` | Read-only monitoring | `~*` | `+@read +info +ping +memory` |

---

## Network Security

### Kubernetes NetworkPolicy

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: redis
  namespace: data
spec:
  podSelector:
    matchLabels:
      app: redis
  policyTypes:
    - Ingress
    - Egress
  ingress:
    # Allow from application namespaces only
    - from:
        - namespaceSelector:
            matchLabels:
              name: default
        - namespaceSelector:
            matchLabels:
              name: api
        - namespaceSelector:
            matchLabels:
              name: web
        - namespaceSelector:
            matchLabels:
              name: temporal
      ports:
        - protocol: TCP
          port: 6379
    # Allow metrics from monitoring
    - from:
        - namespaceSelector:
            matchLabels:
              name: monitoring
      ports:
        - protocol: TCP
          port: 9121
  egress:
    # DNS only
    - to:
        - namespaceSelector: {}
      ports:
        - protocol: UDP
          port: 53
```

### Namespace Labeling

```bash
# Label namespaces for NetworkPolicy selectors
kubectl label namespace default name=default
kubectl label namespace api name=api
kubectl label namespace web name=web
kubectl label namespace temporal name=temporal
kubectl label namespace monitoring name=monitoring
kubectl label namespace data name=data
```

### Network Isolation Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                         VPC Network                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐   │
│  │   Web Tier  │  │   API Tier  │  │   Application Tier  │   │
│  │  (Ingress)  │  │  (Services) │  │    (Workloads)      │   │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘   │
│         │                │                    │              │
│         └────────────────┼────────────────────┘              │
│                          │                                   │
│                          ▼                                   │
│              ┌─────────────────────┐                         │
│              │   NetworkPolicy     │                         │
│              │   (Allow from       │                         │
│              │    labeled NS only) │                         │
│              └──────────┬──────────┘                         │
│                         │                                    │
│              ┌──────────▼──────────┐                         │
│              │                     │                         │
│              │     Redis Pod       │                         │
│              │   (data namespace)  │                         │
│              │                     │                         │
│              └─────────────────────┘                         │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

### Bind Configuration

```conf
# redis.conf
# In Kubernetes, bind to all interfaces (controlled by NetworkPolicy)
bind 0.0.0.0

# For non-Kubernetes deployments, bind to specific interface:
# bind 127.0.0.1 10.0.0.5
```

**Note:** While `bind 0.0.0.0` appears permissive, Kubernetes NetworkPolicy provides actual network isolation at the infrastructure level.

---

## TLS/SSL Configuration

### TLS-Enabled Redis Configuration

```conf
# redis.conf - TLS Configuration

# Disable non-TLS port (optional - can keep both)
# port 0

# Enable TLS port
tls-port 6379

# TLS Certificate Files
tls-cert-file /etc/redis/tls/redis.crt
tls-key-file /etc/redis/tls/redis.key
tls-ca-cert-file /etc/redis/tls/ca.crt

# TLS Protocol Version
tls-protocols "TLSv1.2 TLSv1.3"

# TLS Cipher Suite
tls-ciphers DEFAULT:!MEDIUM

# TLS Authentication Mode
# optional: Allow both TLS and non-TLS (not recommended for production)
# yes: Require client certificates
# no: TLS encryption only (recommended for healthcare)
tls-auth-clients no

# TLS Session Caching
tls-session-caching yes
tls-session-cache-size 2048
tls-session-cache-timeout 300

# Replication TLS
tls-replication yes

# Cluster Bus TLS
tls-cluster yes
```

### TLS Certificate Management

**Certificate Generation (using cert-manager):**

```yaml
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: redis-tls
  namespace: data
spec:
  secretName: redis-tls-secret
  issuerRef:
    name: internal-ca-issuer
    kind: ClusterIssuer
  dnsNames:
    - redis.data.svc.cluster.local
    - redis-0.redis.data.svc.cluster.local
    - redis.data
  usages:
    - server auth
    - client auth
```

**Mounting TLS Certificates:**

```yaml
volumeMounts:
  - name: tls
    mountPath: /etc/redis/tls
    readOnly: true
volumes:
  - name: tls
    secret:
      secretName: redis-tls-secret
      items:
        - key: tls.crt
          path: redis.crt
        - key: tls.key
          path: redis.key
        - key: ca.crt
          path: ca.crt
```

### TLS Client Connection

```bash
# Using redis-cli with TLS
redis-cli --tls \
  --cert /path/to/client.crt \
  --key /path/to/client.key \
  --cacert /path/to/ca.crt \
  -h redis.data.svc.cluster.local \
  -p 6379 \
  -a <password> \
  PING
```

### Application TLS Configuration (Node.js ioredis)

```javascript
const Redis = require('ioredis');

const redis = new Redis({
  host: 'redis.data.svc.cluster.local',
  port: 6379,
  password: process.env.REDIS_PASSWORD,
  tls: {
    cert: fs.readFileSync('/etc/redis/certs/client.crt'),
    key: fs.readFileSync('/etc/redis/certs/client.key'),
    ca: fs.readFileSync('/etc/redis/certs/ca.crt'),
    rejectUnauthorized: true
  }
});
```

---

## Data Protection

### Encryption at Rest

Redis does not natively support encryption at rest. Implement via:

1. **Encrypted Storage Class:**
   ```yaml
   volumeClaimTemplates:
     - metadata:
         name: data
       spec:
         storageClassName: do-block-storage-encrypted
   ```

2. **Volume-Level Encryption:**
   - DigitalOcean Block Storage supports encryption at rest
   - AWS EBS encryption
   - Self-managed LUKS encryption

### Encryption in Transit

| Method | Configuration | Status |
|--------|--------------|--------|
| TLS | `tls-port 6379` | Recommended |
| Stunnel | Sidecar proxy | Legacy |
| Service Mesh (Istio/Linkerd) | mTLS | Alternative |

### Data Sanitization

**Key Naming Conventions to Avoid PHI Leakage:**

```
# DON'T: Include PHI in keys
SET patient:ssn:123-45-6789:diagnosis "..."
SET user:patient@email.com:session "..."

# DO: Use hashed or UUID identifiers
SET session:a1b2c3d4e5f6:data "..."
SET cache:appointment:uuid-here:details "..."
```

**Value Encryption (Application Level):**

```javascript
// Encrypt sensitive data before storing
const crypto = require('crypto');

function encryptData(data, key) {
  const cipher = crypto.createCipher('aes-256-gcm', key);
  let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}

// Store encrypted data
await redis.set('session:user123', encryptData(sessionData, encryptionKey));
```

---

## Security Monitoring

### Security Event Logging

```conf
# redis.conf logging configuration
loglevel notice
logfile ""
```

**Security Events to Monitor:**

| Event | Log Pattern | Severity |
|-------|-------------|----------|
| Authentication Failure | `Failed auth attempt` | High |
| Command Denied (ACL) | `ACL denied` | High |
| Unsafe Configuration | `CONFIG SET` | Medium |
| Large Input Buffer | `Closing client exceeded input buffer` | Medium |
| Slow Lua Script | `Slow Lua script` | Low |

### Audit Commands

```bash
# Monitor all commands (use with caution in production)
redis-cli MONITOR

# Get slow query log
redis-cli SLOWLOG GET 100

# Get client connection info
redis-cli CLIENT LIST

# Get command statistics
redis-cli INFO commandstats
```

### Security Alerts (Prometheus)

```yaml
# Alert: Authentication Failures
groups:
  - name: redis-security
    rules:
      - alert: RedisAuthFailures
        expr: increase(redis_rejected_connections_total[5m]) > 10
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Redis authentication failures detected"
          
      - alert: RedisConfigCommand
        expr: redis_command_duration_seconds_count{cmd="config"} > 0
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "CONFIG command used on Redis"
```

---

## Compliance Considerations

### Healthcare Data (HIPAA/ABDM)

| Requirement | Implementation |
|-------------|----------------|
| Access Control | ACLs + NetworkPolicy + Authentication |
| Audit Logging | Command logging + Prometheus metrics |
| Encryption in Transit | TLS 1.2+ |
| Encryption at Rest | Encrypted PVCs |
| Data Integrity | AOF persistence + checksums |

### Data Retention

```conf
# Automatic key expiration for session data
# Set at application level:
# SET session:user123 data EX 3600  # 1 hour TTL

# Active key expiration
notify-keyspace-events Ex
```

### Backup Encryption

```bash
# Encrypt backups before storage
gpg --symmetric --cipher-algo AES256 redis-backup.rdb

# Store encrypted backup
s3cmd put redis-backup.rdb.gpg s3://encrypted-backups/
```

---

## Security Scanning Recommendations

### Automated Security Scanning

#### 1. Redis Security Audit (redis-audit)

```bash
# Install redis-audit
npm install -g redis-audit

# Run audit
redis-audit -h redis.data.svc.cluster.local -p 6379 -a <password>
```

**Checks:**
- Weak passwords
- Dangerous configurations
- Exposed sensitive data
- ACL misconfigurations

#### 2. Network Security Scan

```bash
# Nmap scan from unauthorized namespace
kubectl run scanner --rm -it --image=alpine/nmap -- nmap -p 6379 redis.data.svc.cluster.local

# Should show: Host is up (no open ports)
```

#### 3. Kubernetes Security Scan (kube-bench)

```bash
# Run CIS Kubernetes Benchmark
kubectl apply -f https://raw.githubusercontent.com/aquasecurity/kube-bench/main/job.yaml
```

### Vulnerability Scanning

#### Container Image Scanning

```bash
# Trivy scan
brew install trivy
trivy image redis:7.4-alpine

# Snyk scan
snyk container test redis:7.4-alpine
```

#### CVE Monitoring

Subscribe to Redis security announcements:
- https://redis.io/docs/management/security/
- https://github.com/redis/redis/security/advisories

### Penetration Testing Checklist

| Test | Method | Expected Result |
|------|--------|-----------------|
| Unauthenticated Access | `redis-cli PING` without auth | `(error) NOAUTH Authentication required.` |
| Network Isolation | Connect from unauthorized namespace | Connection timeout/refused |
| Command Injection | `SET key "value; cat /etc/passwd"` | Safe (no shell execution) |
| DoS - Large Payload | Send >512MB value | Error: protocol error |
| Slowloris Attack | Open many idle connections | Connection limit enforced |

### Security Hardening Script

```bash
#!/bin/bash
# redis-security-check.sh

echo "=== Redis Security Audit ==="

# Check authentication
echo "Checking authentication..."
redis-cli PING 2>/dev/null && echo "FAIL: No auth required" || echo "PASS: Auth required"

# Check protected mode
echo "Checking protected mode..."
redis-cli CONFIG GET protected-mode

# List dangerous commands
echo "Checking ACL..."
redis-cli ACL LIST | grep -E "(CONFIG|FLUSHALL|DEBUG|SHUTDOWN)"

# Check for unencrypted connections
echo "Checking TLS..."
redis-cli INFO server | grep tls

echo "=== Audit Complete ==="
```

---

## Security Incident Response

### Incident: Unauthorized Access Detected

1. **Immediate Actions:**
   ```bash
   # Revoke all sessions
   redis-cli FLUSHDB
   
   # Or revoke specific sessions
   redis-cli EVAL "return redis.call('del', unpack(redis.call('keys', 'session:*')))" 0
   
   # Rotate passwords
   kubectl create secret generic redis-auth --from-literal=password=<new-pass> -n data --dry-run -o yaml | kubectl apply -f -
   kubectl rollout restart statefulset/redis -n data
   ```

2. **Investigation:**
   ```bash
   # Check logs
   kubectl logs -l app=redis -n data --tail=500
   
   # List recent connections
   redis-cli CLIENT LIST
   
   # Check command history
   redis-cli MONITOR &
   sleep 60
   kill %1
   ```

3. **Remediation:**
   - Rotate all credentials
   - Review NetworkPolicy effectiveness
   - Update ACLs
   - Enable additional logging

---

**Related Documents:**
- [EVID-P08-redis-deployment-20260227.md](./EVID-P08-redis-deployment-20260227.yaml) - Deployment manifests
- [EVID-P08-redis-config-20260227.md](./EVID-P08-redis-config-20260227.md) - Configuration guide
- [EVID-P08-redis-monitoring-20260227.yaml](./EVID-P08-redis-monitoring-20260227.yaml) - Monitoring setup
