# Cluster Readiness Checklist - Phase 06
## DigitalOcean BLR1 Foundation - SRE Validation

**Project:** Khanect Omni Health Stack Migration  
**Phase:** 06 - DigitalOcean BLR1 Foundation  
**Environment:** Production (Healthcare SaaS)  
**Region:** BLR1 (Bangalore)  
**Date:** 2026-02-27  
**Validator:** ___________________________  

---

## Executive Summary

| Metric | Result |
|--------|--------|
| Total Checks | 45 |
| Passed | ___ |
| Failed | ___ |
| Blockers | ___ |
| Overall Status | ⬜ PASS / ⬜ FAIL |

---

## 1. Node Health & Capacity

### 1.1 Node Status Verification

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 1.1.1 | All nodes Ready | `kubectl get nodes -o wide` | All nodes show `Ready` status | ⬜ PASS / ⬜ FAIL |
| 1.1.2 | Node capacity adequate | `kubectl describe nodes \| grep -A 5 "Allocated resources"` | CPU < 80%, Memory < 80% allocated | ⬜ PASS / ⬜ FAIL |
| 1.1.3 | No node pressure | `kubectl describe nodes \| grep -i pressure` | No `DiskPressure`, `MemoryPressure`, `PIDPressure` | ⬜ PASS / ⬜ FAIL |
| 1.1.4 | Node OS version | `kubectl get nodes -o jsonpath='{.items[*].status.nodeInfo.osImage}'` | Ubuntu 22.04 LTS or DOKS-managed version | ⬜ PASS / ⬜ FAIL |
| 1.1.5 | Kubelet version | `kubectl get nodes -o jsonpath='{.items[*].status.nodeInfo.kubeletVersion}'` | All nodes on same minor version | ⬜ PASS / ⬜ FAIL |
| 1.1.6 | Node labels correct | `kubectl get nodes --show-labels \| grep nodepool` | Proper nodepool labeling | ⬜ PASS / ⬜ FAIL |

**Detailed Commands:**

```bash
# Check all nodes status
kubectl get nodes -o wide

# Expected output format:
# NAME           STATUS   ROLES    AGE   VERSION   INTERNAL-IP   EXTERNAL-IP   OS-IMAGE
# pool-xxx-xxx   Ready    <none>   2d    v1.30.2   10.116.0.2    <none>        Ubuntu 22.04.4 LTS

# Check node resource allocation
echo "=== NODE CAPACITY ==="
kubectl top nodes

# Check for any node issues
echo "=== NODE CONDITIONS ==="
kubectl get nodes -o json | jq '.items[] | {name: .metadata.name, conditions: .status.conditions}'
```

---

## 2. CoreDNS Functionality

### 2.1 CoreDNS Pod Status

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 2.1.1 | CoreDNS pods running | `kubectl get pods -n kube-system -l k8s-app=kube-dns` | All pods `Running` and `Ready` | ⬜ PASS / ⬜ FAIL |
| 2.1.2 | CoreDNS replicas | `kubectl get deployment coredns -n kube-system` | Desired = Ready = Available (typically 2) | ⬜ PASS / ⬜ FAIL |
| 2.1.3 | CoreDNS resource limits | `kubectl describe deployment coredns -n kube-system \| grep -A 3 Limits` | CPU/Memory limits configured | ⬜ PASS / ⬜ FAIL |
| 2.1.4 | CoreDNS autoscaling | `kubectl get hpa -n kube-system` | HPA configured for CoreDNS | ⬜ PASS / ⬜ FAIL |

### 2.2 DNS Resolution Tests

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 2.2.1 | Internal DNS resolution | `kubectl run -it --rm debug --image=busybox --restart=Never -- nslookup kubernetes.default` | Resolves to cluster IP | ⬜ PASS / ⬜ FAIL |
| 2.2.2 | External DNS resolution | `kubectl run -it --rm debug --image=busybox --restart=Never -- nslookup google.com` | Returns A records | ⬜ PASS / ⬜ FAIL |
| 2.2.3 | Service DNS resolution | `kubectl run -it --rm debug --image=busybox --restart=Never -- nslookup kube-dns.kube-system.svc.cluster.local` | Resolves correctly | ⬜ PASS / ⬜ FAIL |
| 2.2.4 | Cross-namespace DNS | Deploy test pod, nslookup service in another namespace | Resolves correctly | ⬜ PASS / ⬜ FAIL |

