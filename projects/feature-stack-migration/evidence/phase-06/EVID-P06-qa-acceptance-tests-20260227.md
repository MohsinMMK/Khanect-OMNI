# Phase 06 QA Acceptance Test Procedures

> **Document ID:** EVID-P06-qa-acceptance-tests-20260227  
> **Phase:** 06 - DigitalOcean BLR1 Foundation  
> **Program:** Stack Migration for Khanect Omni Health  
> **Date:** 2026-02-27  
> **Classification:** Internal - Healthcare Infrastructure  
> **Author:** QA/Validation Engineer (Subagent 5)  

---

## Executive Summary

This document defines the comprehensive acceptance test procedures for the DigitalOcean BLR1 Foundation infrastructure. All tests must pass before Phase 06 can be declared complete and production-ready for healthcare workloads.

**Test Coverage Areas:**
1. Infrastructure Provisioning (Terraform)
2. Kubernetes Cluster Functionality
3. Namespace and RBAC Validation
4. Ingress Routing
5. TLS Certificate Issuance
6. Container Registry Operations
7. Network Policies
8. Identity/OIDC Authentication

---

## Test Environment Configuration

| Parameter | Staging | Production |
|-----------|---------|------------|
| **Region** | BLR1 | BLR1 |
| **Cluster Version** | 1.31.x-do.x | 1.31.x-do.x |
| **Node Pool** | 3x basic (2 vCPU/4GB) | 3x professional (4 vCPU/8GB) |
| **Terraform Version** | 1.10.x | 1.10.x |
| **kubectl Version** | 1.31.x | 1.31.x |
| **Test Date** | 2026-02-27 | 2026-02-27 |

---

## Category 1: Infrastructure Provisioning (Terraform)

### Test Case TERRAFORM-01: Terraform Initialization

**Objective:** Verify Terraform can initialize with remote state backend

**Preconditions:**
- DigitalOcean API token configured (`DIGITALOCEAN_TOKEN`)
- Terraform CLI v1.10+ installed
- State backend (DigitalOcean Spaces) accessible
- Environment variables configured

**Test Steps:**
```bash
# 1. Navigate to Terraform configuration directory
cd infrastructure/terraform/blr1

# 2. Initialize Terraform with backend
terraform init -backend-config="access_key=$SPACES_ACCESS_KEY" \
  -backend-config="secret_key=$SPACES_SECRET_KEY"

# 3. Verify provider plugins downloaded
terraform providers

# 4. Validate configuration syntax
terraform validate
```

**Expected Results:**
- Initialization completes without errors
- Backend configuration accepted
- Provider plugins downloaded (digitalocean, kubernetes, helm)
- Validation returns: `Success! The configuration is valid.`

**Pass Criteria:**
- [ ] `terraform init` exits with code 0
- [ ] State backend configured successfully
- [ ] All required providers resolved
- [ ] No validation warnings or errors

---

### Test Case TERRAFORM-02: Terraform Plan (Dry Run)

**Objective:** Verify Terraform plan produces expected resource changes

**Preconditions:**
- Terraform initialization complete (TERRAFORM-01 passed)
- Variables file configured for target environment

**Test Steps:**
```bash
# 1. Generate execution plan
terraform plan -var-file="environments/staging.tfvars" -out=tfplan

# 2. Review planned changes
terraform show -json tfplan | jq '.resource_changes[] | {type: .type, name: .name, actions: .change.actions}'

# 3. Verify no destructive changes for existing resources
terraform plan -detailed-exitcode -var-file="environments/staging.tfvars"
```

**Expected Results:**
- Plan generates successfully
- Resource counts match expected infrastructure
- No unexpected deletions for staging/production
- Exit code: 0 (no changes) or 2 (changes present)

**Pass Criteria:**
- [ ] Plan generates without errors
- [ ] Resource counts: VPC (1), Cluster (1), Node Pool (1+), Firewall rules (3+)
- [ ] No destructive changes to existing production resources
- [ ] Cost estimates available (if enabled)

---

### Test Case TERRAFORM-03: Terraform Apply (Provisioning)

**Objective:** Execute Terraform apply and verify resource creation

**Preconditions:**
- Terraform plan reviewed and approved (TERRAFORM-02 passed)
- Approval obtained for infrastructure changes

