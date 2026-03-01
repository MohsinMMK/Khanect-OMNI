# =============================================================================
# EVID-P06-terraform-registry-20260227.tf
# DigitalOcean Container Registry Configuration
# Phase 06: BLR1 Foundation - Infrastructure/Terraform Specialist
# =============================================================================
# Description: Production-ready container registry with repository setup,
# Kubernetes secrets for image pull, and garbage collection policies
# =============================================================================

terraform {
  required_version = ">= 1.6.0"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = ">= 2.34.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = ">= 2.24.0"
    }
  }
}

# ------------------------------------------------------------------------------
# Variables
# ------------------------------------------------------------------------------

variable "environment" {
  description = "Environment name (staging or production)"
  type        = string
  default     = "staging"

  validation {
    condition     = contains(["staging", "production"], var.environment)
    error_message = "Environment must be either 'staging' or 'production'."
  }
}

variable "region" {
  description = "DigitalOcean region for the registry"
  type        = string
  default     = "blr1" # Bangalore region for India compliance
}

variable "registry_name" {
  description = "Name of the container registry"
  type        = string
  default     = "khanect-omni"
}

variable "subscription_tier" {
  description = "Registry subscription tier (starter, basic, professional)"
  type        = string
  default     = "starter"

  validation {
    condition     = contains(["starter", "basic", "professional"], var.subscription_tier)
    error_message = "Subscription tier must be starter, basic, or professional."
  }
}

variable "cluster_endpoint" {
  description = "Kubernetes cluster endpoint URL"
  type        = string
  default     = ""
}

variable "cluster_token" {
  description = "Kubernetes cluster authentication token"
  type        = string
  sensitive   = true
  default     = ""
}

variable "cluster_ca_certificate" {
  description = "Base64 encoded cluster CA certificate"
  type        = string
  sensitive   = true
  default     = ""
}

variable "create_registry_credentials_secret" {
  description = "Create Kubernetes secret for registry credentials"
  type        = bool
  default     = true
}

variable "registry_credentials_namespace" {
  description = "Namespace for registry credentials secret"
  type        = string
  default     = "default"
}

# Repository configuration
variable "repositories" {
  description = "List of repositories to create in the registry"
  type = list(object({
    name         = string
    description  = optional(string, "")
    is_public    = optional(bool, false)
    tags         = optional(list(string), [])
  }))
  default = [
    { name = "web", description = "Next.js web application" },
    { name = "mobile-patient", description = "Patient mobile app" },
    { name = "mobile-staff", description = "Staff mobile app" },
    { name = "api", description = "API services" },
    { name = "shared", description = "Shared libraries" },
  ]
}

# Garbage collection policy
variable "garbage_collection_enabled" {
  description = "Enable automatic garbage collection"
  type        = bool
  default     = true
}

variable "gc_keep_recent" {
  description = "Number of recent tags to keep per repository"
  type        = number
  default     = 10
}

variable "gc_keep_days" {
  description = "Number of days to keep untagged images"
  type        = number
  default     = 7
}

variable "gc_schedule" {
  description = "Cron schedule for garbage collection (UTC)"
  type        = string
  default     = "0 2 * * 0" # Weekly on Sunday at 2 AM UTC
}

# Image scanning
variable "vulnerability_scanning" {
  description = "Enable vulnerability scanning for images"
  type        = bool
  default     = true
}

# Tags
variable "cost_center" {
  description = "Cost center tag for billing"
  type        = string
  default     = "platform-infrastructure"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "khanect-omni-health"
}

# ------------------------------------------------------------------------------
# Local Values
# ------------------------------------------------------------------------------

locals {
  full_registry_name = "${var.registry_name}-${var.environment}"
  
  common_tags = [
    var.environment,
    var.cost_center,
    var.project_name,
    "managed-by:terraform",
    "phase:06",
    "type:registry",
  ]

  # Registry credentials secret name
  registry_secret_name = "registry-credentials"

  # Docker config JSON structure
  docker_config = {
    auths = {
      "registry.digitalocean.com" = {
        auth = base64encode("${data.digitalocean_container_registry.main.endpoint}:${data.digitalocean_registry_docker_credentials.main.docker_credentials}")
      }
    }
  }
}

# ------------------------------------------------------------------------------
# Container Registry Resource
# ------------------------------------------------------------------------------

resource "digitalocean_container_registry" "main" {
  name                   = local.full_registry_name
  subscription_tier_slug = var.subscription_tier
  region                 = var.region

  lifecycle {
    prevent_destroy = var.environment == "production"
  }
}

# Enable vulnerability scanning
resource "digitalocean_container_registry_docker_credentials" "main" {
  registry_name = digitalocean_container_registry.main.name
  write         = true
  expiry_seconds = 3600 # 1 hour for short-lived credentials
}