**DNS Test Pod Manifest:**

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: dns-test
  namespace: default
spec:
  containers:
  - name: dns-test
    image: busybox:1.36
    command: ['sh', '-c', 'while true; do nslookup kubernetes.default && sleep 10; done']
```

**Verification Commands:**

```bash
# Check CoreDNS pods
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide

# Check CoreDNS logs for errors
kubectl logs -n kube-system -l k8s-app=kube-dns --tail=50 | grep -i error

# Test DNS from within cluster
kubectl run -it --rm debug --image=busybox:1.36 --restart=Never -- nslookup kubernetes.default.svc.cluster.local

# Check DNS service endpoints
kubectl get endpoints kube-dns -n kube-system

# Test with dig (if available)
kubectl run -it --rm debug --image=nicolaka/netshoot --restart=Never -- dig @10.245.0.10 kubernetes.default.svc.cluster.local
```

---

## 3. Ingress Controller Readiness

### 3.1 NGINX Ingress Controller

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 3.1.1 | Ingress controller pods | `kubectl get pods -n ingress-nginx -l app.kubernetes.io/name=ingress-nginx` | All pods `Running` | ⬜ PASS / ⬜ FAIL |
| 3.1.2 | Ingress controller deployment | `kubectl get deployment -n ingress-nginx` | Available replicas = Desired | ⬜ PASS / ⬜ FAIL |
| 3.1.3 | LoadBalancer assigned | `kubectl get svc ingress-nginx-controller -n ingress-nginx` | External-IP assigned (not `<pending>`) | ⬜ PASS / ⬜ FAIL |
| 3.1.4 | Ingress class exists | `kubectl get ingressclass` | `nginx` ingress class present | ⬜ PASS / ⬜ FAIL |
| 3.1.5 | Validating webhook | `kubectl get validatingwebhookconfigurations ingress-nginx-admission` | Webhook configured | ⬜ PASS / ⬜ FAIL |
| 3.1.6 | Resource quotas | `kubectl describe deployment ingress-nginx-controller -n ingress-nginx \| grep -A 5 "Limits"` | CPU/Memory limits set | ⬜ PASS / ⬜ FAIL |

### 3.2 Ingress Functionality Tests

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 3.2.1 | Test ingress creation | Create test ingress resource | Resource created without errors | ⬜ PASS / ⬜ FAIL |
| 3.2.2 | Backend health checks | Check ingress controller logs | No backend connection errors | ⬜ PASS / ⬜ FAIL |
| 3.2.3 | SSL redirect working | `curl -I http://<lb-ip>` | Returns 308 redirect to HTTPS | ⬜ PASS / ⬜ FAIL |

**Test Ingress Resource:**

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: readiness-test
  namespace: default
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:
  ingressClassName: nginx
  rules:
  - host: readiness-test.khanect.local
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: readiness-test-service
            port:
              number: 80
```

**Verification Commands:**

```bash
# Check ingress controller status
kubectl get all -n ingress-nginx

# Check LoadBalancer IP
kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.status.loadBalancer.ingress[0].ip}'

# Check ingress controller logs
kubectl logs -n ingress-nginx -l app.kubernetes.io/name=ingress-nginx --tail=20

# Check ingress events
kubectl get events -n ingress-nginx --field-selector type=Warning