**Test Steps:**
```bash
# 1. Apply Terraform configuration
terraform apply -var-file="environments/staging.tfvars" -auto-approve

# 2. Capture apply output
timeout 1800 terraform apply -var-file="environments/staging.tfvars" -auto-approve 2>&1 | tee terraform-apply.log

# 3. Verify state file updated
terraform state list

# 4. Verify outputs populated
terraform output -json
```

**Expected Results:**
- All resources created successfully
- State file persisted to remote backend
- Outputs contain: cluster_id, cluster_endpoint, kubeconfig_path

**Pass Criteria:**
- [ ] Apply completes within 30 minutes
- [ ] All resources show "Creation complete"
- [ ] No errors in apply log
- [ ] State file updated with resource IDs
- [ ] Output values populated correctly

**Evidence Collection:**
- Screenshot: Terraform apply completion
- Log file: `terraform-apply.log`
- State file version (timestamp)

---

## Category 2: Kubernetes Cluster Functionality

### Test Case K8S-01: Node Join Verification

**Objective:** Verify all nodes successfully joined the cluster

**Preconditions:**
- Cluster provisioned via Terraform (TERRAFORM-03 passed)
- kubectl configured with cluster credentials

**Test Steps:**
```bash
# 1. Verify cluster connection
kubectl cluster-info

# 2. List all nodes with detailed info
kubectl get nodes -o wide

# 3. Check node conditions
kubectl get nodes -o json | jq '.items[].status.conditions'

# 4. Verify node labels
kubectl get nodes --show-labels

# 5. Check node resource capacity
kubectl describe nodes | grep -A 5 "Capacity"
```

**Expected Results:**
- All nodes in `Ready` state
- Kubernetes version 1.31.x on all nodes
- Internal/external IPs assigned
- Labels: `doks.digitalocean.com/node-id`, `doks.digitalocean.com/node-pool`

**Pass Criteria:**
- [ ] Expected node count matches configuration
- [ ] All nodes status: `Ready`
- [ ] No nodes in `NotReady`, `SchedulingDisabled`, or unknown state
- [ ] Node OS images current (Ubuntu 22.04 LTS)

**Evidence Collection:**
- Screenshot: `kubectl get nodes -o wide` output
- JSON export: `kubectl get nodes -o json > k8s-nodes.json`

---

### Test Case K8S-02: Pod Scheduling Validation

**Objective:** Verify pods can be scheduled and run successfully

**Preconditions:**
- Nodes are Ready (K8S-01 passed)
- Default namespace exists

**Test Steps:**
```bash
# 1. Create test deployment
cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: test-scheduling
spec:
  replicas: 3
  selector:
    matchLabels:
      app: test-scheduling
  template:
    metadata:
      labels:
        app: test-scheduling
    spec:
      containers:
      - name: nginx
        image: nginx:alpine
        resources:
          requests:
            memory: "64Mi"
            cpu: "100m"
          limits:
            memory: "128Mi"
            cpu: "200m"
EOF

# 2. Wait for pods to be ready
kubectl wait --for=condition=ready pod -l app=test-scheduling --timeout=120s

# 3. Verify pod distribution
kubectl get pods -o wide -l app=test-scheduling

# 4. Check pod resource usage
kubectl top pods -l app=test-scheduling

# 5. Cleanup
kubectl delete deployment test-scheduling
```

**Expected Results:**
- All 3 replicas scheduled successfully
- Pods distributed across nodes (anti-affinity check)
- Pods reach `Running` state

**Pass Criteria:**
- [ ] All replicas scheduled within 60 seconds
- [ ] Pods distributed across minimum 2 nodes
- [ ] No `Pending` pods due to resource constraints
- [ ] No `CrashLoopBackOff` or `Error` states
- [ ] Cleanup successful

---

### Test Case K8S-03: CoreDNS Functionality

**Objective:** Verify cluster DNS resolution works correctly

**Preconditions:**
- Cluster operational (K8S-01 passed)
- CoreDNS pods running in kube-system

**Test Steps:**
```bash
# 1. Verify CoreDNS pods running
kubectl get pods -n kube-system -l k8s-app=kube-dns

# 2. Run DNS lookup test
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: dns-test
spec:
  containers:
  - name: dns-test
    image: busybox:1.36
    command: ["sh", "-c", "nslookup kubernetes.default && sleep 3600"]
  restartPolicy: Never
EOF

# 3. Wait and check logs
kubectl wait --for=condition=ready pod dns-test --timeout=60s
kubectl logs dns-test

# 4. Test external DNS resolution
kubectl exec dns-test -- nslookup google.com

# 5. Cleanup
kubectl delete pod dns-test --force
```

