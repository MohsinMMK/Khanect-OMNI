# EVID-P06-terraform-backend-config-20260227.md
# Terraform Remote State Backend Configuration
# Phase 06: BLR1 Foundation - Infrastructure/Terraform Specialist

---

## Table of Contents

1. [Overview](#overview)
2. [Backend Architecture](#backend-architecture)
3. [DigitalOcean Spaces Setup](#digitalocean-spaces-setup)
4. [State Locking Configuration](#state-locking-configuration)
5. [Environment Separation](#environment-separation)
6. [Terraform CLI Usage](#terraform-cli-usage)
7. [CI/CD Integration](#cicd-integration)
8. [Security Considerations](#security-considerations)
9. [Troubleshooting](#troubleshooting)

---

## Overview

This document describes the Terraform remote state backend configuration for the Khanect Omni Health infrastructure deployment on DigitalOcean. The backend uses DigitalOcean Spaces (S3-compatible object storage) for state storage and DynamoDB-compatible locking for state locking.

### Goals

- **State Persistence**: Store Terraform state remotely to prevent loss
- **State Locking**: Prevent concurrent modifications to infrastructure
- **Environment Isolation**: Separate state for staging and production
- **Team Collaboration**: Enable multiple engineers to work safely
- **Audit Trail**: Version state files for change tracking

---

## Backend Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Terraform Backend                            │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────────┐      ┌─────────────────────────────────┐  │
│  │   DigitalOcean      │      │     State Files (Spaces)        │  │
│  │   Spaces Bucket     │──────▶  • phase-06/network/terraform.tfstate    │  │
│  │   (blr1 region)     │      │  • phase-06/doks/terraform.tfstate         │  │
│  │                     │      │  • phase-06/ingress/terraform.tfstate      │  │
│  │  Bucket: khanect-   │      │  • phase-06/registry/terraform.tfstate     │  │
│  │  terraform-state    │      │                                │  │
│  └─────────────────────┘      └─────────────────────────────────┘  │
│           │                                                         │
│           │                                                         │
│           ▼                                                         │
│  ┌─────────────────────┐                                            │
│  │   State Locking     │                                            │
│  │   (Consul/DynamoDB  │                                            │
│  │   compatible)       │                                            │
│  │                     │                                            │
│  │  • Prevents         │                                            │
│  │    concurrent edits │                                            │
│  │  • Automatic unlock │                                            │
│  │    on failure       │                                            │
│  └─────────────────────┘                                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## DigitalOcean Spaces Setup

### 1. Create Spaces Bucket

```bash
# Using doctl CLI
doctl spaces create khanect-terraform-state \
  --region blr1 \
  --acl private

# Get bucket credentials
doctl spaces keys list
```

### 2. Configure Bucket Lifecycle

```bash
# Enable versioning for state history
doctl spaces api put-bucket-versioning \
  --bucket khanect-terraform-state \
  --versioning-configuration Status=Enabled

# Set lifecycle policy for old versions
cat > lifecycle-policy.xml <<EOF
<LifecycleConfiguration>
  <Rule>
    <ID>DeleteOldStateVersions</ID>
    <Status>Enabled</Status>
    <NoncurrentVersionExpiration>
      <NoncurrentDays>30</NoncurrentDays>
    </NoncurrentVersionExpiration>
  </Rule>
</LifecycleConfiguration>
EOF

doctl spaces api put-bucket-lifecycle \
  --bucket khanect-terraform-state \
  --lifecycle-configuration file://lifecycle-policy.xml
```

### 3. Backend Configuration File

Create `backend.tf` in each module directory:

```hcl
# backend.tf
terraform {
  backend "s3" {
    # DigitalOcean Spaces endpoint
    endpoint = "https://blr1.digitaloceanspaces.com"
    
    # Bucket and key configuration
    bucket = "khanect-terraform-state"
    key    = "phase-06/network/terraform.tfstate"
    
    # DO Spaces uses region "us-east-1" for S3 API compatibility
    region = "us-east-1"
    
    # Required for non-AWS S3-compatible storage
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    
    # State locking (using DynamoDB-compatible store)
    # For DO, use a PostgreSQL backend or Consul
    # Alternatively, use local locking with .terraform.lock.hcl
  }
}
```

### 4. Environment-Specific Backend Configs

```bash
# backend-staging.conf
bucket       = "khanect-terraform-state"
key          = "phase-06/staging/network/terraform.tfstate"
region       = "us-east-1"
endpoint     = "https://blr1.digitaloceanspaces.com"

# backend-production.conf  
bucket       = "khanect-terraform-state"
key          = "phase-06/production/network/terraform.tfstate"
region       = "us-east-1"
endpoint     = "https://blr1.digitaloceanspaces.com"
```

---

## State Locking Configuration

DigitalOcean Spaces doesn't natively support DynamoDB-style locking. Here are the recommended approaches:

### Option 1: PostgreSQL State Locking (Recommended)

```hcl
# backend.tf with PostgreSQL locking
data "terraform_remote_state" "lock_db" {
  backend = "pg"
  config = {
    conn_str = "postgres://terraform:password@db.ondigitalocean.com:25060/terraform_locks"
  }
}
```

### Option 2: Terraform Cloud Backend

```hcl
# backend.tf
terraform {
  cloud {
    organization = "khanect"
    
    workspaces {
      name = "khanect-omni-${var.environment}"
    }
  }
}
```

### Option 3: HTTP Backend with Custom Lock Server

```hcl
# backend.tf
terraform {
  backend "http" {
    address        = "https://terraform-lock.khanect.io/state/phase-06"
    lock_address   = "https://terraform-lock.khanect.io/state/phase-06/lock"
    unlock_address = "https://terraform-lock.khanect.io/state/phase-06/lock"
    
    username = "terraform"
    password = "${var.backend_password}"
  }
}
```

### Option 4: S3 Backend with DynamoDB-compatible Store

If using AWS-compatible locking with a service like ScyllaDB or CockroachDB:

```hcl
terraform {
  backend "s3" {
    bucket         = "khanect-terraform-state"
    key            = "phase-06/network/terraform.tfstate"
    region         = "us-east-1"
    endpoint       = "https://blr1.digitaloceanspaces.com"
    
    # Locking via DynamoDB-compatible store
    dynamodb_table = "terraform-locks"
    
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
  }
}
```

---

## Environment Separation

### Directory Structure

```
projects/feature-stack-migration/
└── terraform/
    ├── modules/
    │   ├── network/
    │   ├── doks/
    │   ├── ingress/
    │   └── registry/
    │
    └── environments/
        ├── staging/
        │   ├── backend.tf
        │   ├── main.tf
        │   ├── variables.tf
        │   ├── terraform.tfvars
        │   └── outputs.tf
        │
        └── production/
            ├── backend.tf
            ├── main.tf
            ├── variables.tf
            ├── terraform.tfvars
            └── outputs.tf
```

### Staging Environment Configuration

```hcl
# environments/staging/backend.tf
terraform {
  required_version = ">= 1.6.0"
  
  backend "s3" {
    bucket   = "khanect-terraform-state"
    key      = "phase-06/staging/terraform.tfstate"
    region   = "us-east-1"
    endpoint = "https://blr1.digitaloceanspaces.com"
    
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    
    # Use environment variables for credentials:
    # AWS_ACCESS_KEY_ID     = DigitalOcean Spaces Key
    # AWS_SECRET_ACCESS_KEY = DigitalOcean Spaces Secret
  }
}
```

```hcl
# environments/staging/main.tf
module "network" {
  source = "../../modules/network"
  
  environment = "staging"
  region      = "blr1"
  
  # Staging-specific configuration
  enable_bastion = false
  enable_vpc_flow_logs = false
}

module "doks" {
  source = "../../modules/doks"
  
  environment = "staging"
  region      = "blr1"
  vpc_uuid    = module.network.vpc_id
  
  # Staging node pool
  staging_node_pool = {
    name       = "staging-pool"
    size       = "s-2vcpu-4gb"
    node_count = 2
    auto_scale = true
    min_nodes  = 2
    max_nodes  = 4
    tags       = ["staging"]
    labels     = { environment = "staging" }
  }
}

module "ingress" {
  source = "../../modules/ingress"
  
  environment            = "staging"
  cluster_endpoint       = module.doks.cluster_endpoint
  cluster_token          = module.doks.kubeconfig_token
  cluster_ca_certificate = module.doks.kubeconfig_cluster_ca_certificate
  
  domain_name = "khanect.io"
  letsencrypt_email = "devops-staging@khanect.io"
}

module "registry" {
  source = "../../modules/registry"
  
  environment       = "staging"
  region            = "blr1"
  subscription_tier = "basic"
  
  # Staging repositories
  repositories = [
    { name = "web", description = "Web application" },
    { name = "api", description = "API services" },
  ]
}
```

```hcl
# environments/staging/terraform.tfvars
# Environment-specific variable values
environment = "staging"
region      = "blr1"

# Cost tracking
cost_center  = "platform-staging"
project_name = "khanect-omni-health"

# Notification email
letsencrypt_email = "devops-staging@khanect.io"
```

### Production Environment Configuration

```hcl
# environments/production/backend.tf
terraform {
  required_version = ">= 1.6.0"
  
  backend "s3" {
    bucket   = "khanect-terraform-state"
    key      = "phase-06/production/terraform.tfstate"
    region   = "us-east-1"
    endpoint = "https://blr1.digitaloceanspaces.com"
    
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
  }
  
  # Prevent accidental destruction in production
  # Add lifecycle hooks in resources
}
```

```hcl
# environments/production/main.tf
module "network" {
  source = "../../modules/network"
  
  environment = "production"
  region      = "blr1"
  
  # Production features
  enable_bastion       = true
  enable_vpc_flow_logs = true
  ssh_key_ids          = var.production_ssh_key_ids
  allowed_admin_cidrs  = var.production_admin_cidrs
}

module "doks" {
  source = "../../modules/doks"
  
  environment = "production"
  region      = "blr1"
  vpc_uuid    = module.network.vpc_id
  
  # Production configuration
  high_availability = true
  k8s_version       = "1.29.1-do.0"
  
  production_node_pool = {
    name       = "production-pool"
    size       = "s-4vcpu-8gb"
    node_count = 3
    auto_scale = true
    min_nodes  = 3
    max_nodes  = 10
    tags       = ["production"]
    labels     = { environment = "production" }
  }
}

module "ingress" {
  source = "../../modules/ingress"
  
  environment            = "production"
  cluster_endpoint       = module.doks.cluster_endpoint
  cluster_token          = module.doks.kubeconfig_token
  cluster_ca_certificate = module.doks.kubeconfig_cluster_ca_certificate
  
  domain_name     = "khanect.io"
  subdomain_prefix = null  # Use production.khanect.io
  letsencrypt_email = "devops@khanect.io"
  
  # Production ingress settings
  nginx_replica_count = 3
  nginx_resources = {
    requests = { cpu = "200m", memory = "256Mi" }
    limits   = { cpu = "2000m", memory = "1Gi" }
  }
  
  enable_wildcard_cert = true
}

module "registry" {
  source = "../../modules/registry"
  
  environment       = "production"
  region            = "blr1"
  subscription_tier = "professional"
  
  # Full repository set
  repositories = [
    { name = "web", description = "Next.js web application" },
    { name = "mobile-patient", description = "Patient mobile app" },
    { name = "mobile-staff", description = "Staff mobile app" },
    { name = "api", description = "API services" },
    { name = "shared", description = "Shared libraries" },
  ]
  
  # Production GC policy
  gc_keep_recent = 20
  gc_keep_days   = 14
  
  # Integrate with cluster
  create_registry_credentials_secret = true
  cluster_endpoint                   = module.doks.cluster_endpoint
  cluster_token                      = module.doks.kubeconfig_token
  cluster_ca_certificate             = module.doks.kubeconfig_cluster_ca_certificate
}
```

---

## Terraform CLI Usage

### Initial Setup

```bash
# 1. Install Terraform (v1.6.0+)
terraform --version

# 2. Configure DigitalOcean credentials
export DIGITALOCEAN_TOKEN="dop_v1_xxxxxxxxxxxxxxxxxxxx"

# 3. Configure Spaces credentials (for S3 backend)
export AWS_ACCESS_KEY_ID="$DIGITALOCEAN_SPACES_KEY"
export AWS_SECRET_ACCESS_KEY="$DIGITALOCEAN_SPACES_SECRET"

# 4. Verify doctl is configured
doctl auth init
doctl account get
```

### Initialize Backend

```bash
# Navigate to environment directory
cd projects/feature-stack-migration/terraform/environments/staging

# Initialize with backend configuration
terraform init \
  -backend-config="bucket=khanect-terraform-state" \
  -backend-config="key=phase-06/staging/terraform.tfstate" \
  -backend-config="region=us-east-1" \
  -backend-config="endpoint=https://blr1.digitaloceanspaces.com"

# Or use backend config file
terraform init -backend-config=backend.conf
```

### Standard Workflow

```bash
# Format code
terraform fmt -recursive

# Validate configuration
terraform validate

# Plan changes
terraform plan -out=tfplan

# Apply changes
terraform apply tfplan

# Or plan and apply in one command
terraform apply

# Destroy (use with caution!)
terraform destroy
```

### Environment-Specific Commands

```bash
# Switch to staging
export TF_WORKSPACE=staging
terraform workspace select staging || terraform workspace new staging
terraform plan -var-file=staging.tfvars

# Switch to production (requires additional confirmation)
export TF_WORKSPACE=production
cd ../production
terraform plan -var-file=production.tfvars
```

### State Management

```bash
# View state
terraform state list

# Show specific resource
terraform state show 'module.doks.digitalocean_kubernetes_cluster.main'

# Pull state to local file
terraform state pull > terraform.tfstate.backup

# Import existing resources
terraform import 'module.network.digitalocean_vpc.main' <vpc-uuid>

# Move resources between modules
terraform state mv 'module.old.module.vpc' 'module.new.module.vpc'

# Remove resource from state (doesn't destroy!)
terraform state rm 'module.doks.kubernetes_namespace.test'
```

### Workspace Management

```bash
# List workspaces
terraform workspace list

# Create new workspace
terraform workspace new development

# Select workspace
terraform workspace select staging

# Show current workspace
terraform workspace show

# Delete workspace
terraform workspace delete development
```

---

## CI/CD Integration

### GitHub Actions Workflow

```yaml
# .github/workflows/terraform.yml
name: Terraform

on:
  push:
    branches: [main]
    paths:
      - 'projects/feature-stack-migration/terraform/**'
  pull_request:
    paths:
      - 'projects/feature-stack-migration/terraform/**'

env:
  TF_VERSION: "1.6.0"
  DO_REGION: "blr1"

jobs:
  # Staging deployment
  deploy-staging:
    runs-on: ubuntu-latest
    environment: staging
    defaults:
      run:
        working-directory: projects/feature-stack-migration/terraform/environments/staging
    
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: ${{ env.TF_VERSION }}

      - name: Configure doctl
        uses: digitalocean/action-doctl@v2
        with:
          token: ${{ secrets.DIGITALOCEAN_TOKEN }}

      - name: Terraform Format Check
        run: terraform fmt -check -recursive

      - name: Terraform Init
        run: terraform init
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.SPACES_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.SPACES_SECRET_ACCESS_KEY }}

      - name: Terraform Validate
        run: terraform validate

      - name: Terraform Plan
        run: terraform plan -input=false
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.SPACES_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.SPACES_SECRET_ACCESS_KEY }}
          TF_VAR_do_api_token: ${{ secrets.DIGITALOCEAN_TOKEN }}

      - name: Terraform Apply
        if: github.ref == 'refs/heads/main'
        run: terraform apply -auto-approve -input=false
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.SPACES_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.SPACES_SECRET_ACCESS_KEY }}
          TF_VAR_do_api_token: ${{ secrets.DIGITALOCEAN_TOKEN }}

  # Production deployment (requires approval)
  deploy-production:
    runs-on: ubuntu-latest
    environment: production  # Requires manual approval
    needs: deploy-staging
    defaults:
      run:
        working-directory: projects/feature-stack-migration/terraform/environments/production
    
    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Terraform
        uses: hashicorp/setup-terraform@v3
        with:
          terraform_version: ${{ env.TF_VERSION }}

      - name: Configure doctl
        uses: digitalocean/action-doctl@v2
        with:
          token: ${{ secrets.DIGITALOCEAN_TOKEN }}

      - name: Terraform Init
        run: terraform init
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.SPACES_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.SPACES_SECRET_ACCESS_KEY }}

      - name: Terraform Plan
        run: terraform plan -input=false
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.SPACES_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.SPACES_SECRET_ACCESS_KEY }}
          TF_VAR_do_api_token: ${{ secrets.DIGITALOCEAN_TOKEN }}

      - name: Terraform Apply
        run: terraform apply -auto-approve -input=false
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.SPACES_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.SPACES_SECRET_ACCESS_KEY }}
          TF_VAR_do_api_token: ${{ secrets.DIGITALOCEAN_TOKEN }}
```

### GitLab CI Configuration

```yaml
# .gitlab-ci.yml
stages:
  - validate
  - plan
  - deploy

variables:
  TF_VERSION: "1.6.0"
  TF_ROOT: "projects/feature-stack-migration/terraform"

.terraform: &terraform
  image: hashicorp/terraform:$TF_VERSION
  before_script:
    - export AWS_ACCESS_KEY_ID="${SPACES_ACCESS_KEY_ID}"
    - export AWS_SECRET_ACCESS_KEY="${SPACES_SECRET_ACCESS_KEY}"
    - export DIGITALOCEAN_TOKEN="${DO_TOKEN}"

validate:
  <<: *terraform
  stage: validate
  script:
    - cd ${TF_ROOT}
    - terraform fmt -check -recursive
    - cd environments/staging
    - terraform init
    - terraform validate

plan-staging:
  <<: *terraform
  stage: plan
  script:
    - cd ${TF_ROOT}/environments/staging
    - terraform init
    - terraform plan -out=tfplan
  artifacts:
    paths:
      - ${TF_ROOT}/environments/staging/tfplan

deploy-staging:
  <<: *terraform
  stage: deploy
  script:
    - cd ${TF_ROOT}/environments/staging
    - terraform init
    - terraform apply tfplan
  only:
    - main

plan-production:
  <<: *terraform
  stage: plan
  script:
    - cd ${TF_ROOT}/environments/production
    - terraform init
    - terraform plan -out=tfplan
  when: manual
  artifacts:
    paths:
      - ${TF_ROOT}/environments/production/tfplan

deploy-production:
  <<: *terraform
  stage: deploy
  script:
    - cd ${TF_ROOT}/environments/production
    - terraform init
    - terraform apply tfplan
  when: manual
  only:
    - main
  environment:
    name: production
```

---

## Security Considerations

### 1. State File Encryption

```hcl
# Enable state encryption with a passphrase
terraform {
  backend "s3" {
    bucket       = "khanect-terraform-state"
    key          = "phase-06/production/terraform.tfstate"
    region       = "us-east-1"
    endpoint     = "https://blr1.digitaloceanspaces.com"
    
    # Encryption at rest (handled by DO Spaces)
    # Additional encryption with customer-managed key
    encrypt = true
    
    # SSE-S3 compatible
    sse_algorithm = "AES256"
  }
}
```

### 2. Credential Management

```bash
# Never commit credentials! Use environment variables or a secrets manager

# Option 1: Environment variables
export DIGITALOCEAN_TOKEN="dop_v1_..."
export AWS_ACCESS_KEY_ID="..."
export AWS_SECRET_ACCESS_KEY="..."

# Option 2: Vault integration (HashiCorp Vault)
terraform {
  backend "s3" {
    # ...
    access_key = data.vault_generic_secret.do_spaces.data["access_key"]
    secret_key = data.vault_generic_secret.do_spaces.data["secret_key"]
  }
}

# Option 3: 1Password/op CLI
export TF_VAR_do_api_token=$(op read "op://Private/DigitalOcean API/credential")
```

### 3. State Access Control

```bash
# Spaces bucket policy for state access
cat > bucket-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "TerraformStateAccess",
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::account-id:user/terraform-user"
      },
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::khanect-terraform-state/*"
    }
  ]
}
EOF

doctl spaces api put-bucket-policy \
  --bucket khanect-terraform-state \
  --policy file://bucket-policy.json
```

### 4. Sensitive Data in State

```hcl
# Mark outputs as sensitive
output "kubeconfig_token" {
  description = "Kubernetes cluster token"
  value       = digitalocean_kubernetes_cluster.main.kube_config[0].token
  sensitive   = true  # Will not show in plain text
}

# Use sensitive() function for dynamic values
locals {
  db_password = sensitive(random_password.db.result)
}
```

---

## Troubleshooting

### Common Issues

#### 1. Backend Initialization Fails

```bash
# Error: Failed to get existing workspaces
# Solution: Check credentials and endpoint

export AWS_ACCESS_KEY_ID="<spaces-key>"
export AWS_SECRET_ACCESS_KEY="<spaces-secret>"
terraform init -reconfigure
```

#### 2. State Lock Timeout

```bash
# Error: Error locking state: Error acquiring the state lock
# Solution: Force unlock (use with caution!)

terraform force-unlock <LOCK_ID>

# Find lock ID from error message or:
doctl compute ssh <droplet>  # If using self-hosted locking
```

#### 3. State File Corruption

```bash
# Restore from versioned state
doctl spaces api get-object \
  --bucket khanect-terraform-state \
  --key phase-06/staging/terraform.tfstate \
  --version-id <version-id> > terraform.tfstate.restored

# Verify and replace
cp terraform.tfstate.restored terraform.tfstate
terraform state pull  # Verify
```

#### 4. Provider Authentication Issues

```bash
# Reset doctl auth
doctl auth remove
doctl auth init

# Verify token permissions
doctl account get
doctl kubernetes options versions
```

### Debugging Commands

```bash
# Enable debug logging
export TF_LOG=DEBUG
export TF_LOG_PATH=./terraform-debug.log
terraform apply

# Check state file content
terraform state pull | jq .

# Validate backend configuration
terraform init -backend-config=backend.conf -verify-plugins

# List all resources in state
terraform state list

# Show detailed resource state
terraform show -json | jq .
```

---

## Quick Reference

| Command | Purpose |
|---------|---------|
| `terraform init` | Initialize working directory |
| `terraform plan` | Show execution plan |
| `terraform apply` | Apply changes |
| `terraform destroy` | Destroy infrastructure |
| `terraform state list` | List managed resources |
| `terraform state show <addr>` | Show resource details |
| `terraform output` | Show outputs |
| `terraform workspace list` | List workspaces |
| `terraform fmt` | Format configuration |
| `terraform validate` | Validate configuration |

---

## References

- [Terraform S3 Backend Documentation](https://developer.hashicorp.com/terraform/language/settings/backends/s3)
- [DigitalOcean Spaces Documentation](https://docs.digitalocean.com/products/spaces/)
- [Terraform Best Practices](https://www.terraform-best-practices.com/)
- [DigitalOcean Terraform Provider](https://registry.terraform.io/providers/digitalocean/digitalocean/latest/docs)

---

**Document Version**: 1.0.0  
**Last Updated**: 2026-02-27  
**Author**: Infrastructure/Terraform Specialist - Phase 06