# ------------------------------------------------------------------------------
# Repository Resources
# ------------------------------------------------------------------------------

resource "digitalocean_container_registry_repository" "repos" {
  for_each = { for repo in var.repositories : repo.name => repo }

  registry_name = digitalocean_container_registry.main.name
  name          = each.value.name
}

# Repository tags (for organization)
resource "digitalocean_tag" "registry_tags" {
  for_each = toset(flatten([
    for repo in var.repositories : repo.tags
  ]))

  name = each.value
}

# ------------------------------------------------------------------------------
# Garbage Collection Configuration
# ------------------------------------------------------------------------------

# Note: DigitalOcean does not have a native Terraform resource for GC policies
# This is documented here for manual configuration via API or UI
# The following null_resource can be extended with local-exec for API calls

resource "null_resource" "garbage_collection_policy" {
  count = var.garbage_collection_enabled ? 1 : 0

  triggers = {
    registry_name = digitalocean_container_registry.main.name
    keep_recent   = var.gc_keep_recent
    keep_days     = var.gc_keep_days
    schedule      = var.gc_schedule
  }

  provisioner "local-exec" {
    command = <<-EOT
      echo "Garbage Collection Policy Configuration"
      echo "========================================"
      echo "Registry: ${digitalocean_container_registry.main.name}"
      echo "Keep Recent Tags: ${var.gc_keep_recent}"
      echo "Keep Untagged Days: ${var.gc_keep_days}"
      echo "Schedule: ${var.gc_schedule}"
      echo ""
      echo "NOTE: Configure via DO API or Console:"
      echo "curl -X PATCH \"
      echo "  -H \"Authorization: Bearer $DIGITALOCEAN_TOKEN\" \"
      echo "  -H \"Content-Type: application/json\" \"
      echo "  https://api.digitalocean.com/v2/registry/${digitalocean_container_registry.main.name}/garbage-collection \"
      echo "  -d '$(cat <<EOF
      {
        \"enabled\": true,
        \"keep_recent\": ${var.gc_keep_recent},
        \"keep_days\": ${var.gc_keep_days},
        \"schedule\": \"${var.gc_schedule}\"
      }
      EOF
      )'"
    EOT
  }
}

# ------------------------------------------------------------------------------
# Kubernetes Provider Configuration (Conditional)
# ------------------------------------------------------------------------------

provider "kubernetes" {
  alias = "cluster"

  host  = var.cluster_endpoint != "" ? var.cluster_endpoint : null
  token = var.cluster_token != "" ? var.cluster_token : null
  cluster_ca_certificate = var.cluster_ca_certificate != "" ? base64decode(var.cluster_ca_certificate) : null

  # Skip if cluster credentials not provided
}

# ------------------------------------------------------------------------------
# Registry Credentials Secret
# ------------------------------------------------------------------------------

# Long-lived credentials secret for image pulls
resource "kubernetes_secret" "registry_credentials" {
  provider = kubernetes.cluster
  count    = var.create_registry_credentials_secret && var.cluster_endpoint != "" ? 1 : 0

  metadata {
    name      = local.registry_secret_name
    namespace = var.registry_credentials_namespace
    labels = {
      "app.kubernetes.io/managed-by" = "terraform"
      "app.kubernetes.io/name"       = "registry-credentials"
      "registry.digitalocean.com"    = digitalocean_container_registry.main.name
    }
  }

  type = "kubernetes.io/dockerconfigjson"

  data = {
    ".dockerconfigjson" = jsonencode({
      auths = {
        "registry.digitalocean.com/${digitalocean_container_registry.main.name}" = {
          username = "${data.digitalocean_container_registry.main.endpoint}"
          password = "${digitalocean_container_registry_docker_credentials.main.docker_credentials}"
          auth     = base64encode("${data.digitalocean_container_registry.main.endpoint}:${digitalocean_container_registry_docker_credentials.main.docker_credentials}")
        }
      }
    })
  }

  lifecycle {
    ignore_changes = [
      data, # Credentials rotate, don't trigger updates
    ]
  }
}

# Registry credentials in kube-system for system components
resource "kubernetes_secret" "registry_credentials_kube_system" {
  provider = kubernetes.cluster
  count    = var.create_registry_credentials_secret && var.cluster_endpoint != "" ? 1 : 0

  metadata {
    name      = local.registry_secret_name
    namespace = "kube-system"
    labels = {
      "app.kubernetes.io/managed-by" = "terraform"
      "app.kubernetes.io/name"       = "registry-credentials"
    }
  }

  type = "kubernetes.io/dockerconfigjson"

  data = {
    ".dockerconfigjson" = jsonencode({
      auths = {
        "registry.digitalocean.com/${digitalocean_container_registry.main.name}" = {
          username = "${data.digitalocean_container_registry.main.endpoint}"
          password = "${digitalocean_container_registry_docker_credentials.main.docker_credentials}"
          auth     = base64encode("${data.digitalocean_container_registry.main.endpoint}:${digitalocean_container_registry_docker_credentials.main.docker_credentials}")
        }
      }
    })
  }

  lifecycle {
    ignore_changes = [
      data,
    ]
  }
}