**Expected Results:**
- CoreDNS pods running (2+ replicas)
- Internal DNS resolution successful (`kubernetes.default` resolves)
- External DNS resolution successful

**Pass Criteria:**
- [ ] CoreDNS pods in `Running` state
- [ ] Internal service DNS resolves correctly
- [ ] External DNS resolves correctly
- [ ] No DNS timeout errors

---

## Category 3: Namespace and RBAC Validation

### Test Case RBAC-01: Namespace Structure Verification

**Objective:** Verify all required namespaces created with proper labels

**Preconditions:**
- Kubernetes manifests applied via Terraform or kubectl

**Test Steps:**
```bash
# 1. List all namespaces
kubectl get namespaces

# 2. Verify required namespaces exist
kubectl get namespace platform supabase data apps-staging apps-production observability

# 3. Check namespace labels
kubectl get namespace platform -o json | jq '.metadata.labels'

# 4. Verify resource quotas defined
kubectl get resourcequota -n apps-staging
kubectl get resourcequota -n apps-production

# 5. Verify limit ranges
kubectl get limitrange -n apps-staging
kubectl get limitrange -n apps-production
```

**Expected Results:**
- All 6 namespaces exist: platform, supabase, data, apps-staging, apps-production, observability
- Namespaces have labels: `environment`, `app.kubernetes.io/part-of`, `compliance.khanect.io/phi-allowed`
- Resource quotas configured for non-platform namespaces

**Pass Criteria:**
- [ ] All required namespaces present
- [ ] Labels applied correctly
- [ ] Resource quotas active in apps-* namespaces
- [ ] Limit ranges configured

**Evidence Collection:**
- Export: `kubectl get namespaces -o yaml > k8s-namespaces.yaml`
- Export: `kubectl get resourcequota -A -o yaml > k8s-quotas.yaml`

---

### Test Case RBAC-02: Role-Based Access Control Validation

**Objective:** Verify RBAC policies enforce least-privilege access

**Preconditions:**
- Namespaces created (RBAC-01 passed)
- RBAC manifests applied

**Test Steps:**
```bash
# 1. List all roles and cluster roles
kubectl get roles -A
kubectl get clusterroles | grep khanect

# 2. List role bindings
kubectl get rolebindings -A
kubectl get clusterrolebindings | grep khanect

# 3. Verify service accounts
kubectl get serviceaccounts -n apps-staging
kubectl get serviceaccounts -n apps-production

# 4. Test RBAC - deployment-reader role
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ServiceAccount
metadata:
  name: test-reader
  namespace: apps-staging
EOF

# 5. Check what actions are permitted
kubectl auth can-i list pods --as=system:serviceaccount:apps-staging:test-reader -n apps-staging
kubectl auth can-i create pods --as=system:serviceaccount:apps-staging:test-reader -n apps-staging

# 6. Cleanup
kubectl delete serviceaccount test-reader -n apps-staging
```

**Expected Results:**
- Roles defined for: deployment-reader, deployment-editor, admin
- Service accounts per namespace with minimal permissions
- Cross-namespace access denied by default

**Pass Criteria:**
- [ ] No cluster-admin bindings for service accounts
- [ ] Service accounts namespace-scoped
- [ ] deployment-reader CAN list pods in own namespace
- [ ] deployment-reader CANNOT create pods (unless editor)
- [ ] Service accounts cannot access other namespaces

---

### Test Case RBAC-03: Service Account Token Security

**Objective:** Verify service account tokens are not mounted by default

**Preconditions:**
- Service accounts created

**Test Steps:**
```bash
# 1. Check default service account configuration
kubectl get serviceaccount default -n apps-staging -o yaml

# 2. Verify automountServiceAccountToken disabled
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: sa-token-test
  namespace: apps-staging
spec:
  automountServiceAccountToken: false
  containers:
  - name: test
    image: busybox:1.36
    command: ["sh", "-c", "ls -la /var/run/secrets/kubernetes.io/serviceaccount || echo 'No token mounted'"]
  restartPolicy: Never
EOF

# 3. Check if token mounted
kubectl logs sa-token-test -n apps-staging

# 4. Cleanup
kubectl delete pod sa-token-test -n apps-staging
```

**Pass Criteria:**
- [ ] Default service accounts have `automountServiceAccountToken: false`
- [ ] Pods can opt-out of token mounting
- [ ] No unnecessary tokens in running pods

---

## Category 4: Ingress Routing

### Test Case INGRESS-01: Ingress Controller Deployment

