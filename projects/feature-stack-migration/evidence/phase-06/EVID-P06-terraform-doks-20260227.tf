# =============================================================================
# EVID-P06-terraform-doks-20260227.tf
# DigitalOcean Kubernetes Service (DOKS) Cluster Configuration
# Phase 06: BLR1 Foundation - Infrastructure/Terraform Specialist
# =============================================================================
# Description: Production-ready DOKS cluster with auto-upgrade, node pools,
# and cost tracking for Khanect Omni Health SaaS platform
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
  description = "DigitalOcean region for the cluster"
  type        = string
  default     = "blr1" # Bangalore region for India compliance
}

variable "cluster_name" {
  description = "Name of the Kubernetes cluster"
  type        = string
  default     = "khanect-omni"
}

variable "k8s_version" {
  description = "Kubernetes version (1.29+)"
  type        = string
  default     = "1.29.1-do.0"
}

variable "vpc_uuid" {
  description = "UUID of the VPC to deploy the cluster into"
  type        = string
  default     = null
}

# Staging node pool configuration
variable "staging_node_pool" {
  description = "Staging environment node pool configuration"
  type = object({
    name       = string
    size       = string
    node_count = number
    auto_scale = bool
    min_nodes  = number
    max_nodes  = number
    tags       = list(string)
    labels     = map(string)
  })
  default = {
    name       = "staging-pool"
    size       = "s-2vcpu-4gb"
    node_count = 2
    auto_scale = true
    min_nodes  = 2
    max_nodes  = 4
    tags       = ["staging", "khanect", "omni-health"]
    labels = {
      environment = "staging"
      tier        = "standard"
    }
  }
}

# Production node pool configuration
variable "production_node_pool" {
  description = "Production environment node pool configuration"
  type = object({
    name       = string
    size       = string
    node_count = number
    auto_scale = bool
    min_nodes  = number
    max_nodes  = number
    tags       = list(string)
    labels     = map(string)
  })
  default = {
    name       = "production-pool"
    size       = "s-4vcpu-8gb"
    node_count = 3
    auto_scale = true
    min_nodes  = 3
    max_nodes  = 10
    tags       = ["production", "khanect", "omni-health"]
    labels = {
      environment = "production"
      tier        = "premium"
    }
  }
}

# High availability configuration
variable "high_availability" {
  description = "Enable high availability control plane (required for production)"
  type        = bool
  default     = false
}

# Maintenance window
variable "maintenance_policy" {
  description = "Maintenance policy for auto-upgrades"
  type = object({
    start_time = string
    day        = string
  })
  default = {
    start_time = "04:00"
    day        = "sunday"
  }
}

# Surge upgrade settings
variable "surge_upgrade" {
  description = "Enable surge upgrades for faster node replacements"
  type        = bool
  default     = true
}

# Cost tracking tags
variable "cost_center" {
  description = "Cost center tag for billing allocation"
  type        = string
  default     = "platform-infrastructure"
}

variable "project_name" {
  description = "Project name tag"
  type        = string
  default     = "khanect-omni-health"
}

# ------------------------------------------------------------------------------
# Local Values
# ------------------------------------------------------------------------------

locals {
  # Determine which node pool configuration to use
  node_pool_config = var.environment == "production" ? var.production_node_pool : var.staging_node_pool

  # Common tags for all resources
  common_tags = [
    var.environment,
    var.cost_center,
    var.project_name,
    "managed-by:terraform",
    "phase:06",
  ]

  # Cluster tags
  cluster_tags = concat(local.common_tags, local.node_pool_config.tags)

  # Full cluster name
  full_cluster_name = "${var.cluster_name}-${var.environment}"
}

# ------------------------------------------------------------------------------
# DOKS Cluster Resource
# ------------------------------------------------------------------------------

resource "digitalocean_kubernetes_cluster" "main" {
  name         = local.full_cluster_name
  region       = var.region
  version      = var.k8s_version
  vpc_uuid     = var.vpc_uuid
  ha           = var.environment == "production" ? true : var.high_availability
  surge_upgrade = var.surge_upgrade
  tags         = local.cluster_tags

  # Primary node pool (required, used for system workloads)
  node_pool {
    name       = "${local.node_pool_config.name}-system"
    size       = local.node_pool_config.size
    node_count = var.environment == "production" ? 1 : 1
    tags       = concat(local.cluster_tags, ["purpose:system"])
    labels = merge(local.node_pool_config.labels, {
      "node-type" = "system"
      "critical"  = "true"
    })
  }

  # Maintenance policy for automatic upgrades
  maintenance_policy {
    start_time = var.maintenance_policy.start_time
    day        = var.maintenance_policy.day
  }

  # Auto-upgrade configuration
  auto_upgrade = true

  lifecycle {
    prevent_destroy = var.environment == "production"
    ignore_changes = [
      # Ignore node pool changes to prevent accidental recreation
      node_pool[0].node_count,
    ]
  }
}