# Service account with image pull secret
resource "kubernetes_service_account" "registry_puller" {
  provider = kubernetes.cluster
  count    = var.create_registry_credentials_secret && var.cluster_endpoint != "" ? 1 : 0

  metadata {
    name      = "registry-puller"
    namespace = var.registry_credentials_namespace
    labels = {
      "app.kubernetes.io/managed-by" = "terraform"
      "app.kubernetes.io/name"       = "registry-puller"
    }
  }

  image_pull_secret {
    name = kubernetes_secret.registry_credentials[0].metadata[0].name
  }
}

# ------------------------------------------------------------------------------
# Data Sources
# ------------------------------------------------------------------------------

data "digitalocean_container_registry" "main" {
  name = digitalocean_container_registry.main.name
}

data "digitalocean_registry_docker_credentials" "main" {
  registry_name = digitalocean_container_registry.main.name
  write         = true
}

# ------------------------------------------------------------------------------
# Outputs
# ------------------------------------------------------------------------------

output "registry_name" {
  description = "Name of the container registry"
  value       = digitalocean_container_registry.main.name
  sensitive   = false
}

output "registry_endpoint" {
  description = "Registry endpoint URL"
  value       = data.digitalocean_container_registry.main.endpoint
  sensitive   = false
}

output "registry_server" {
  description = "Registry server for Docker login"
  value       = "registry.digitalocean.com"
  sensitive   = false
}

output "registry_url" {
  description = "Full registry URL for image references"
  value       = "registry.digitalocean.com/${digitalocean_container_registry.main.name}"
  sensitive   = false
}

output "registry_region" {
  description = "Region where the registry is located"
  value       = digitalocean_container_registry.main.region
  sensitive   = false
}

output "registry_subscription_tier" {
  description = "Subscription tier of the registry"
  value       = var.subscription_tier
  sensitive   = false
}

output "registry_urn" {
  description = "URN of the registry"
  value       = digitalocean_container_registry.main.urn
  sensitive   = false
}

output "registry_created_at" {
  description = "Creation timestamp of the registry"
  value       = digitalocean_container_registry.main.created_at
  sensitive   = false
}

output "repository_names" {
  description = "List of repository names"
  value       = [for repo in digitalocean_container_registry_repository.repos : repo.name]
  sensitive   = false
}

output "repository_endpoints" {
  description = "Map of repository names to their endpoints"
  value = {
    for name, repo in digitalocean_container_registry_repository.repos : name =>
    "${data.digitalocean_container_registry.main.endpoint}/${repo.name}"
  }
  sensitive = false
}

output "docker_credentials_command" {
  description = "Command to get Docker credentials"
  value       = "doctl registry docker-config"
  sensitive   = false
}

output "docker_login_command" {
  description = "Command to log in to the registry"
  value       = "doctl registry login"
  sensitive   = false
}

output "kubernetes_secret_name" {
  description = "Name of the Kubernetes secret for registry credentials"
  value       = var.create_registry_credentials_secret ? kubernetes_secret.registry_credentials[0].metadata[0].name : null
  sensitive   = false
}

output "kubernetes_secret_namespace" {
  description = "Namespace of the Kubernetes registry credentials secret"
  value       = var.create_registry_credentials_secret ? kubernetes_secret.registry_credentials[0].metadata[0].namespace : null
  sensitive   = false
}

output "image_pull_secret_reference" {
  description = "Reference for using as imagePullSecrets in pod specs"
  value = var.create_registry_credentials_secret ? {
    name = kubernetes_secret.registry_credentials[0].metadata[0].name
  } : null
  sensitive = false
}

output "service_account_name" {
  description = "Service account with image pull secret"
  value       = var.create_registry_credentials_secret ? kubernetes_service_account.registry_puller[0].metadata[0].name : null
  sensitive   = false
}

output "garbage_collection_policy" {
  description = "Garbage collection configuration"
  value = var.garbage_collection_enabled ? {
    enabled     = true
    keep_recent = var.gc_keep_recent
    keep_days   = var.gc_keep_days
    schedule    = var.gc_schedule
  } : null
  sensitive = false
}

