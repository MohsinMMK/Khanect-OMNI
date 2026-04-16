# Phase 04: Pilot Hardening — Patterns & Analogs

> Extracted from `04-CONTEXT.md` and `04-RESEARCH.md`.  
> For each new file needed, this doc maps the closest existing analog, classifies its role/data flow, and provides concrete excerpts to copy/modify.

---

## 1. Node Drain Test Scripts

### Target File
`scripts/pilot/node-drain-test.sh`

### Role & Data Flow
| Aspect | Value |
|--------|-------|
| **Role** | Operational orchestration script |
| **Inputs** | Environment (`staging`\|`production`), target node name |
| **Outputs** | Timestamped CSV log, printed downtime duration, archived evidence |
| **Flow** | Start curl monitor → `kubectl drain` → wait for readiness → `kubectl uncordon` → parse log → copy to evidence dir |

### Closest Existing Analogs
- `scripts/verify-web-vite-deployment.sh` — kubectl + curl health checks, pass/fail counters
- `scripts/test-auth.sh` — structured bash with sections, colors, and summary blocks

### Concrete Excerpts

**Environment parsing & check helpers (from `scripts/verify-web-vite-deployment.sh`)**
```bash
#!/bin/bash
set -e

ENVIRONMENT="${1:-staging}"
NAMESPACE="apps-${ENVIRONMENT}"

if [ "$ENVIRONMENT" = "staging" ]; then
  HOST="omni-staging.khanect.com"
elif [ "$ENVIRONMENT" = "production" ]; then
  HOST="omni.khanect.com"
else
  echo "Error: Unknown environment '$ENVIRONMENT'. Use 'staging' or 'production'."
  exit 1
fi

FAILED=0
PASSED=0

check_pass() { echo "✅ $1"; ((PASSED++)); }
check_fail() { echo "❌ $1"; ((FAILED++)); }
```

**Curl-based health polling (from `scripts/verify-web-vite-deployment.sh`)**
```bash
WEB_URL="https://${HOST}/"
BACKEND_URL="https://api-${ENVIRONMENT}.khanect.com/__encore/healthz"
LOG_FILE="downtime-$(date +%Y%m%d-%H%M%S).log"
INTERVAL=5

echo "timestamp,web_status,backend_status" > "$LOG_FILE"

while true; do
  web_status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$WEB_URL" || echo "000")
  backend_status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$BACKEND_URL" || echo "000")
  echo "$(date -Iseconds),$web_status,$backend_status" >> "$LOG_FILE"
  sleep $INTERVAL
done
```

**kubectl drain & readiness wait pattern**
```bash
kubectl drain "$NODE" \
  --ignore-daemonsets \
  --delete-emptydir-data \
  --force \
  --grace-period=30 \
  --timeout=120s

kubectl wait --for=condition=ready pod -l app=web-vite -n "$NAMESPACE" --timeout=120s
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=backend -n "$NAMESPACE" --timeout=120s

kubectl uncordon "$NODE"
```

**Log parsing & evidence archive (from `04-RESEARCH.md`)**
```bash
awk -F, 'NR>1 && ($2 != 200 || $3 != 200) {if (!start) start=$1; end=$1} END {print "Downtime from", start, "to", end}' "$LOG_FILE"
mkdir -p .planning/phases/04-pilot-hardening/evidence
cp "$LOG_FILE" .planning/phases/04-pilot-hardening/evidence/
```

---

## 2. ABDM Security Tests

### Target File
`services/backend/abdm/security_test.go`

### Role & Data Flow
| Aspect | Value |
|--------|-------|
| **Role** | Unit + integration tests for `SecurityManager` |
| **Inputs** | Known test secrets, generated ECDSA key pair, table-driven test cases |
| **Outputs** | `go test` pass/fail results; proves HMAC/ECDSA paths and 403 rejection |
| **Flow** | Setup `SecurityManager` with `enableVerification=true` → sign request → call `VerifyRequestAuthenticity` → assert error codes |

### Closest Existing Analogs
- `services/backend/abdm/service_test.go` — table-driven tests, `mockRepository`, `httptest.NewRequest`, `t.Fatalf`
- `services/backend/abdm/callback_integration_test.go` — handler-level tests with `Service{repo, security, config}`

### Concrete Excerpts

**Table-driven test skeleton (from `services/backend/abdm/service_test.go`)**
```go
package abdm

import (
	"bytes"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"math/big"
	"net/http/httptest"
	"strings"
	"testing"
)
```