# ------------------------------------------------------------------------------
# Additional Node Pools
# ------------------------------------------------------------------------------

# Application workload node pool
resource "digitalocean_kubernetes_node_pool" "app_pool" {
  cluster_id = digitalocean_kubernetes_cluster.main.id

  name       = "${local.node_pool_config.name}-app"
  size       = local.node_pool_config.size
  node_count = local.node_pool_config.node_count
  tags       = concat(local.cluster_tags, ["purpose:application"])
  labels = merge(local.node_pool_config.labels, {
    "node-type" = "application"
    "workload"  = "app"
  })

  auto_scale = local.node_pool_config.auto_scale
  min_nodes  = local.node_pool_config.min_nodes
  max_nodes  = local.node_pool_config.max_nodes
}

# Database/cache workload node pool (production only)
resource "digitalocean_kubernetes_node_pool" "data_pool" {
  count = var.environment == "production" ? 1 : 0

  cluster_id = digitalocean_kubernetes_cluster.main.id

  name       = "${local.node_pool_config.name}-data"
  size       = "s-4vcpu-8gb" # Larger nodes for data workloads
  node_count = 2
  tags       = concat(local.cluster_tags, ["purpose:data", "workload:database"])
  labels = merge(local.node_pool_config.labels, {
    "node-type" = "data"
    "workload"  = "database"
    "ssd"       = "true"
  })

  auto_scale = true
  min_nodes  = 2
  max_nodes  = 5
}

# ------------------------------------------------------------------------------
# Kubernetes Provider Configuration
# ------------------------------------------------------------------------------

provider "kubernetes" {
  host  = digitalocean_kubernetes_cluster.main.endpoint
  token = digitalocean_kubernetes_cluster.main.kube_config[0].token
  cluster_ca_certificate = base64decode(
    digitalocean_kubernetes_cluster.main.kube_config[0].cluster_ca_certificate
  )
}

# ------------------------------------------------------------------------------
# Kubernetes Namespaces
# ------------------------------------------------------------------------------

resource "kubernetes_namespace" "ingress_nginx" {
  metadata {
    name = "ingress-nginx"
    labels = {
      "app.kubernetes.io/name"       = "ingress-nginx"
      "app.kubernetes.io/part-of"    = "ingress-nginx"
      "app.kubernetes.io/managed-by" = "terraform"
    }
  }
}

resource "kubernetes_namespace" "cert_manager" {
  metadata {
    name = "cert-manager"
    labels = {
      "app.kubernetes.io/name"       = "cert-manager"
      "app.kubernetes.io/part-of"    = "cert-manager"
      "app.kubernetes.io/managed-by" = "terraform"
    }
  }
}

resource "kubernetes_namespace" "monitoring" {
  metadata {
    name = "monitoring"
    labels = {
      "app.kubernetes.io/name"       = "monitoring"
      "app.kubernetes.io/managed-by" = "terraform"
      "purpose"                      = "observability"
    }
  }
}

resource "kubernetes_namespace" "khanect" {
  metadata {
    name = "khanect-${var.environment}"
    labels = {
      "app.kubernetes.io/name"       = "khanect"
      "app.kubernetes.io/part-of"    = "omni-health"
      "app.kubernetes.io/managed-by" = "terraform"
      "environment"                  = var.environment
    }
  }
}

# ------------------------------------------------------------------------------
# Cluster Authentication Resources
# ------------------------------------------------------------------------------

# Service account for CI/CD deployments
resource "kubernetes_service_account" "cicd" {
  metadata {
    name      = "cicd-deployer"
    namespace = kubernetes_namespace.khanect.metadata[0].name
    annotations = {
      "managed-by" = "terraform"
    }
  }
}

# Cluster role for CI/CD deployments
resource "kubernetes_cluster_role" "cicd" {
  metadata {
    name = "cicd-deployer"
  }

  rule {
    api_groups = ["", "apps", "networking.k8s.io"]
    resources  = ["*"]
    verbs      = ["get", "list", "watch", "create", "update", "patch", "delete"]
  }
}

# Cluster role binding for CI/CD
resource "kubernetes_cluster_role_binding" "cicd" {
  metadata {
    name = "cicd-deployer"
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "ClusterRole"
    name      = kubernetes_cluster_role.cicd.metadata[0].name
  }

  subject {
    kind      = "ServiceAccount"
    name      = kubernetes_service_account.cicd.metadata[0].name
    namespace = kubernetes_namespace.khanect.metadata[0].name
  }
}

# ------------------------------------------------------------------------------
# Outputs
# ------------------------------------------------------------------------------

output "cluster_id" {
  description = "The ID of the Kubernetes cluster"
  value       = digitalocean_kubernetes_cluster.main.id
  sensitive   = false
}