**Objective:** Verify NGINX/Traefik ingress controller is operational

**Preconditions:**
- Platform namespace exists
- Helm or kubectl ingress controller deployment complete

**Test Steps:**
```bash
# 1. Verify ingress controller pods
kubectl get pods -n platform -l app.kubernetes.io/name=ingress-nginx

# 2. Check ingress controller service
kubectl get svc -n platform ingress-nginx-controller

# 3. Verify external IP assigned
kubectl get svc -n platform ingress-nginx-controller -o jsonpath='{.status.loadBalancer.ingress[0].ip}'

# 4. Check ingress class
kubectl get ingressclass

# 5. Verify controller logs (no errors)
kubectl logs -n platform -l app.kubernetes.io/name=ingress-nginx --tail=50 | grep -i error || echo "No errors found"
```

**Expected Results:**
- Ingress controller pods running (2+ replicas recommended)
- LoadBalancer service with external IP
- IngressClass `nginx` defined
- No error logs

**Pass Criteria:**
- [ ] Controller pods in `Running` state
- [ ] External IP assigned from DigitalOcean
- [ ] IngressClass exists and is default
- [ ] Controller responding to health checks

---

### Test Case INGRESS-02: HTTP/HTTPS Reachability

**Objective:** Verify ingress routes traffic to backend services

**Preconditions:**
- Ingress controller operational (INGRESS-01 passed)
- Test service deployed

**Test Steps:**
```bash
# 1. Deploy test service with ingress
cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: httpbin
  namespace: apps-staging
spec:
  replicas: 1
  selector:
    matchLabels:
      app: httpbin
  template:
    metadata:
      labels:
        app: httpbin
    spec:
      containers:
      - name: httpbin
        image: kennethreitz/httpbin
        ports:
        - containerPort: 80
---
apiVersion: v1
kind: Service
metadata:
  name: httpbin
  namespace: apps-staging
spec:
  selector:
    app: httpbin
  ports:
  - port: 80
    targetPort: 80
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: httpbin-test
  namespace: apps-staging
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-staging"
spec:
  ingressClassName: nginx
  rules:
  - host: test.staging.khanect.health
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: httpbin
            port:
              number: 80
  tls:
  - hosts:
    - test.staging.khanect.health
    secretName: httpbin-tls
EOF

# 2. Wait for ingress to be ready
kubectl wait --for=condition=ready pod -l app=httpbin -n apps-staging --timeout=120s

# 3. Test HTTP reachability (will redirect to HTTPS)
curl -I -L --resolve test.staging.khanect.health:80:$(kubectl get svc -n platform ingress-nginx-controller -o jsonpath='{.status.loadBalancer.ingress[0].ip}') http://test.staging.khanect.health/get

# 4. Cleanup
kubectl delete ingress httpbin-test -n apps-staging
kubectl delete service httpbin -n apps-staging
kubectl delete deployment httpbin -n apps-staging
```

**Pass Criteria:**
- [ ] Ingress resource created successfully
- [ ] HTTP request returns 200 or 308 (redirect to HTTPS)
- [ ] Response time < 5 seconds
- [ ] Backend service receives traffic

---

## Category 5: TLS Certificate Issuance

### Test Case TLS-01: cert-manager Installation

**Objective:** Verify cert-manager is installed and operational

**Preconditions:**
- Platform namespace exists
- cert-manager deployed via Helm or kubectl

**Test Steps:**
```bash
# 1. Verify cert-manager pods
kubectl get pods -n platform -l app.kubernetes.io/name=cert-manager

# 2. Check cert-manager CRDs
kubectl get crd | grep cert-manager

# 3. Verify cluster issuers
kubectl get clusterissuer

# 4. Check cert-manager webhook
kubectl get validatingwebhookconfigurations | grep cert-manager

# 5. Verify CA injector
kubectl get pods -n platform -l app.kubernetes.io/component=ca-injector
```

**Expected Results:**
- cert-manager pods running (controller, webhook, ca-injector)
- CRDs installed: certificates, certificaterequests, issuers, clusterissuers, orders, challenges
- ClusterIssuer `letsencrypt-staging` and `letsencrypt-production` defined

**Pass Criteria:**
- [ ] All cert-manager pods in `Running` state
- [ ] All required CRDs present
- [ ] ClusterIssuers defined and ready
- [ ] Webhook configuration valid

---

### Test Case TLS-02: Let's Encrypt Certificate Issuance