**ECDSA test key generation (from `04-RESEARCH.md` §3.3)**
```go
privKey, pubKey, err := GenerateKeyPair()
if err != nil { t.Fatalf("GenerateKeyPair() error = %v", err) }
pemKey, err := ExportPublicKeyToPEM(pubKey)
if err != nil { t.Fatalf("ExportPublicKeyToPEM() error = %v", err) }

sm := NewSecurityManager("test-abdm-client-secret-12345", true)
if err := sm.SetCallbackPublicKey(pemKey); err != nil {
    t.Fatalf("SetCallbackPublicKey() error = %v", err)
}

body := []byte(`{"requestId":"test-123"}`)
hash := sha256.Sum256(body)
r, s, err := ecdsa.Sign(rand.Reader, privKey, hash[:])
if err != nil { t.Fatalf("ecdsa.Sign() error = %v", err) }

curveOrderLen := (privKey.Curve.Params().BitSize + 7) / 8
sigBytes := append(r.Bytes(), s.Bytes()...)
validECDSASig := base64.StdEncoding.EncodeToString(sigBytes)
```

**HMAC signing helper (from `services/backend/abdm/security.go`)**
```go
func (sm *SecurityManager) signWithHMAC(data []byte) string {
	h := hmac.New(sha256.New, []byte(sm.clientSecret))
	h.Write(data)
	return base64.StdEncoding.EncodeToString(h.Sum(nil))
}
```

**Table-driven verification cases (recommended pattern)**
```go
tests := []struct {
    name      string
    enableVer bool
    setPubKey bool
    header    string
    sig       string
    wantCode  string
}{
    {name: "verification_disabled", enableVer: false, wantCode: ""},
    {name: "valid_hmac", enableVer: true, header: "X-Signature", sig: validHMAC, wantCode: ""},
    {name: "invalid_hmac", enableVer: true, header: "X-Signature", sig: "bad-sig", wantCode: "INVALID_SIGNATURE"},
    {name: "valid_ecdsa", enableVer: true, setPubKey: true, header: "X-Signature", sig: validECDSASig, wantCode: ""},
    {name: "invalid_ecdsa", enableVer: true, setPubKey: true, header: "X-Signature", sig: "bad-sig", wantCode: "INVALID_SIGNATURE"},
    {name: "missing_signature", enableVer: true, wantCode: "MISSING_SIGNATURE"},
}

for _, tt := range tests {
    t.Run(tt.name, func(t *testing.T) {
        sm := NewSecurityManager("test-secret", tt.enableVer)
        if tt.setPubKey { sm.SetCallbackPublicKey(pemKey) }
        req := httptest.NewRequest("POST", "/callback", bytes.NewReader(body))
        if tt.header != "" { req.Header.Set(tt.header, tt.sig) }
        err := sm.VerifyRequestAuthenticity(req, body)
        if tt.wantCode == "" && err != nil { t.Fatalf("unexpected error: %v", err) }
        if tt.wantCode != "" {
            se, ok := IsSecurityError(err)
            if !ok || se.Code != tt.wantCode {
                t.Fatalf("expected code %s, got %v", tt.wantCode, err)
            }
        }
    })
}
```

**Handler-level integration test analog (from `services/backend/abdm/callback_integration_test.go`)**
```go
service := &Service{
    repo:     repo,
    security: NewSecurityManager("test-secret", true),
    config:   &ABDMConfig{HIPID: "hip-1", HIUID: "hiu-1"},
}

payload := HIPConsentRequest{ /* ... */ }
body, _ := json.Marshal(payload)
req := httptest.NewRequest("POST", "/abdm/callback/hip/consent", bytes.NewReader(body))
req.Header.Set("X-Signature", service.security.SignRequest(body))

err := service.HandleHIPConsent(ctx, req)
// For invalid signatures, expect errs.PermissionDenied (403 equivalent)
```

---

## 3. K8s Deployment Manifests

### Target Files
- `infra/k8s/base/deployments.yaml` (modify if needed)
- `infra/k8s/overlays/production/kustomization.yaml` (modify if needed)
- `infra/k8s/supabase/cloudnative-pg.yaml` (modify if needed)

### Role & Data Flow
| Aspect | Value |
|--------|-------|
| **Role** | Infrastructure-as-code for pod scheduling, HA, and probes |
| **Inputs** | Replica counts, namespace, health paths, node affinity rules |
| **Outputs** | Running K8s workloads with resilience against node drain |
| **Flow** | Base defines deployments + services → overlays patch env-specific values (replicas, hosts, namespaces) |

### Closest Existing Analogs
- `infra/k8s/base/deployments.yaml` — backend deployment with `readinessProbe` + `livenessProbe`
- `infra/k8s/web-vite/base/deployment.yaml` — web deployment with resource limits and `/api/ready` probe
- `infra/k8s/overlays/production/kustomization.yaml` — kustomize patches for production
- `infra/k8s/web-vite/overlays/production/kustomization.yaml` — `replicas`, `RollingUpdate`, namespace overrides
- `infra/k8s/supabase/cloudnative-pg.yaml` — CloudNativePG cluster with `instances: 1` (staging)

### Concrete Excerpts

**Backend deployment with Encore health probes (from `infra/k8s/base/deployments.yaml`)**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: apps-staging
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: backend
          image: registry.digitalocean.com/khanect-omni/backend:staging
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /__encore/healthz
              port: 8080
            initialDelaySeconds: 10
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /__encore/healthz
              port: 8080
            initialDelaySeconds: 20
            periodSeconds: 20