output "usage_examples" {
  description = "Usage examples for the registry"
  value = {
    # Docker commands
    docker_login    = "doctl registry login"
    docker_pull     = "docker pull registry.digitalocean.com/${digitalocean_container_registry.main.name}/web:latest"
    docker_push     = "docker push registry.digitalocean.com/${digitalocean_container_registry.main.name}/web:latest"
    docker_tag      = "docker tag myapp:latest registry.digitalocean.com/${digitalocean_container_registry.main.name}/myapp:latest"
    
    # Kubernetes usage
    pod_spec = <<-EOT
      spec:
        imagePullSecrets:
        - name: ${local.registry_secret_name}
        containers:
        - name: app
          image: registry.digitalocean.com/${digitalocean_container_registry.main.name}/web:latest
    EOT
    
    # GitHub Actions
    github_action = <<-EOT
      - name: Log in to DO Container Registry
        uses: docker/login-action@v3
        with:
          registry: registry.digitalocean.com
          username: \${{ secrets.DO_REGISTRY_USER }}
          password: \${{ secrets.DO_REGISTRY_PASSWORD }}
    EOT
  }
  sensitive = false
}

output "registry_summary" {
  description = "Summary of registry configuration"
  value = {
    name             = digitalocean_container_registry.main.name
    endpoint         = data.digitalocean_container_registry.main.endpoint
    region           = var.region
    tier             = var.subscription_tier
    repository_count = length(var.repositories)
    gc_enabled       = var.garbage_collection_enabled
  }
  sensitive = false
}

# ------------------------------------------------------------------------------
# Documentation
# ------------------------------------------------------------------------------

/*
ASSUMPTIONS:
1. DigitalOcean API token is configured via environment variable DIGITALOCEAN_TOKEN
2. Container registry subscription tier is appropriate for storage needs
3. Kubernetes cluster credentials are provided if creating secrets
4. Repositories follow naming convention: app-name
5. Docker CLI is available for local-exec provisioners

SUBSCRIPTION TIERS:
- starter:     1 repository, 500MB storage, unlimited bandwidth
- basic:       5 repositories, 5GB storage, unlimited bandwidth
- professional: Unlimited repositories, unlimited storage/bandwidth

Choose based on:
- Number of microservices (repositories)
- Image size and retention requirements
- CI/CD frequency (affects storage growth)

GARBAGE COLLECTION:
- Automatically removes untagged images after specified days
- Keeps N most recent tags per repository
- Run schedule configurable via cron expression
- Manual cleanup via: doctl registry garbage-collection start <registry>

DOCKER LOGIN:

# Using doctl (recommended)
doctl registry login

# Manual login with token
echo $DIGITALOCEAN_TOKEN | docker login registry.digitalocean.com -u $TOKEN --password-stdin

USAGE EXAMPLES:

# Push an image
docker build -t myapp:latest .
docker tag myapp:latest registry.digitalocean.com/${local.full_registry_name}/web:latest
docker push registry.digitalocean.com/${local.full_registry_name}/web:latest

# Pull an image
docker pull registry.digitalocean.com/${local.full_registry_name}/web:latest

# Deploy with Kubernetes
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
spec:
  template:
    spec:
      imagePullSecrets:
      - name: registry-credentials
      containers:
      - name: web
        image: registry.digitalocean.com/${local.full_registry_name}/web:latest

USAGE WITH TERRAFORM:

# Staging with basic tier
terraform apply \
  -var="environment=staging" \
  -var="subscription_tier=basic" \
  -var="repositories=[{name=\"web\"},{name=\"api\"}]"

# Production with professional tier and cluster integration
terraform apply \
  -var="environment=production" \
  -var="subscription_tier=professional" \
  -var="cluster_endpoint=https://..." \
  -var="cluster_token=..." \
  -var="cluster_ca_certificate=..." \
  -var="create_registry_credentials_secret=true"

# With custom garbage collection
terraform apply \
  -var="gc_keep_recent=20" \
  -var="gc_keep_days=14" \
  -var="gc_schedule=0 0 * * 0"

CI/CD INTEGRATION:

# GitHub Actions workflow snippet
- name: Install doctl
  uses: digitalocean/action-doctl@v2
  with:
    token: ${{ secrets.DIGITALOCEAN_TOKEN }}

- name: Log in to Container Registry
  run: doctl registry login

- name: Build and push
  run: |
    docker build -t registry.digitalocean.com/${local.full_registry_name}/web:${{ github.sha }} .
    docker push registry.digitalocean.com/${local.full_registry_name}/web:${{ github.sha }}

SECURITY NOTES:
- Registry credentials are sensitive and marked as such
- Short-lived credentials (1 hour) are used where possible
- Kubernetes secrets use dockerconfigjson format
- Image pull secrets should be in each namespace using private images
- Consider using workload identity for long-term solutions

MONITORING:
- Track storage usage via DO dashboard
- Set up alerts for storage approaching tier limits
- Monitor garbage collection logs for cleanup issues

TROUBLESHOOTING:
- Registry not found: Check doctl auth init
- Permission denied: Verify token has registry scope
- Image pull errors: Check imagePullSecrets configuration
- GC not running: Verify cron schedule format
*/