**Objective:** Verify Let's Encrypt certificates can be issued successfully

**Preconditions:**
- cert-manager operational (TLS-01 passed)
- Ingress controller with external IP
- DNS configured for test domain

**Test Steps:**
```bash
# 1. Create test certificate resource
cat <<EOF | kubectl apply -f -
apiVersion: cert-manager.io/v1
kind: Certificate
metadata:
  name: test-cert
  namespace: apps-staging
spec:
  secretName: test-cert-tls
  issuerRef:
    name: letsencrypt-staging
    kind: ClusterIssuer
  dnsNames:
  - tls-test.staging.khanect.health
EOF

# 2. Monitor certificate status
kubectl get certificate -n apps-staging test-cert -w

# 3. Check certificate request
kubectl get certificaterequest -n apps-staging

# 4. Check order and challenge
kubectl get order -n apps-staging
kubectl get challenge -n apps-staging

# 5. Verify secret created
kubectl get secret test-cert-tls -n apps-staging

# 6. Inspect certificate
cert_info=$(kubectl get secret test-cert-tls -n apps-staging -o jsonpath='{.data.tls\.crt}' | base64 -d)
echo "$cert_info" | openssl x509 -noout -text | grep -A 2 "Subject:"
echo "$cert_info" | openssl x509 -noout -text | grep "Issuer:"
echo "$cert_info" | openssl x509 -noout -text | grep "Not After"

# 7. Cleanup
kubectl delete certificate test-cert -n apps-staging
kubectl delete secret test-cert-tls -n apps-staging
```

**Expected Results:**
- Certificate status transitions to `Ready: True`
- CertificateRequest created and approved
- Order and Challenge resources processed
- TLS secret created with certificate and key
- Certificate issued by Let's Encrypt staging CA

**Pass Criteria:**
- [ ] Certificate reaches `Ready` state within 5 minutes
- [ ] HTTP-01 or DNS-01 challenge succeeds
- [ ] TLS secret contains valid certificate
- [ ] Certificate chain complete
- [ ] Certificate expiry > 80 days

**Evidence Collection:**
- Screenshot: Certificate ready status
- Export: `kubectl get certificate -o yaml -n apps-staging test-cert > cert-evidence.yaml`

---

### Test Case TLS-03: TLS Configuration Security

**Objective:** Verify TLS configuration meets security standards

**Preconditions:**
- Certificate issued (TLS-02 passed)
- Test service accessible via HTTPS

**Test Steps:**
```bash
# 1. Test TLS version and cipher support
EXTERNAL_IP=$(kubectl get svc -n platform ingress-nginx-controller -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
nmap --script ssl-enum-ciphers -p 443 $EXTERNAL_IP

# 2. Test SSL configuration with testssl.sh (if available)
# testssl.sh https://tls-test.staging.khanect.health

# 3. Verify HSTS header (if enabled)
curl -I --resolve tls-test.staging.khanect.health:443:$EXTERNAL_IP https://tls-test.staging.khanect.health/ 2>/dev/null | grep -i strict-transport-security

# 4. Check certificate transparency
kubectl get secret test-cert-tls -n apps-staging -o jsonpath='{.data.tls\.crt}' | base64 -d | openssl x509 -noout -text | grep -i "ct precertificate"
```

**Pass Criteria:**
- [ ] TLS 1.2 and 1.3 supported; TLS 1.0/1.1 disabled
- [ ] Weak ciphers (RC4, 3DES) disabled
- [ ] HSTS header present on HTTPS responses
- [ ] Certificate includes transparency information

---

## Category 6: Container Registry Operations

### Test Case REGISTRY-01: DigitalOcean Container Registry Access

**Objective:** Verify DigitalOcean Container Registry is accessible

**Preconditions:**
- Registry provisioned via Terraform
- doctl CLI configured with API token
- Docker installed locally

**Test Steps:**
```bash
# 1. Verify registry exists
REGISTRY_NAME=$(terraform output -raw registry_name)
doctl registry get $REGISTRY_NAME

# 2. Get registry endpoint
REGISTRY_ENDPOINT=$(terraform output -raw registry_endpoint)
echo "Registry Endpoint: $REGISTRY_ENDPOINT"

# 3. Login to registry
doctl registry login

# 4. Verify docker credentials
cat ~/.docker/config.json | grep -o '"registry.digitalocean.com[^"]*"'

# 5. List repositories (may be empty)
doctl registry repository list || echo "No repositories yet (expected)"
```

