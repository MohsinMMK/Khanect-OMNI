# Cluster Operations Runbook - Phase 06
## DigitalOcean BLR1 Foundation - SRE Operational Guide

**Project:** Khanect Omni Health Stack Migration  
**Phase:** 06 - DigitalOcean BLR1 Foundation  
**Region:** BLR1 (Bangalore)  
**Criticality:** Healthcare SaaS - High Availability Required  
**Last Updated:** 2026-02-27  

---

## Table of Contents

1. [Cluster Access](#1-cluster-access)
2. [Node Operations](#2-node-operations)
3. [Scaling Operations](#3-scaling-operations)
4. [Troubleshooting](#4-troubleshooting)
5. [Emergency Procedures](#5-emergency-procedures)
6. [Escalation Matrix](#6-escalation-matrix)

---

## 1. Cluster Access

### 1.1 Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| `kubectl` | v1.28+ | Kubernetes CLI |
| `doctl` | v1.100+ | DigitalOcean CLI |
| `helm` | v3.13+ | Package manager |
| `jq` | latest | JSON processing |

### 1.2 doctl Authentication

```bash
# Install doctl (if not installed)
# macOS: brew install doctl
# Linux: curl -sL https://github.com/digitalocean/doctl/releases/download/v1.100.0/doctl-1.100.0-linux-amd64.tar.gz | tar -xzv

# Authenticate with DigitalOcean API
doctl auth init
# Enter your DigitalOcean API token when prompted

# Verify authentication
doctl account get

# List available clusters
doctl kubernetes cluster list
```

### 1.3 kubectl Configuration

```bash
# Save kubeconfig for BLR1 cluster
doctl kubernetes cluster kubeconfig save khanect-blr1-prod

# Verify connection
kubectl cluster-info
kubectl get nodes

# Switch contexts (if managing multiple clusters)
kubectl config get-contexts
kubectl config use-context do-blr1-khanect-blr1-prod

# Verify correct cluster
kubectl config current-context
```

### 1.4 Context Naming Convention

| Environment | Context Name | Cluster Name |
|-------------|--------------|--------------|
| Production | `do-blr1-khanect-blr1-prod` | `khanect-blr1-prod` |
| Staging | `do-blr1-khanect-blr1-staging` | `khanect-blr1-staging` |
| Dev | `do-blr1-khanect-blr1-dev` | `khanect-blr1-dev` |

### 1.5 Quick Status Commands

```bash
# Full cluster overview
kubectl get nodes,ns,sc

# Critical component status
kubectl get pods -n kube-system
kubectl get pods -n ingress-nginx
kubectl get pods -n cert-manager

# Resource utilization
kubectl top nodes
kubectl top pods --all-namespaces

# Recent events
kubectl get events --sort-by=.lastTimestamp | tail -20
```

---

## 2. Node Operations

### 2.1 Node Status Commands

```bash
# List all nodes with details
kubectl get nodes -o wide

# Describe a specific node
kubectl describe node <node-name>

# Check node resource allocation
kubectl describe node <node-name> | grep -A 10 "Allocated resources"

# Check node conditions
kubectl get node <node-name> -o json | jq '.status.conditions'

# Get node metrics
kubectl top node <node-name>
```

### 2.2 Cordon Node (Prevent New Scheduling)

```bash
# Mark node as unschedulable
kubectl cordon <node-name>

# Verify
kubectl get nodes | grep <node-name>
# Should show SchedulingDisabled

# Example: Cordon pool-abc123-worker-1
kubectl cordon pool-abc123-worker-1
```

### 2.3 Drain Node (Evict All Pods)

```bash
# Basic drain (graceful)
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data

# Force drain (evict even if pods don't have PDBs)
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data --force

# Drain with timeout
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data --timeout=300s

# Check what pods are being evicted
kubectl get pods --all-namespaces --field-selector spec.nodeName=<node-name>

# Monitor drain progress
kubectl get pods --all-namespaces -o wide | grep <node-name>
```

**Drain Options Explained:**

| Flag | Purpose |
|------|---------|
| `--ignore-daemonsets` | Required - DaemonSet pods can't be evicted |
| `--delete-emptydir-data` | Allow deletion of pods using emptyDir volumes |
| `--force` | Delete pods not managed by controllers (use with caution) |
| `--timeout=300s` | Timeout for drain operation |
| `--pod-selector` | Drain only matching pods |

### 2.4 Uncordon Node (Resume Scheduling)

```bash
# Make node schedulable again
kubectl uncordon <node-name>

# Verify
kubectl get nodes | grep <node-name>
# Should show Ready (not SchedulingDisabled)
```

### 2.5 Taint Node

```bash
# Add taint to prevent scheduling
taint node <node-name> key=value:Effect

# Common taints:

# NoSchedule - New pods won't be scheduled
kubectl taint node <node-name> maintenance=true:NoSchedule

# NoExecute - Existing pods are evicted, new pods won't be scheduled
kubectl taint node <node-name> emergency=true:NoExecute

# PreferNoSchedule - Prefer not to schedule (soft constraint)
kubectl taint node <node-name> spot=true:PreferNoSchedule

# Remove taint
kubectl taint node <node-name> maintenance-

# List all taints
kubectl get nodes -o custom-columns=NAME:.metadata.name,TAINTS:.spec.taints[*].key
```

### 2.6 Label Node

```bash
# Add label
kubectl label node <node-name> workload-type=database

# Add multiple labels
kubectl label node <node-name> zone=blr1-a env=production

# Overwrite existing label
kubectl label node <node-name> workload-type=cache --overwrite

# Remove label
kubectl label node <node-name> workload-type-

# Show all labels
kubectl get nodes --show-labels
```

### 2.7 Node Maintenance Procedure

```bash
# Step 1: Cordon the node
kubectl cordon <node-name>

# Step 2: Verify no critical workloads
kubectl get pods --all-namespaces --field-selector spec.nodeName=<node-name> \
  -o custom-columns=NAMESPACE:.metadata.namespace,NAME:.metadata.name,STATUS:.status.phase

# Step 3: Drain the node
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data --timeout=600s

# Step 4: Perform maintenance (OS updates, hardware fixes, etc.)
# ... maintenance work ...

# Step 5: Verify node is back online and healthy
kubectl get nodes | grep <node-name>

# Step 6: Uncordon the node
kubectl uncordon <node-name>

# Step 7: Verify pods are scheduling
kubectl get pods --all-namespaces -o wide | grep <node-name>
```

---

## 3. Scaling Operations

### 3.1 Horizontal Node Scaling (DOKS)

```bash
# View current node pool configuration
doctl kubernetes cluster get khanect-blr1-prod

# List node pools
doctl kubernetes cluster node-pool list khanect-blr1-prod

# Scale node pool (change node count)
doctl kubernetes cluster node-pool update \
  khanect-blr1-prod \
  <node-pool-id> \
  --count <new-node-count>

# Example: Scale worker pool to 5 nodes
doctl kubernetes cluster node-pool update \
  khanect-blr1-prod \
  pool-abc123 \
  --count 5

# Auto-scale configuration (if using cluster autoscaler)
kubectl edit configmap cluster-autoscaler-status -n kube-system
```

### 3.2 Vertical Node Scaling (Resize Nodes)

```bash
# Note: DigitalOcean requires creating a new node pool with desired size,
# then migrating workloads, then removing old pool

# Create new node pool with larger size
doctl kubernetes cluster node-pool create \
  khanect-blr1-prod \
  --name worker-pool-large \
  --size s-4vcpu-8gb \
  --count 3 \
  --label workload-type=general \
  --taint dedicated=general:NoSchedule

# Cordon old nodes
echo "Cordoning old nodes..."
for node in $(kubectl get nodes -l doks.digitalocean.com/node-pool=pool-abc123 -o name); do
  kubectl cordon "$node"
done

# Drain old nodes
echo "Draining old nodes..."
for node in $(kubectl get nodes -l doks.digitalocean.com/node-pool=pool-abc123 -o name); do
  kubectl drain "$node" --ignore-daemonsets --delete-emptydir-data --timeout=300s
done

# Verify workloads migrated
kubectl get pods --all-namespaces -o wide

# Delete old node pool
doctl kubernetes cluster node-pool delete khanect-blr1-prod pool-abc123
```

### 3.3 Pod Autoscaling (HPA)

```bash
# View current HPA status
kubectl get hpa --all-namespaces

# Describe specific HPA
kubectl describe hpa <hpa-name> -n <namespace>

# Scale manually (override HPA temporarily)
kubectl scale deployment <deployment-name> --replicas=10 -n <namespace>

# Edit HPA configuration
kubectl edit hpa <hpa-name> -n <namespace>

# Check HPA metrics
kubectl get hpa <hpa-name> -n <namespace> -o yaml | grep -A 20 "currentMetrics"
```

**Example HPA Manifest:**

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-deployment
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
      - type: Percent
        value: 10
        periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
      - type: Percent
        value: 100
        periodSeconds: 15
      - type: Pods
        value: 4
        periodSeconds: 15
      selectPolicy: Max
```

### 3.4 Cluster Autoscaler

```bash
# Check autoscaler status
kubectl logs -n kube-system -l app=cluster-autoscaler --tail=50

# View autoscaler config
kubectl get configmap cluster-autoscaler-status -n kube-system -o yaml

# Common issues:

# 1. Check for scale-up failures
kubectl logs -n kube-system -l app=cluster-autoscaler | grep -i "scale-up"

# 2. Check for unschedulable pods
kubectl logs -n kube-system -l app=cluster-autoscaler | grep -i "unschedulable"

# 3. View node group status
kubectl get configmap cluster-autoscaler-status -n kube-system \
  -o jsonpath='{.data.status}' | jq '.nodeGroups'
```

---

## 4. Troubleshooting

### 4.1 Pod Stuck in Pending

**Symptoms:** Pod status shows `Pending` indefinitely

**Diagnostic Commands:**

```bash
# Describe the pod
kubectl describe pod <pod-name> -n <namespace>

# Check events
kubectl get events --field-selector involvedObject.name=<pod-name> -n <namespace>

# Common causes and solutions:
```

| Cause | Diagnosis | Solution |
|-------|-----------|----------|
| Insufficient CPU | Events show "Insufficient cpu" | Scale nodes or reduce resource requests |
| Insufficient Memory | Events show "Insufficient memory" | Scale nodes or reduce resource requests |
| No matching node | Node selector/affinity rules | Review and adjust node constraints |
| Taints blocking | Events show "node(s) had taint" | Tolerate taint or remove from node |
| PVC pending | `kubectl get pvc` shows Pending | Check storage class, provisioner |
| Scheduling constraints | Anti-affinity rules too strict | Review pod affinity/anti-affinity |

**Resolution Steps:**

```bash
# Check resource requests vs available
echo "=== Node Resources ==="
kubectl describe nodes | grep -A 5 "Allocated resources"

echo "=== Pod Resource Requests ==="
kubectl get pod <pod-name> -n <namespace> -o json | jq '.spec.containers[].resources'

# Check for taints
kubectl get nodes -o custom-columns=NAME:.metadata.name,TAINTS:.spec.taints[*].effect

# Check storage
kubectl get pvc -n <namespace>
kubectl describe pvc <pvc-name> -n <namespace>

# Force schedule (debug only - use with caution)
kubectl patch pod <pod-name> -n <namespace> --type=merge \
  -p='{"spec":{"nodeName":"<specific-node-name>"}}'
```

### 4.2 Image Pull Errors

**Symptoms:** Pod status shows `ImagePullBackOff` or `ErrImagePull`

**Diagnostic Commands:**

```bash
# Describe the pod
kubectl describe pod <pod-name> -n <namespace>

# Check image pull events
kubectl get events --field-selector involvedObject.name=<pod-name> \
  -n <namespace> | grep -i pull

# View pod spec
kubectl get pod <pod-name> -n <namespace> -o jsonpath='{.spec.containers[*].image}'
```

| Error | Cause | Solution |
|-------|-------|----------|
| `ImagePullBackOff` | Image doesn't exist or wrong tag | Verify image name and tag |
| `ErrImagePull` | Registry authentication failed | Check imagePullSecrets |
| `Unauthorized` | No permission to pull | Verify registry credentials |
| `manifest unknown` | Tag doesn't exist | Use correct tag or `latest` |
| `name unknown` | Repository doesn't exist | Verify repository path |

**Resolution Steps:**

```bash
# Test image pull locally
docker pull <image>:<tag>

# Check imagePullSecrets
kubectl get pod <pod-name> -n <namespace> -o jsonpath='{.spec.imagePullSecrets}'

# Check secret content (base64 encoded)
kubectl get secret <secret-name> -n <namespace> -o jsonpath='{.data.\.dockerconfigjson}' | base64 -d

# Verify DOCR access
doctl registry login
doctl registry repository list-v2

# Re-create image pull secret
kubectl create secret docker-registry docr-registry \
  --docker-server=registry.digitalocean.com \
  --docker-username=<token> \
  --docker-password=<token> \
  --docker-email=<email> \
  -n <namespace> \
  --dry-run=client -o yaml | kubectl apply -f -
```

### 4.3 DNS Resolution Failures

**Symptoms:** Pods cannot resolve service names or external domains

**Diagnostic Commands:**

```bash
# Test DNS from within cluster
kubectl run -it --rm dns-debug --image=nicolaka/netshoot --restart=Never -- bash

# Inside the debug pod:
nslookup kubernetes.default
nslookup google.com
cat /etc/resolv.conf
dig @10.245.0.10 kubernetes.default.svc.cluster.local
```

| Symptom | Cause | Solution |
|---------|-------|----------|
| Internal names fail | CoreDNS not running | Check CoreDNS pods |
| External names fail | Upstream DNS issue | Check node DNS config |
| Intermittent failures | CoreDNS overloaded | Scale CoreDNS replicas |
| Specific domains fail | Domain-specific issue | Check domain/NS records |

**Resolution Steps:**

```bash
# Check CoreDNS pods
kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide

# Check CoreDNS logs
kubectl logs -n kube-system -l k8s-app=kube-dns --tail=50

# Check CoreDNS config
kubectl get configmap coredns -n kube-system -o yaml

# Check DNS service endpoints
kubectl get endpoints kube-dns -n kube-system

# Scale CoreDNS if needed
kubectl scale deployment coredns -n kube-system --replicas=4

# Check node DNS configuration
kubectl get configmap coredns -n kube-system -o yaml | grep forward

# Test node DNS
kubectl run -it --rm node-dns-test --image=nicolaka/netshoot --overrides='{"spec":{"hostNetwork":true}}' -- bash
```

### 4.4 Certificate Not Ready

**Symptoms:** Ingress shows no TLS, certificate in `Pending` or `False` state

**Diagnostic Commands:**

```bash
# Check certificate status
kubectl get certificates --all-namespaces
kubectl describe certificate <cert-name> -n <namespace>

# Check CertificateRequest
kubectl get certificaterequests --all-namespaces
kubectl describe certificaterequest <cr-name> -n <namespace>

# Check Order
kubectl get orders --all-namespaces
kubectl describe order <order-name> -n <namespace>

# Check Challenge
kubectl get challenges --all-namespaces
kubectl describe challenge <challenge-name> -n <namespace>

# Check cert-manager logs
kubectl logs -n cert-manager -l app.kubernetes.io/name=cert-manager --tail=100
```

| Status | Cause | Solution |
|--------|-------|----------|
| `Pending` | Challenge not yet processed | Wait or check cert-manager |
| `Failed` | Challenge failed (DNS/HTTP) | Check ingress/DNS config |
| `False` | Issuer error | Check ClusterIssuer status |
| Expired soon | Renewal failed | Manual renew or debug |

**Resolution Steps:**

```bash
# Check ClusterIssuer status
kubectl get clusterissuers
kubectl describe clusterissuer letsencrypt-prod

# Check ingress has correct annotations
kubectl get ingress <ingress-name> -n <namespace> -o yaml | grep -A 5 annotations

# Required annotations:
# cert-manager.io/cluster-issuer: letsencrypt-prod
# acme.cert-manager.io/http01-edit-in-place: "true"

# Force certificate renewal
kubectl delete secret <tls-secret-name> -n <namespace>
kubectl delete certificate <cert-name> -n <namespace>
# Re-create certificate or wait for automatic creation

# Check HTTP01 challenge endpoint
CHALLENGE_TOKEN=$(kubectl get challenges -n <namespace> -o jsonpath='{.items[0].spec.token}')
curl http://<domain>/.well-known/acme-challenge/$CHALLENGE_TOKEN

# Check DNS propagation
nslookup <domain>
dig <domain>
```

### 4.5 Node Not Ready

**Symptoms:** Node shows `NotReady` status

**Diagnostic Commands:**

```bash
# Check node details
kubectl describe node <node-name>

# Check node conditions
kubectl get node <node-name> -o json | jq '.status.conditions'

# Check kubelet status (requires node access)
doctl compute ssh <node-name>
systemctl status kubelet
journalctl -u kubelet -f
```

| Condition | Cause | Solution |
|-----------|-------|----------|
| `MemoryPressure` | Node OOM | Free memory or add nodes |
| `DiskPressure` | Disk full | Clean up images/logs or expand disk |
| `PIDPressure` | Too many processes | Identify and stop runaway processes |
| `NetworkUnavailable` | CNI issue | Check CNI pods |
| `Ready=False` | Kubelet stopped | Restart kubelet or recreate node |

**Resolution Steps:**

```bash
# Check node events
kubectl get events --field-selector involvedObject.name=<node-name>

# SSH to node for detailed inspection
doctl compute ssh <node-name>

# On the node:
# Check disk usage
df -h
# Check memory
free -h
# Check processes
ps aux | wc -l
# Check kubelet logs
journalctl -u kubelet -n 100 --no-pager

# If node is unrecoverable:
# 1. Cordon and drain
kubectl cordon <node-name>
kubectl drain <node-name> --ignore-daemonsets --force --delete-emptydir-data

# 2. Delete node from cluster (DOKS will replace it)
kubectl delete node <node-name>

# 3. DOKS will automatically create a replacement node
```

---

## 5. Emergency Procedures

### 5.1 Cluster Emergency Stop

```bash
# EMERGENCY: Stop all non-critical workloads

# Cordon all nodes
kubectl get nodes -o name | xargs kubectl cordon

# Delete all deployments except critical system
kubectl delete deployments --all -n default
kubectl delete deployments --all -n staging
kubectl delete deployments --all -n production

# Keep only:
# - kube-system
# - ingress-nginx
# - cert-manager
# - monitoring

# Scale HPA min replicas to 0
kubectl get hpa --all-namespaces -o yaml | \
  sed 's/minReplicas: [0-9]*/minReplicas: 0/g' | \
  kubectl apply -f -
```

### 5.2 Restore From Backup

```bash
# Using Velero

# List available backups
velero backup get

# Restore specific backup
velero restore create --from-backup <backup-name>

# Restore with include/exclude
velero restore create --from-backup <backup-name> \
  --include-namespaces production \
  --exclude-resources events

# Check restore status
velero restore get
velero restore describe <restore-name>
velero restore logs <restore-name>
```

### 5.3 Network Isolation

```bash
# Emergency network isolation

# Apply deny-all network policy
kubectl apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: emergency-deny-all
  namespace: <namespace>
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
EOF

# Allow only specific traffic
kubectl apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: emergency-allow-specific
  namespace: <namespace>
spec:
  podSelector:
    matchLabels:
      app: critical-service
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: kube-system
    ports:
    - protocol: TCP
      port: 8080
EOF
```

### 5.4 Incident Response Checklist

| Step | Action | Owner | Time |
|------|--------|-------|------|
| 1 | Acknowledge incident | On-call SRE | 0 min |
| 2 | Assess severity and scope | On-call SRE | 5 min |
| 3 | Notify stakeholders | On-call SRE | 10 min |
| 4 | Create incident channel | On-call SRE | 10 min |
| 5 | Attempt immediate mitigation | On-call SRE | 15 min |
| 6 | Escalate if needed | On-call SRE | 20 min |
| 7 | Document timeline | Incident Lead | Ongoing |
| 8 | Post-incident review | Team | 24-48h |

---

## 6. Escalation Matrix

### 6.1 Severity Levels

| Level | Description | Response Time | Channels |
|-------|-------------|---------------|----------|
| SEV 1 | Service down, data loss, security breach | 15 minutes | PagerDuty + Slack + Phone |
| SEV 2 | Major functionality impaired | 30 minutes | PagerDuty + Slack |
| SEV 3 | Minor functionality impaired | 2 hours | Slack |
| SEV 4 | Question, enhancement request | 1 business day | Jira/Email |

### 6.2 Contact Information

| Role | Primary | Secondary | Contact |
|------|---------|-----------|---------|
| SRE On-Call | | | PagerDuty Rotation |
| SRE Lead | [Name] | [Name] | [Phone/Slack] |
| Platform Lead | [Name] | [Name] | [Phone/Slack] |
| Engineering Manager | [Name] | [Name] | [Phone/Slack] |
| Security Officer | [Name] | [Name] | [Phone/Slack] |
| DigitalOcean Support | | | support@digitalocean.com |

### 6.3 Escalation Path

```
SRE On-Call (0-15 min)
    ↓ No resolution
SRE Lead (15-30 min)
    ↓ No resolution
Platform Lead + Engineering Manager (30-60 min)
    ↓ No resolution
CTO + All Hands Emergency
```

### 6.4 External Support

| Service | Contact | SLA | Escalation |
|---------|---------|-----|------------|
| DigitalOcean | Support ticket | 24h | Priority support available |
| Let's Encrypt | Community forum | N/A | Free service |
| Sentry | support@sentry.io | 4h | Business plan |
| Datadog | Support ticket | 1h | Enterprise plan |

---

## Appendix: Quick Command Reference

```bash
# === INFORMATION ===
kubectl cluster-info                          # Cluster endpoint
kubectl version                               # Client/server versions
kubectl get nodes -o wide                     # All nodes
kubectl top nodes                             # Node resource usage
kubectl top pods --all-namespaces             # Pod resource usage

# === POD OPERATIONS ===
kubectl get pods -n <namespace>               # List pods
kubectl describe pod <name> -n <namespace>    # Pod details
kubectl logs <name> -n <namespace> -f         # Stream logs
kubectl logs <name> -n <namespace> --tail=100 # Last 100 lines
kubectl exec -it <name> -n <namespace> -- sh  # Shell into pod
kubectl delete pod <name> -n <namespace>      # Delete pod
kubectl cp <namespace>/<pod>:/path ./local    # Copy from pod

# === NODE OPERATIONS ===
kubectl cordon <node>                         # Mark unschedulable
kubectl uncordon <node>                       # Mark schedulable
kubectl drain <node> --ignore-daemonsets      # Evict all pods
kubectl taint node <node> key=value:Effect    # Add taint
kubectl label node <node> key=value           # Add label

# === DEBUGGING ===
kubectl get events --sort-by=.lastTimestamp   # All events
kubectl get events -w                         # Watch events
kubectl run -it debug --image=nicolaka/netshoot  # Debug pod
kubectl auth can-i <verb> <resource>          # Check permissions

# === CERTIFICATE MANAGEMENT ===
kubectl get certificates --all-namespaces     # List certs
kubectl describe certificate <name>           # Cert details
kubectl get challenges --all-namespaces       # ACME challenges

# === SCALING ===
kubectl scale deployment <name> --replicas=5  # Manual scale
kubectl get hpa                               # List HPAs
kubectl rollout status deployment/<name>      # Watch rollout
kubectl rollout history deployment/<name>      # Rollout history
kubectl rollout undo deployment/<name>         # Rollback
```

---

*Document Version: 1.0*  
*Last Updated: 2026-02-27*  
*Classification: Internal - Operational*  
*Next Review: 2026-03-27*