# Test connectivity to LB IP
LB_IP=$(kubectl get svc ingress-nginx-controller -n ingress-nginx -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
curl -I http://$LB_IP/healthz
```

---

## 4. Certificate Provisioning

### 4.1 cert-manager Installation

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 4.1.1 | cert-manager pods | `kubectl get pods -n cert-manager -l app.kubernetes.io/instance=cert-manager` | All pods `Running` | ⬜ PASS / ⬜ FAIL |
| 4.1.2 | cert-manager CRDs | `kubectl get crd \| grep cert-manager` | All CRDs installed | ⬜ PASS / ⬜ FAIL |
| 4.1.3 | Webhook service | `kubectl get svc -n cert-manager cert-manager-webhook` | Service exists and has endpoints | ⬜ PASS / ⬜ FAIL |

### 4.2 ClusterIssuers Configuration

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 4.2.1 | Let's Encrypt staging | `kubectl get clusterissuer letsencrypt-staging` | Status: `Ready=True` | ⬜ PASS / ⬜ FAIL |
| 4.2.2 | Let's Encrypt production | `kubectl get clusterissuer letsencrypt-prod` | Status: `Ready=True` | ⬜ PASS / ⬜ FAIL |
| 4.2.3 | Self-signed issuer | `kubectl get clusterissuer selfsigned` | Available for internal certs | ⬜ PASS / ⬜ FAIL |
| 4.2.4 | Issuer details | `kubectl describe clusterissuer letsencrypt-prod` | ACME account registered | ⬜ PASS / ⬜ FAIL |

### 4.3 Certificate Status

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 4.3.1 | No pending certificates | `kubectl get certificates --all-namespaces` | No certs in `Pending` state | ⬜ PASS / ⬜ FAIL |
| 4.3.2 | No failed certificates | `kubectl get certificates --all-namespaces` | No certs in `Failed` state | ⬜ PASS / ⬜ FAIL |
| 4.3.3 | Certificate validity | `kubectl get certificates --all-namespaces -o yaml \| grep "notAfter"` | Valid for > 30 days | ⬜ PASS / ⬜ FAIL |
| 4.3.4 | Secret sync | `kubectl get secrets --all-namespaces -l cert-manager.io/certificate-name` | Secrets created for certs | ⬜ PASS / ⬜ FAIL |

**Verification Commands:**

```bash
# Check cert-manager pods
kubectl get pods -n cert-manager

# Check ClusterIssuers
kubectl get clusterissuers

# Check all certificates
kubectl get certificates --all-namespaces

# Check certificate details
kubectl describe certificate <cert-name> -n <namespace>

# Check cert-manager logs
kubectl logs -n cert-manager -l app.kubernetes.io/component=controller --tail=30

# Check for certificate events
kubectl get events --field-selector involvedObject.kind=Certificate

# Check Order and Challenge status
kubectl get orders,challenges --all-namespaces
```

---

## 5. Registry Accessibility

### 5.1 DigitalOcean Container Registry (DOCR)

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 5.1.1 | Registry authentication | `doctl registry login` | Login successful | ⬜ PASS / ⬜ FAIL |
| 5.1.2 | Image pull secret | `kubectl get secret docr-registry -n default` | Secret exists | ⬜ PASS / ⬜ FAIL |
| 5.1.3 | Image pull test | Deploy test pod with DOCR image | Pod starts successfully | ⬜ PASS / ⬜ FAIL |
| 5.1.4 | Registry quota | `doctl registry get-quota` | Usage < 80% of limit | ⬜ PASS / ⬜ FAIL |
| 5.1.5 | Garbage collection | `doctl registry garbage-collection list` | GC configured or not needed | ⬜ PASS / ⬜ FAIL |

### 5.2 External Registries (if used)

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 5.2.1 | Docker Hub access | `kubectl run test --image=docker.io/busybox` | Can pull public images | ⬜ PASS / ⬜ FAIL |
| 5.2.2 | GCR/ECR access | Test with appropriate image | Can pull if configured | ⬜ PASS / ⬜ FAIL |
| 5.2.3 | Registry credentials | Check imagePullSecrets in default SA | Configured for private registries | ⬜ PASS / ⬜ FAIL |

**Test Pod for Registry Access:**

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: registry-test
  namespace: default
spec:
  containers:
  - name: test
    image: registry.digitalocean.com/khanect/test-image:latest
    command: ['sh', '-c', 'echo "Registry test successful" && sleep 30']
  imagePullSecrets:
  - name: docr-registry
```

**Verification Commands:**

```bash
# DOCR login
doctl registry login

# Test image pull from DOCR
docker pull registry.digitalocean.com/khanect/<image>:<tag>

# Check registry quota
doctl registry get-quota

# Check garbage collection status
doctl registry garbage-collection get-active

# List repositories
doctl registry repository list

# Check image pull secrets
kubectl get secrets --all-namespaces | grep regcred
```

---

## 6. Network Connectivity

### 6.1 Pod-to-Pod Connectivity

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 6.1.1 | Same namespace communication | Deploy 2 pods, test connectivity | Pods can communicate | ⬜ PASS / ⬜ FAIL |
| 6.1.2 | Cross-namespace communication | Deploy pods in different namespaces | Connectivity as expected (allow/block) | ⬜ PASS / ⬜ FAIL |
| 6.1.3 | CNI pods health | `kubectl get pods -n kube-system -l k8s-app=calico-node` or CNI label | All CNI pods running | ⬜ PASS / ⬜ FAIL |

### 6.2 Pod-to-Service Connectivity

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 6.2.1 | ClusterIP service access | `kubectl run -it --rm debug --image=busybox -- wget -qO- http://kubernetes.default` | Returns API response | ⬜ PASS / ⬜ FAIL |
| 6.2.2 | Service endpoints populated | `kubectl get endpoints -A` | All services have endpoints | ⬜ PASS / ⬜ FAIL |
| 6.2.3 | kube-proxy health | `kubectl get pods -n kube-system -l k8s-app=kube-proxy` | All pods running | ⬜ PASS / ⬜ FAIL |

### 6.3 Egress Connectivity

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 6.3.1 | Internet egress | `kubectl run -it --rm debug --image=busybox -- wget -qO- https://httpbin.org/ip` | Returns external IP | ⬜ PASS / ⬜ FAIL |
| 6.3.2 | HTTPS egress | `kubectl run -it --rm debug --image=busybox -- wget -qO- https://1.1.1.1` | Successful TLS connection | ⬜ PASS / ⬜ FAIL |
| 6.3.3 | DNS over TCP | `kubectl run -it --rm debug --image=busybox -- nslookup -vc google.com` | Works if UDP blocked | ⬜ PASS / ⬜ FAIL |

### 6.4 Network Policies (if enabled)

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|--------|
| 6.4.1 | Default deny not blocking | Test pod connectivity | Expected traffic flows | ⬜ PASS / ⬜ FAIL |
| 6.4.2 | Explicit allows working | Test allowed traffic | Allowed traffic passes | ⬜ PASS / ⬜ FAIL |
| 6.4.3 | Network policy validation | `kubectl get networkpolicies --all-namespaces` | Policies as expected | ⬜ PASS / ⬜ FAIL |

**Network Test DaemonSet:**

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: network-test
  namespace: kube-system
spec:
  selector:
    matchLabels:
      app: network-test
  template:
    metadata:
      labels:
        app: network-test
    spec:
      hostNetwork: false
      containers:
      - name: tester
        image: nicolaka/netshoot
        command: ['sh', '-c', 'sleep infinity']
        resources:
          limits:
            cpu: 100m
            memory: 128Mi
```

**Verification Commands:**

```bash
# Check CNI status
kubectl get pods -n kube-system | grep -E "(calico|flannel|cilium|weave)"

# Test pod-to-pod
kubectl run source --image=busybox -- sleep 3600
kubectl run target --image=nginx --port=80
kubectl exec source -- wget -qO- http://target

# Check service endpoints
kubectl get endpoints -A | grep -v "<none>"

# Test internet egress
kubectl run -it --rm debug --image=nicolaka/netshoot -- curl -s https://httpbin.org/get

# Check network policies
kubectl get networkpolicies --all-namespaces
```

---

## 7. Storage Classes

### 7.1 Default Storage Class

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|-------- |
| 7.1.1 | Default SC exists | `kubectl get sc` | One SC marked `(default)` | ⬜ PASS / ⬜ FAIL |
| 7.1.2 | do-block-storage available | `kubectl get sc do-block-storage` | Storage class exists | ⬜ PASS / ⬜ FAIL |
| 7.1.3 | VolumeBinding mode | `kubectl get sc do-block-storage -o yaml \| grep volumeBindingMode` | `WaitForFirstConsumer` preferred | ⬜ PASS / ⬜ FAIL |
| 7.1.4 | Reclaim policy | `kubectl get sc do-block-storage -o yaml \| grep reclaimPolicy` | `Delete` or `Retain` as expected | ⬜ PASS / ⬜ FAIL |

### 7.2 Storage Functionality

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|-------- |
| 7.2.1 | PVC creation | Create test PVC | PVC bound successfully | ⬜ PASS / ⬜ FAIL |
| 7.2.2 | PV provisioning | `kubectl get pv` | PV created and bound | ⬜ PASS / ⬜ FAIL |
| 7.2.3 | Volume attachment | `kubectl get volumeattachments` | Volume attached to node | ⬜ PASS / ⬜ FAIL |
| 7.2.4 | CSI driver health | `kubectl get pods -n kube-system -l app=csi-do-node` | All CSI pods running | ⬜ PASS / ⬜ FAIL |

**Test PVC:**

```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: test-pvc
  namespace: default
spec:
  accessModes:
  - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
  storageClassName: do-block-storage
---
apiVersion: v1
kind: Pod
metadata:
  name: storage-test
  namespace: default
spec:
  containers:
  - name: test
    image: busybox
    command: ['sh', '-c', 'echo "test" > /data/test.txt && cat /data/test.txt && sleep 3600']
    volumeMounts:
    - name: storage
      mountPath: /data
  volumes:
  - name: storage
    persistentVolumeClaim:
      claimName: test-pvc
```

**Verification Commands:**

```bash
# List storage classes
kubectl get sc

# Check default storage class
kubectl get sc -o jsonpath='{.items[?(@.metadata.annotations.storageclass\.kubernetes\.io/is-default-class=="true")].metadata.name}'

# Check CSI driver pods
kubectl get pods -n kube-system | grep csi

# Check PVCs
kubectl get pvc --all-namespaces

# Check PVs
kubectl get pv

# Check volume attachments
kubectl get volumeattachments
```

---

## 8. Metrics Server

### 8.1 Metrics Server Status

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|-------- |
| 8.1.1 | Metrics server pods | `kubectl get pods -n kube-system -l k8s-app=metrics-server` | Pods `Running` | ⬜ PASS / ⬜ FAIL |
| 8.1.2 | Metrics API available | `kubectl get --raw /apis/metrics.k8s.io/` | API returns data | ⬜ PASS / ⬜ FAIL |
| 8.1.3 | Node metrics | `kubectl top nodes` | Shows CPU/Memory usage | ⬜ PASS / ⬜ FAIL |
| 8.1.4 | Pod metrics | `kubectl top pods --all-namespaces` | Shows CPU/Memory usage | ⬜ PASS / ⬜ FAIL |

### 8.2 Metrics Accuracy

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|-------- |
| 8.2.1 | Metrics freshness | `kubectl top nodes` | Recent timestamp | ⬜ PASS / ⬜ FAIL |
| 8.2.2 | Container metrics | `kubectl top pod <pod-name> --containers` | Shows container-level metrics | ⬜ PASS / ⬜ FAIL |
| 8.2.3 | Metrics aggregation | `kubectl get --raw /apis/metrics.k8s.io/v1beta1/nodes` | Valid JSON response | ⬜ PASS / ⬜ FAIL |

**Verification Commands:**

```bash
# Check metrics server deployment
kubectl get deployment metrics-server -n kube-system

# Check metrics API
kubectl get --raw /apis/metrics.k8s.io/

# Get node metrics
kubectl top nodes

# Get pod metrics
kubectl top pods --all-namespaces

# Get container metrics for a pod
kubectl top pod <pod-name> --containers -n <namespace>

# Raw metrics API call
kubectl get --raw /apis/metrics.k8s.io/v1beta1/nodes | jq .
kubectl get --raw /apis/metrics.k8s.io/v1beta1/pods | jq .

# Check metrics server logs
kubectl logs -n kube-system -l k8s-app=metrics-server --tail=20
```

---

## 9. Control Plane Health (DOKS Managed)

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|-------- |
| 9.1 | API server availability | `kubectl cluster-info` | API server endpoint listed | ⬜ PASS / ⬜ FAIL |
| 9.2 | etcd availability | DO control panel | etcd healthy (DO managed) | ⬜ PASS / ⬜ N/A |
| 9.3 | Controller manager | `kubectl get cs` or component status | Controllers healthy | ⬜ PASS / ⬜ FAIL |
| 9.4 | Scheduler | `kubectl get cs` or component status | Scheduler healthy | ⬜ PASS / ⬜ FAIL |
| 9.5 | Cluster version | `kubectl version` | Expected Kubernetes version | ⬜ PASS / ⬜ FAIL |

**Verification Commands:**

```bash
# Cluster info
kubectl cluster-info

# Kubernetes version
kubectl version -o yaml

# Component status (deprecated in newer versions)
kubectl get cs 2>/dev/null || echo "Use kubectl get --raw /livez and /readyz instead"

# Health endpoints
kubectl get --raw /livez
kubectl get --raw /readyz
kubectl get --raw /healthz
```

---

## 10. Security & Compliance

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|-------- |
| 10.1 | PodSecurityPolicy/Standards | `kubectl get psp` or check PodSecurity | Configured appropriately | ⬜ PASS / ⬜ FAIL |
| 10.2 | RBAC enabled | `kubectl get clusterroles` | Roles configured | ⬜ PASS / ⬜ FAIL |
| 10.3 | Service account tokens | `kubectl get secrets --all-namespaces \| grep service-account-token` | Tokens exist | ⬜ PASS / ⬜ FAIL |
| 10.4 | Network policies | `kubectl get networkpolicies --all-namespaces` | Reviewed | ⬜ PASS / ⬜ N/A |
| 10.5 | Audit logging | DO control panel / API | Enabled for compliance | ⬜ PASS / ⬜ FAIL |

---

## 11. Backup & Disaster Recovery

| # | Check | Command | Expected Result | Status |
|---|-------|---------|-----------------|-------- |
| 11.1 | Velero installed | `kubectl get pods -n velero` | Backup tool installed | ⬜ PASS / ⬜ N/A |
| 11.2 | Backup schedules | `velero schedule get` | Schedules configured | ⬜ PASS / ⬜ N/A |
| 11.3 | Recent backups | `velero backup get` | Recent backups exist | ⬜ PASS / ⬜ N/A |
| 11.4 | DO volumes snapshot | DO control panel | Volume snapshot policy set | ⬜ PASS / ⬜ N/A |

---

## Summary & Sign-off

### Blockers (Must be resolved before go-live)

| # | Issue | Severity | Resolution | Status |
|---|-------|----------|------------|--------|
| 1 | | Critical | | ⬜ Open / ⬜ Resolved |
| 2 | | Critical | | ⬜ Open / ⬜ Resolved |
| 3 | | Critical | | ⬜ Open / ⬜ Resolved |

### Warnings (Should be addressed post go-live)

| # | Issue | Severity | Owner | Target Date |
|---|-------|----------|-------|-------------|
| 1 | | Warning | | |
| 2 | | Warning | | |
| 3 | | Warning | | |

### Final Approval

| Role | Name | Date | Signature |
|------|------|------|-----------|
| SRE Lead | | 2026-02-27 | |
| Platform Engineer | | 2026-02-27 | |
| Security Officer | | 2026-02-27 | |
| Project Manager | | 2026-02-27 | |

**Overall Status:** ⬜ **APPROVED FOR PRODUCTION** / ⬜ **REJECTED - REQUIRES REMEDIATION**

---

## Appendix: Quick Reference Commands

```bash
# Full cluster status overview
echo "=== NODES ==="; kubectl get nodes
echo "=== PODS (all namespaces) ==="; kubectl get pods --all-namespaces
echo "=== SERVICES ==="; kubectl get svc --all-namespaces
echo "=== INGRESS ==="; kubectl get ingress --all-namespaces
echo "=== STORAGE ==="; kubectl get sc,pvc,pv
echo "=== EVENTS (warnings) ==="; kubectl get events --field-selector type=Warning

# Resource usage
echo "=== NODE RESOURCES ==="; kubectl top nodes
echo "=== TOP PODS ==="; kubectl top pods --all-namespaces --sort-by=cpu

# Component health
echo "=== CERT-MANAGER ==="; kubectl get pods -n cert-manager
echo "=== INGRESS ==="; kubectl get pods -n ingress-nginx
echo "=== DNS ==="; kubectl get pods -n kube-system -l k8s-app=kube-dns

# Test all in one
kubectl run -it --rm all-test --image=nicolaka/netshoot --restart=Never -- \
  sh -c "echo '=== DNS Test ===' && nslookup kubernetes.default && \
         echo '=== Network Test ===' && curl -s -o /dev/null -w '%{http_code}' https://1.1.1.1 && \
         echo '=== Internal API ===' && curl -s -o /dev/null -w '%{http_code}' -k https://kubernetes.default.svc.cluster.local/healthz"
```

---

*Document Version: 1.0*  
*Last Updated: 2026-02-27*  
*Classification: Internal - Operational*