**Expected Results:**
- Registry details returned
- Docker login succeeds
- Credentials stored in docker config

**Pass Criteria:**
- [ ] Registry accessible via doctl
- [ ] Docker login succeeds
- [ ] No authentication errors
- [ ] Registry endpoint responds

---

### Test Case REGISTRY-02: Image Push and Pull Operations

**Objective:** Verify images can be pushed to and pulled from registry

**Preconditions:**
- Registry access verified (REGISTRY-01 passed)
- Docker daemon running

**Test Steps:**
```bash
# 1. Build test image
cat > Dockerfile.test << 'DOCKEREOF'
FROM alpine:3.19
RUN echo "Khanect Registry Test" > /test.txt
CMD ["cat", "/test.txt"]
DOCKEREOF

docker build -f Dockerfile.test -t registry.digitalocean.com/$REGISTRY_NAME/test-image:v1.0 .

# 2. Push test image
docker push registry.digitalocean.com/$REGISTRY_NAME/test-image:v1.0

# 3. Verify repository created
doctl registry repository list-v2

# 4. Pull image (simulate fresh pull)
docker rmi registry.digitalocean.com/$REGISTRY_NAME/test-image:v1.0
docker pull registry.digitalocean.com/$REGISTRY_NAME/test-image:v1.0

# 5. Run pulled image
docker run --rm registry.digitalocean.com/$REGISTRY_NAME/test-image:v1.0

# 6. Cleanup
docker rmi registry.digitalocean.com/$REGISTRY_NAME/test-image:v1.0
rm Dockerfile.test
doctl registry repository delete-manifest test-image v1.0 --force || true
```

**Expected Results:**
- Image builds successfully
- Push completes without errors
- Repository visible in registry
- Pull succeeds and image runs

**Pass Criteria:**
- [ ] Image push completes within 60 seconds
- [ ] Repository created in registry
- [ ] Image pull successful from clean state
- [ ] Container runs and produces expected output
- [ ] Image size preserved correctly

---

### Test Case REGISTRY-03: Kubernetes Image Pull

**Objective:** Verify Kubernetes can pull images from DigitalOcean Registry

**Preconditions:**
- Image pushed to registry (REGISTRY-02 passed)
- Registry credentials configured in Kubernetes
- Service account with image pull secrets

**Test Steps:**
```bash
# 1. Create registry credentials secret
# (This would be created by Terraform or manually)
kubectl get secret registry-credentials -n apps-staging

# 2. Deploy pod using registry image
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: registry-pull-test
  namespace: apps-staging
spec:
  imagePullSecrets:
  - name: registry-credentials
  containers:
  - name: test
    image: registry.digitalocean.com/$REGISTRY_NAME/test-image:v1.0
    command: ["sh", "-c", "cat /test.txt && sleep 10"]
  restartPolicy: Never
EOF

# 3. Verify pod starts
kubectl wait --for=condition=ready pod registry-pull-test -n apps-staging --timeout=120s

# 4. Check logs
kubectl logs registry-pull-test -n apps-staging

# 5. Cleanup
kubectl delete pod registry-pull-test -n apps-staging
```

**Pass Criteria:**
- [ ] Pod scheduled successfully
- [ ] Image pulled from private registry
- [ ] Container starts and runs
- [ ] No ImagePullBackOff errors
- [ ] ImagePullSecrets properly referenced

---

## Category 7: Network Policies

### Test Case NETPOL-01: Default-Deny Network Policy

**Objective:** Verify default-deny network policies are active

**Preconditions:**
- Network policies applied via Terraform or kubectl
- Test pods deployed in different namespaces

**Test Steps:**
```bash
# 1. Verify default-deny policies exist
kubectl get networkpolicy -n apps-staging
kubectl get networkpolicy -n apps-production

# 2. Check policy details
kubectl get networkpolicy default-deny-all -n apps-staging -o yaml

# 3. Deploy test pods in same and different namespaces
# Pod in apps-staging
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: client-pod
  namespace: apps-staging
  labels:
    app: client
spec:
  containers:
  - name: client
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
EOF

# Pod in platform namespace
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: server-pod
  namespace: platform
  labels:
    app: server
spec:
  containers:
  - name: server
    image: nginx:alpine
    ports:
    - containerPort: 80
EOF

kubectl wait --for=condition=ready pod client-pod -n apps-staging --timeout=60s
kubectl wait --for=condition=ready pod server-pod -n platform --timeout=60s

# 4. Test connectivity (should fail due to default-deny)
kubectl exec client-pod -n apps-staging -- wget -O- --timeout=5 http://$(kubectl get pod server-pod -n platform -o jsonpath='{.status.podIP}') 2>&1 || echo "Connection blocked as expected"

# 5. Cleanup
kubectl delete pod client-pod -n apps-staging
kubectl delete pod server-pod -n platform
```