```

**Web deployment with readiness/liveness (from `infra/k8s/web-vite/base/deployment.yaml`)**
```yaml
readinessProbe:
  httpGet:
    path: /api/ready
    port: 3000
  initialDelaySeconds: 10
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3
livenessProbe:
  httpGet:
    path: /api/health
    port: 3000
  initialDelaySeconds: 15
  periodSeconds: 30
  timeoutSeconds: 5
  failureThreshold: 3
```

**Production overlay — RollingUpdate + replicas (from `infra/k8s/web-vite/overlays/production/kustomization.yaml`)**
```yaml
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - ../../base
namespace: apps-production

replicas:
  - name: web-vite
    count: 2

patches:
  - target:
      kind: Deployment
      name: web-vite
    patch: |-
      - op: add
        path: /spec/strategy
        value:
          type: RollingUpdate
          rollingUpdate:
            maxSurge: 1
            maxUnavailable: 0
```

**CloudNativePG cluster (from `infra/k8s/supabase/cloudnative-pg.yaml`)**
```yaml
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: khanect-pg
  namespace: supabase
spec:
  imageName: ghcr.io/cloudnative-pg/postgresql:16.8
  instances: 1          # <-- Must be bumped to 3 for production HA
  storage:
    size: 10Gi
    storageClass: do-block-storage
  walStorage:
    size: 2Gi
    storageClass: do-block-storage
  affinity:
    nodeAffinity:
      preferredDuringSchedulingIgnoredDuringExecution:
        - weight: 100
          preference:
            matchExpressions:
              - key: doks.digitalocean.com/node-pool
                operator: In
                values:
                  - system
```

---

## 4. EAS Build Configuration

### Target File
`apps/mobile-patient/eas.json`

### Role & Data Flow
| Aspect | Value |
|--------|-------|
| **Role** | Expo Application Services build profile definition |
| **Inputs** | Build profile name (`development`), platform flags |
| **Outputs** | EAS produces an APK with `expo-dev-client` embedded |
| **Flow** | `eas build --platform android --profile development` → download APK → install on physical device |

### Closest Existing Analog
- `apps/mobile-patient/eas.json` — existing development, preview, and production profiles

### Concrete Excerpts

**Development build profile for Android physical device testing (from `apps/mobile-patient/eas.json`)**
```json
{
  "cli": {
    "version": ">= 15.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      },
      "ios": {
        "simulator": true
      }
    }
  }
}
```

**Build command (from `04-RESEARCH.md` §4.2)**
```bash
cd apps/mobile-patient
pnpm exec eas build --platform android --profile development
```

---

## 5. Backend Health Check Patterns

### Target
Built-in Encore health endpoint (`/__encore/healthz`) — no new backend source file required.

### Role & Data Flow
| Aspect | Value |
|--------|-------|
| **Role** | Liveness + readiness probe endpoint for K8s |
| **Inputs** | HTTP GET request from kubelet or synthetic monitor |
| **Outputs** | `200 OK` when Encore runtime is healthy |
| **Flow** | K8s probe → Encore runtime → `/__encore/healthz` → 200 |

### Closest Existing Analog
- Encore auto-generates `/__encore/healthz`; it is already referenced in `infra/k8s/base/deployments.yaml`

### Concrete Excerpts

**K8s readiness + liveness pointing to Encore healthz (from `infra/k8s/base/deployments.yaml`)**
```yaml
readinessProbe:
  httpGet:
    path: /__encore/healthz
    port: 8080
  initialDelaySeconds: 10
  periodSeconds: 10
livenessProbe:
  httpGet:
    path: /__encore/healthz
    port: 8080
  initialDelaySeconds: 20
  periodSeconds: 20
```

**Synthetic monitor polling the same endpoint (from `04-RESEARCH.md` §2.4)**
```bash
BACKEND_URL="https://api.khanect.com/__encore/healthz"
backend_status=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$BACKEND_URL" || echo "000")
```

---

## Summary: New vs. Modified Files

| New File | Analog Source | Purpose |
|----------|---------------|---------|
| `scripts/pilot/node-drain-test.sh` | `scripts/verify-web-vite-deployment.sh` + `scripts/test-auth.sh` | Orchestrate drain + monitor + archive |
| `services/backend/abdm/security_test.go` | `services/backend/abdm/service_test.go` | Table-driven HMAC/ECDSA verification tests |
| *(evidence dir only)* | — | `.planning/phases/04-pilot-hardening/evidence/` for logs/recordings |

| Modified File | Analog Source | Purpose |
|---------------|---------------|---------|
| `infra/k8s/supabase/cloudnative-pg.yaml` | Same file | Bump `instances: 1` → `3` for production HA (if verified) |
| `infra/k8s/overlays/production/kustomization.yaml` | Same file | Ensure backend `replicas: 2` and `maxUnavailable: 0` |
| `services/backend/abdm/callback_integration_test.go` | Same file | Add handler-level tests with `enableVerification=true` |