output "cluster_name" {
  description = "The name of the Kubernetes cluster"
  value       = digitalocean_kubernetes_cluster.main.name
  sensitive   = false
}

output "cluster_endpoint" {
  description = "The API endpoint of the Kubernetes cluster"
  value       = digitalocean_kubernetes_cluster.main.endpoint
  sensitive   = false
}

output "cluster_status" {
  description = "The current status of the cluster"
  value       = digitalocean_kubernetes_cluster.main.status
  sensitive   = false
}

output "cluster_version" {
  description = "The Kubernetes version of the cluster"
  value       = digitalocean_kubernetes_cluster.main.version
  sensitive   = false
}

output "cluster_region" {
  description = "The region where the cluster is deployed"
  value       = digitalocean_kubernetes_cluster.main.region
  sensitive   = false
}

output "cluster_urn" {
  description = "The URN of the cluster for resource references"
  value       = digitalocean_kubernetes_cluster.main.urn
  sensitive   = false
}

output "kubeconfig_raw" {
  description = "The raw kubeconfig for the cluster (sensitive)"
  value       = digitalocean_kubernetes_cluster.main.kube_config[0].raw_config
  sensitive   = true
}

output "kubeconfig_host" {
  description = "The host from kubeconfig"
  value       = digitalocean_kubernetes_cluster.main.kube_config[0].host
  sensitive   = false
}

output "kubeconfig_token" {
  description = "The authentication token for the cluster (sensitive)"
  value       = digitalocean_kubernetes_cluster.main.kube_config[0].token
  sensitive   = true
}

output "kubeconfig_cluster_ca_certificate" {
  description = "The cluster CA certificate (base64 encoded, sensitive)"
  value       = digitalocean_kubernetes_cluster.main.kube_config[0].cluster_ca_certificate
  sensitive   = true
}

output "node_pool_ids" {
  description = "Map of node pool names to their IDs"
  value = {
    system = digitalocean_kubernetes_cluster.main.node_pool[0].id
    app    = digitalocean_kubernetes_node_pool.app_pool.id
    data   = var.environment == "production" ? digitalocean_kubernetes_node_pool.data_pool[0].id : null
  }
  sensitive = false
}

output "node_pool_names" {
  description = "List of node pool names"
  value = [
    digitalocean_kubernetes_cluster.main.node_pool[0].name,
    digitalocean_kubernetes_node_pool.app_pool.name,
    var.environment == "production" ? digitalocean_kubernetes_node_pool.data_pool[0].name : null
  ]
  sensitive = false
}

output "created_namespaces" {
  description = "List of namespaces created by Terraform"
  value = [
    kubernetes_namespace.ingress_nginx.metadata[0].name,
    kubernetes_namespace.cert_manager.metadata[0].name,
    kubernetes_namespace.monitoring.metadata[0].name,
    kubernetes_namespace.khanect.metadata[0].name,
  ]
  sensitive = false
}

output "cicd_service_account" {
  description = "Service account for CI/CD deployments"
  value = {
    name      = kubernetes_service_account.cicd.metadata[0].name
    namespace = kubernetes_service_account.cicd.metadata[0].namespace
  }
  sensitive = false
}

# ------------------------------------------------------------------------------
# Data Sources
# ------------------------------------------------------------------------------

# Get account information for outputs
data "digitalocean_account" "current" {}

# Get Kubernetes versions available
# data "digitalocean_kubernetes_versions" "available" {}

# ------------------------------------------------------------------------------
# Documentation
# ------------------------------------------------------------------------------

/*
ASSUMPTIONS:
1. DigitalOcean API token is configured via environment variable DIGITALOCEAN_TOKEN
2. The VPC referenced by vpc_uuid is already created (use network module first)
3. For production environments, HA control plane is automatically enabled
4. Node pools use auto-scaling with defined min/max boundaries
5. System node pool is separate from application workloads
6. Data node pool is only created in production environments

USAGE EXAMPLES:

# Staging deployment
terraform apply \
  -var="environment=staging" \
  -var="vpc_uuid=<vpc-id-from-network-module>"

# Production deployment
terraform apply \
  -var="environment=production" \
  -var="high_availability=true" \
  -var="production_node_pool={...}" \
  -var="vpc_uuid=<vpc-id-from-network-module>"

COST TRACKING:
- All resources are tagged with environment, cost_center, and project_name
- Use DO's billing dashboard to filter by these tags
- Node pool costs are the primary expense; adjust min_nodes/max_nodes accordingly

MAINTENANCE:
- Auto-upgrade is enabled with a Sunday 4 AM maintenance window
- Surge upgrades are enabled for faster node replacements
- Production clusters have prevent_destroy lifecycle protection

SECURITY NOTES:
- Kubeconfig token is marked sensitive and won't show in plain output
- Cluster CA certificate is base64 encoded in outputs
- CI/CD service account has broad permissions; restrict as needed for production
*/