**Expected Results:**
- Default-deny network policies exist in apps-staging and apps-production
- Cross-namespace traffic blocked by default
- Intra-namespace traffic blocked without explicit allow policies

**Pass Criteria:**
- [ ] Default-deny policies present in all app namespaces
- [ ] Policies block ingress and egress by default
- [ ] Cross-pod connectivity denied without explicit rules
- [ ] Policy selectors correctly target pods

---

### Test Case NETPOL-02: Explicit Allow Policy Functionality

**Objective:** Verify explicit allow policies permit intended traffic

**Preconditions:**
- Default-deny policies active (NETPOL-01 passed)
- Allow policies defined for specific traffic patterns

**Test Steps:**
```bash
# 1. Verify allow policies exist
kubectl get networkpolicy -n apps-staging -l policy-type=allow

# 2. Deploy test pods with labels
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: frontend
  namespace: apps-staging
  labels:
    app: frontend
    tier: web
spec:
  containers:
  - name: frontend
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
---
apiVersion: v1
kind: Pod
metadata:
  name: backend
  namespace: apps-staging
  labels:
    app: backend
    tier: api
spec:
  containers:
  - name: backend
    image: nginx:alpine
    ports:
    - containerPort: 80
EOF

kubectl wait --for=condition=ready pod frontend -n apps-staging --timeout=60s
kubectl wait --for=condition=ready pod backend -n apps-staging --timeout=60s

# 3. Apply allow policy (if not already applied)
cat <<EOF | kubectl apply -f -
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-frontend-to-backend
  namespace: apps-staging
spec:
  podSelector:
    matchLabels:
      app: backend
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 80
EOF

# 4. Test allowed connectivity
kubectl exec frontend -n apps-staging -- wget -O- --timeout=5 http://$(kubectl get pod backend -n apps-staging -o jsonpath='{.status.podIP}') 2>&1 | head -5

# 5. Test blocked connectivity (different port)
kubectl exec frontend -n apps-staging -- nc -zv $(kubectl get pod backend -n apps-staging -o jsonpath='{.status.podIP}') 443 2>&1 || echo "Port 443 blocked as expected"

# 6. Cleanup
kubectl delete pod frontend backend -n apps-staging
kubectl delete networkpolicy allow-frontend-to-backend -n apps-staging
```

**Pass Criteria:**
- [ ] Allow policy permits traffic matching rules
- [ ] Non-matching traffic still blocked
- [ ] Policy correctly isolates by label selectors
- [ ] Port restrictions enforced

---

## Category 8: Identity/OIDC Authentication

### Test Case OIDC-01: GitHub Actions OIDC Trust Configuration

**Objective:** Verify OIDC trust between GitHub Actions and DigitalOcean

**Preconditions:**
- OIDC provider configured in DigitalOcean
- GitHub repository configured for OIDC

**Test Steps:**
```bash
# 1. Verify OIDC configuration in DigitalOcean
# (This would be configured via doctl or DigitalOcean console)
doctl account get

# 2. Check for OIDC trust policies (if available via API)
# Note: DigitalOcean doesn't expose OIDC via CLI; verify in console

# 3. Verify Kubernetes OIDC configuration
kubectl get configmap -n kube-system extension-apiserver-authentication -o yaml | grep -i oidc || echo "OIDC configmap not found (expected for managed k8s)"

# 4. Review GitHub Actions workflow OIDC usage
# This is validated through actual workflow execution
```

**Pass Criteria:**
- [ ] OIDC trust configured between GitHub and DigitalOcean
- [ ] No long-lived credentials stored in GitHub secrets
- [ ] Workflow can authenticate via OIDC token
- [ ] Token exchange succeeds

---

### Test Case OIDC-02: Workload Identity Verification

**Objective:** Verify Kubernetes workload identity integration

**Preconditions:**
- Service accounts configured for workload identity
- Identity provider trust established

**Test Steps:**
```bash
# 1. Verify service account annotations for workload identity
kubectl get serviceaccount -n apps-staging -o yaml | grep -A 5 annotations

# 2. Check for IRSA/Workload Identity equivalent
# DigitalOcean doesn't have native IRSA, verify external identity provider

# 3. Verify pod identity (if external provider used)
# Example: Check for projected service account tokens
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Pod
metadata:
  name: identity-test
  namespace: apps-staging
spec:
  serviceAccountName: deployment-sa
  containers:
  - name: test
    image: busybox:1.36
    command: ["sh", "-c", "cat /var/run/secrets/kubernetes.io/serviceaccount/token | head -c 100 && echo '...'; sleep 600"]
    volumeMounts:
    - name: token
      mountPath: /var/run/secrets/kubernetes.io/serviceaccount
  volumes:
  - name: token
    projected:
      sources:
      - serviceAccountToken:
          path: token
          expirationSeconds: 3600
          audience: https://api.digitalocean.com
  restartPolicy: Never
EOF

kubectl wait --for=condition=ready pod identity-test -n apps-staging --timeout=60s
kubectl logs identity-test -n apps-staging

# 4. Cleanup
kubectl delete pod identity-test -n apps-staging
```

**Pass Criteria:**
- [ ] Service accounts properly annotated
- [ ] Projected tokens have appropriate audience
- [ ] Token expiration configured
- [ ] No static credentials mounted

---

## Test Execution Summary

### Test Results Matrix

| Test ID | Category | Description | Status | Duration | Evidence |
|---------|----------|-------------|--------|----------|----------|
| TERRAFORM-01 | Infrastructure | Terraform Initialization | ⬜ | - | - |
| TERRAFORM-02 | Infrastructure | Terraform Plan | ⬜ | - | - |
| TERRAFORM-03 | Infrastructure | Terraform Apply | ⬜ | - | - |
| K8S-01 | Cluster | Node Join Verification | ⬜ | - | - |
| K8S-02 | Cluster | Pod Scheduling | ⬜ | - | - |
| K8S-03 | Cluster | CoreDNS Functionality | ⬜ | - | - |
| RBAC-01 | Security | Namespace Structure | ⬜ | - | - |
| RBAC-02 | Security | RBAC Validation | ⬜ | - | - |
| RBAC-03 | Security | Service Account Token Security | ⬜ | - | - |
| INGRESS-01 | Networking | Ingress Controller | ⬜ | - | - |
| INGRESS-02 | Networking | HTTP/HTTPS Reachability | ⬜ | - | - |
| TLS-01 | Security | cert-manager Installation | ⬜ | - | - |
| TLS-02 | Security | Certificate Issuance | ⬜ | - | - |
| TLS-03 | Security | TLS Configuration | ⬜ | - | - |
| REGISTRY-01 | Registry | Registry Access | ⬜ | - | - |
| REGISTRY-02 | Registry | Image Push/Pull | ⬜ | - | - |
| REGISTRY-03 | Registry | K8s Image Pull | ⬜ | - | - |
| NETPOL-01 | Security | Default-Deny Policy | ⬜ | - | - |
| NETPOL-02 | Security | Allow Policy | ⬜ | - | - |
| OIDC-01 | Identity | GitHub Actions OIDC | ⬜ | - | - |
| OIDC-02 | Identity | Workload Identity | ⬜ | - | - |

### Critical Path Tests

The following tests must ALL pass for phase closure:

1. **TERRAFORM-03** - Infrastructure provisioned
2. **K8S-01** - Cluster nodes healthy
3. **RBAC-01** - Namespaces configured
4. **INGRESS-01** - Ingress controller operational
5. **TLS-02** - TLS certificates issuing
6. **REGISTRY-02** - Registry functional
7. **NETPOL-01** - Network isolation active

---

## Evidence Package

All test execution evidence must be collected and stored:

| Evidence Type | Location | Retention |
|---------------|----------|-----------|
| Terraform logs | `evidence/phase-06/terraform-*.log` | 7 years |
| kubectl outputs | `evidence/phase-06/k8s-*.json/yaml` | 7 years |
| Certificate exports | `evidence/phase-06/certs-*.yaml` | 7 years |
| Screenshots | `evidence/phase-06/screenshots/` | 7 years |
| Test results JSON | `EVID-P06-qa-validation-results-20260227.json` | 7 years |

---

## Sign-off

**Test Engineer:** _________________________ Date: _____________

**QA Lead:** _______________________________ Date: _____________

**Security Reviewer:** _____________________ Date: _____________

**Comments:**

---

*Document Version: 1.0*  
*Last Updated: 2026-02-27*  
*Next Review: Upon Phase 06 Closure*
