# =============================================================================
# EVID-P06-terraform-ingress-20260227.tf
# NGINX Ingress Controller, cert-manager, and TLS Configuration
# Phase 06: BLR1 Foundation - Infrastructure/Terraform Specialist
# =============================================================================
# Description: Production-ready ingress stack with NGINX Controller,
# cert-manager for Let's Encrypt, and wildcard TLS certificates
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
    helm = {
      source  = "hashicorp/helm"
      version = ">= 2.12.0"
    }
    kubectl = {
      source  = "alekc/kubectl"
      version = ">= 2.0.0"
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

variable "cluster_endpoint" {
  description = "Kubernetes cluster endpoint URL"
  type        = string
}

variable "cluster_token" {
  description = "Kubernetes cluster authentication token"
  type        = string
  sensitive   = true
}

variable "cluster_ca_certificate" {
  description = "Base64 encoded cluster CA certificate"
  type        = string
  sensitive   = true
}

# Domain configuration
variable "domain_name" {
  description = "Base domain name for the application"
  type        = string
  default     = "khanect.io"
}

variable "subdomain_prefix" {
  description = "Subdomain prefix for environment"
  type        = string
  default     = null # Will use environment name
}

variable "enable_wildcard_cert" {
  description = "Enable wildcard certificate for the domain"
  type        = bool
  default     = true
}

# Ingress Controller Configuration
variable "nginx_ingress_version" {
  description = "NGINX Ingress Controller Helm chart version"
  type        = string
  default     = "4.9.0"
}

variable "nginx_replica_count" {
  description = "Number of NGINX controller replicas"
  type        = number
  default     = 2
}

variable "nginx_service_type" {
  description = "Service type for NGINX controller"
  type        = string
  default     = "LoadBalancer"
}

variable "nginx_load_balancer_ip" {
  description = "Static IP for NGINX load balancer (if pre-created)"
  type        = string
  default     = ""
}

variable "nginx_ssl_passthrough" {
  description = "Enable SSL passthrough for NGINX"
  type        = bool
  default     = true
}

variable "nginx_metrics_enabled" {
  description = "Enable Prometheus metrics for NGINX"
  type        = bool
  default     = true
}

# cert-manager Configuration
variable "cert_manager_version" {
  description = "cert-manager Helm chart version"
  type        = string
  default     = "1.14.3"
}

variable "cert_manager_install_crds" {
  description = "Install cert-manager CRDs"
  type        = bool
  default     = true
}

# Let's Encrypt Configuration
variable "letsencrypt_email" {
  description = "Email address for Let's Encrypt registrations"
  type        = string
  default     = "devops@khanect.io"
}

variable "letsencrypt_staging_server" {
  description = "Let's Encrypt staging server URL"
  type        = string
  default     = "https://acme-staging-v02.api.letsencrypt.org/directory"
}

variable "letsencrypt_production_server" {
  description = "Let's Encrypt production server URL"
  type        = string
  default     = "https://acme-v02.api.letsencrypt.org/directory"
}

# DNS Challenge Configuration (for wildcard certs)
variable "dns_challenge_provider" {
  description = "DNS provider for ACME DNS challenge"
  type        = string
  default     = "digitalocean"
}

variable "dns_challenge_credentials" {
  description = "Credentials for DNS challenge provider"
  type        = map(string)
  default     = {}
  sensitive   = true
}

# DigitalOcean DNS Configuration
variable "do_api_token" {
  description = "DigitalOcean API token for DNS challenges"
  type        = string
  default     = ""
  sensitive   = true
}

# Rate limiting
variable "nginx_rate_limit_rps" {
  description = "Rate limit requests per second"
  type        = number
  default     = 10
}

variable "nginx_rate_limit_burst" {
  description = "Rate limit burst size"
  type        = number
  default     = 20
}

# Resource limits
variable "nginx_resources" {
  description = "Resource limits for NGINX controller"
  type = object({
    requests = map(string)
    limits   = map(string)
  })
  default = {
    requests = {
      cpu    = "100m"
      memory = "128Mi"
    }
    limits = {
      cpu    = "1000m"
      memory = "512Mi"
    }
  }
}

variable "cert_manager_resources" {
  description = "Resource limits for cert-manager"
  type = object({
    requests = map(string)
    limits   = map(string)
  })
  default = {
    requests = {
      cpu    = "50m"
      memory = "64Mi"
    }
    limits = {
      cpu    = "200m"
      memory = "256Mi"
    }
  }
}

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
  full_domain = var.subdomain_prefix != null ? "${var.subdomain_prefix}.${var.domain_name}" : "${var.environment}.${var.domain_name}"
  
  wildcard_domain = "*.${local.full_domain}"
  
  common_labels = {
    "app.kubernetes.io/managed-by" = "terraform"
    "app.kubernetes.io/part-of"    = "khanect-omni"
    "environment"                  = var.environment
    "cost-center"                  = var.cost_center
  }

  # NGINX specific annotations
  nginx_annotations = {
    "nginx.ingress.kubernetes.io/ssl-redirect"       = "true"
    "nginx.ingress.kubernetes.io/force-ssl-redirect" = "true"
    "nginx.ingress.kubernetes.io/proxy-body-size"    = "50m"
    "nginx.ingress.kubernetes.io/proxy-read-timeout" = "300"
    "nginx.ingress.kubernetes.io/proxy-send-timeout" = "300"
  }
}

# ------------------------------------------------------------------------------
# Provider Configuration
# ------------------------------------------------------------------------------

provider "kubernetes" {
  host                   = var.cluster_endpoint
  token                  = var.cluster_token
  cluster_ca_certificate = base64decode(var.cluster_ca_certificate)
}

provider "helm" {
  kubernetes {
    host                   = var.cluster_endpoint
    token                  = var.cluster_token
    cluster_ca_certificate = base64decode(var.cluster_ca_certificate)
  }
}

provider "kubectl" {
  host                   = var.cluster_endpoint
  token                  = var.cluster_token
  cluster_ca_certificate = base64decode(var.cluster_ca_certificate)
  load_config_file       = false
}

# ------------------------------------------------------------------------------
# Namespaces
# ------------------------------------------------------------------------------

resource "kubernetes_namespace" "ingress_nginx" {
  metadata {
    name = "ingress-nginx"
    labels = merge(local.common_labels, {
      "app.kubernetes.io/name"    = "ingress-nginx"
      "app.kubernetes.io/version" = var.nginx_ingress_version
    })
  }
}

resource "kubernetes_namespace" "cert_manager" {
  metadata {
    name = "cert-manager"
    labels = merge(local.common_labels, {
      "app.kubernetes.io/name"    = "cert-manager"
      "app.kubernetes.io/version" = var.cert_manager_version
      "cert-manager.io/disable-validation" = "true"
    })
  }
}

# ------------------------------------------------------------------------------
# cert-manager Helm Release
# ------------------------------------------------------------------------------

resource "helm_release" "cert_manager" {
  name       = "cert-manager"
  repository = "https://charts.jetstack.io"
  chart      = "cert-manager"
  version    = var.cert_manager_version
  namespace  = kubernetes_namespace.cert_manager.metadata[0].name

  create_namespace = false

  set {
    name  = "installCRDs"
    value = var.cert_manager_install_crds
  }

  set {
    name  = "replicaCount"
    value = var.environment == "production" ? "2" : "1"
  }

  # Resource configuration
  set {
    name  = "resources.requests.cpu"
    value = var.cert_manager_resources.requests.cpu
  }

  set {
    name  = "resources.requests.memory"
    value = var.cert_manager_resources.requests.memory
  }

  set {
    name  = "resources.limits.cpu"
    value = var.cert_manager_resources.limits.cpu
  }

  set {
    name  = "resources.limits.memory"
    value = var.cert_manager_resources.limits.memory
  }

  # Enable Prometheus metrics
  set {
    name  = "prometheus.enabled"
    value = "true"
  }

  set {
    name  = "prometheus.servicemonitor.enabled"
    value = "true"
  }

  # Enable leader election for HA
  set {
    name  = "global.leaderElection.namespace"
    value = kubernetes_namespace.cert_manager.metadata[0].name
  }

  depends_on = [kubernetes_namespace.cert_manager]

  timeout = 600
}

# ------------------------------------------------------------------------------
# cert-manager Cloud Credentials Secret (for DNS challenges)
# ------------------------------------------------------------------------------

resource "kubernetes_secret" "cert_manager_digitalocean" {
  count = var.dns_challenge_provider == "digitalocean" ? 1 : 0

  metadata {
    name      = "digitalocean-dns"
    namespace = kubernetes_namespace.cert_manager.metadata[0].name
  }

  data = {
    "access-token" = var.do_api_token != "" ? var.do_api_token : lookup(var.dns_challenge_credentials, "access-token", "")
  }

  depends_on = [kubernetes_namespace.cert_manager]
}

# ------------------------------------------------------------------------------
# ClusterIssuers (Let's Encrypt)
# ------------------------------------------------------------------------------

# Staging ClusterIssuer (for testing)
resource "kubectl_manifest" "letsencrypt_staging" {
  yaml_body = <<-YAML
    apiVersion: cert-manager.io/v1
    kind: ClusterIssuer
    metadata:
      name: letsencrypt-staging
      labels:
        app.kubernetes.io/managed-by: terraform
        environment: ${var.environment}
    spec:
      acme:
        server: ${var.letsencrypt_staging_server}
        email: ${var.letsencrypt_email}
        privateKeySecretRef:
          name: letsencrypt-staging
        solvers:
        - http01:
            ingress:
              class: nginx
          selector: {}
        - dns01:
            digitalocean:
              tokenSecretRef:
                name: digitalocean-dns
                key: access-token
          selector:
            dnsNames:
            - "*.${local.full_domain}"
            - "${local.full_domain}"
  YAML

  depends_on = [
    helm_release.cert_manager,
    kubernetes_secret.cert_manager_digitalocean,
  ]
}

# Production ClusterIssuer (for live certificates)
resource "kubectl_manifest" "letsencrypt_production" {
  yaml_body = <<-YAML
    apiVersion: cert-manager.io/v1
    kind: ClusterIssuer
    metadata:
      name: letsencrypt-production
      labels:
        app.kubernetes.io/managed-by: terraform
        environment: ${var.environment}
    spec:
      acme:
        server: ${var.letsencrypt_production_server}
        email: ${var.letsencrypt_email}
        privateKeySecretRef:
          name: letsencrypt-production
        solvers:
        - http01:
            ingress:
              class: nginx
          selector: {}
        - dns01:
            digitalocean:
              tokenSecretRef:
                name: digitalocean-dns
                key: access-token
          selector:
            dnsNames:
            - "*.${local.full_domain}"
            - "${local.full_domain}"
  YAML

  depends_on = [
    helm_release.cert_manager,
    kubernetes_secret.cert_manager_digitalocean,
  ]
}

# ------------------------------------------------------------------------------
# Wildcard Certificate
# ------------------------------------------------------------------------------

resource "kubectl_manifest" "wildcard_certificate" {
  count = var.enable_wildcard_cert ? 1 : 0

  yaml_body = <<-YAML
    apiVersion: cert-manager.io/v1
    kind: Certificate
    metadata:
      name: wildcard-${var.environment}-tls
      namespace: ${kubernetes_namespace.ingress_nginx.metadata[0].name}
      labels:
        app.kubernetes.io/managed-by: terraform
        environment: ${var.environment}
    spec:
      secretName: wildcard-${var.environment}-tls
      issuerRef:
        name: letsencrypt-production
        kind: ClusterIssuer
      dnsNames:
      - "*.${local.full_domain}"
      - "${local.full_domain}"
      usages:
      - digital signature
      - key encipherment
  YAML

  depends_on = [
    kubectl_manifest.letsencrypt_production,
  ]
}

# ------------------------------------------------------------------------------
# NGINX Ingress Controller Helm Release
# ------------------------------------------------------------------------------

resource "helm_release" "nginx_ingress" {
  name       = "nginx-ingress"
  repository = "https://kubernetes.github.io/ingress-nginx"
  chart      = "ingress-nginx"
  version    = var.nginx_ingress_version
  namespace  = kubernetes_namespace.ingress_nginx.metadata[0].name

  create_namespace = false

  # Controller configuration
  set {
    name  = "controller.replicaCount"
    value = var.nginx_replica_count
  }

  set {
    name  = "controller.ingressClassResource.name"
    value = "nginx"
  }

  set {
    name  = "controller.ingressClassResource.enabled"
    value = "true"
  }

  set {
    name  = "controller.ingressClassResource.default"
    value = "true"
  }

  set {
    name  = "controller.ingressClass"
    value = "nginx"
  }

  # SSL Passthrough for services that handle their own TLS
  set {
    name  = "controller.extraArgs.enable-ssl-passthrough"
    value = var.nginx_ssl_passthrough
  }

  # Service configuration
  set {
    name  = "controller.service.type"
    value = var.nginx_service_type
  }

  set {
    name  = "controller.service.annotations.service\.beta\.kubernetes\.io/do-loadbalancer-enable-proxy-protocol"
    value = "true"
  }

  set {
    name  = "controller.service.annotations.service\.beta\.kubernetes\.io/do-loadbalancer-healthcheck-port"
    value = "10254"
  }

  set {
    name  = "controller.service.annotations.service\.beta\.kubernetes\.io/do-loadbalancer-healthcheck-protocol"
    value = "http"
  }

  set {
    name  = "controller.service.annotations.service\.beta\.kubernetes\.io/do-loadbalancer-healthcheck-path"
    value = "/healthz"
  }

  # Static IP configuration (if provided)
  set {
    name  = "controller.service.loadBalancerIP"
    value = var.nginx_load_balancer_ip
  }

  # Resource configuration
  set {
    name  = "controller.resources.requests.cpu"
    value = var.nginx_resources.requests.cpu
  }

  set {
    name  = "controller.resources.requests.memory"
    value = var.nginx_resources.requests.memory
  }

  set {
    name  = "controller.resources.limits.cpu"
    value = var.nginx_resources.limits.cpu
  }

  set {
    name  = "controller.resources.limits.memory"
    value = var.nginx_resources.limits.memory
  }

  # Metrics and monitoring
  set {
    name  = "controller.metrics.enabled"
    value = var.nginx_metrics_enabled
  }

  set {
    name  = "controller.metrics.serviceMonitor.enabled"
    value = var.nginx_metrics_enabled
  }

  # Pod disruption budget for HA
  set {
    name  = "controller.podDisruptionBudget.enabled"
    value = var.environment == "production" ? "true" : "false"
  }

  set {
    name  = "controller.podDisruptionBudget.minAvailable"
    value = "1"
  }

  # Admission webhook (required for new features)
  set {
    name  = "controller.admissionWebhooks.enabled"
    value = "true"
  }

  # ConfigMap settings
  set {
    name  = "controller.config.proxy-body-size"
    value = "50m"
  }

  set {
    name  = "controller.config.proxy-read-timeout"
    value = "300"
  }

  set {
    name  = "controller.config.proxy-send-timeout"
    value = "300"
  }

  set {
    name  = "controller.config.use-forwarded-headers"
    value = "true"
  }

  set {
    name  = "controller.config.compute-full-forwarded-for"
    value = "true"
  }

  set {
    name  = "controller.config.use-proxy-protocol"
    value = "true"
  }

  # Topology spread for availability
  set {
    name  = "controller.topologySpreadConstraints[0].maxSkew"
    value = "1"
  }

  set {
    name  = "controller.topologySpreadConstraints[0].topologyKey"
    value = "topology.kubernetes.io/zone"
  }

  set {
    name  = "controller.topologySpreadConstraints[0].whenUnsatisfiable"
    value = "ScheduleAnyway"
  }

  set {
    name  = "controller.topologySpreadConstraints[0].labelSelector.matchLabels.app\.kubernetes\.io/name"
    value = "ingress-nginx"
  }

  depends_on = [
    kubernetes_namespace.ingress_nginx,
    helm_release.cert_manager,
  ]

  timeout = 600
}

# ------------------------------------------------------------------------------
# Ingress Class
# ------------------------------------------------------------------------------

resource "kubectl_manifest" "nginx_ingress_class" {
  yaml_body = <<-YAML
    apiVersion: networking.k8s.io/v1
    kind: IngressClass
    metadata:
      name: nginx
      labels:
        app.kubernetes.io/managed-by: terraform
        app.kubernetes.io/name: ingress-nginx
      annotations:
        ingressclass.kubernetes.io/is-default-class: "true"
    spec:
      controller: k8s.io/ingress-nginx
  YAML

  depends_on = [
    helm_release.nginx_ingress,
  ]
}

# ------------------------------------------------------------------------------
# Default Backend (Custom 404 page)
# ------------------------------------------------------------------------------

resource "kubernetes_deployment" "default_backend" {
  metadata {
    name      = "nginx-default-backend"
    namespace = kubernetes_namespace.ingress_nginx.metadata[0].name
    labels = merge(local.common_labels, {
      "app" = "nginx-default-backend"
    })
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "nginx-default-backend"
      }
    }

    template {
      metadata {
        labels = merge(local.common_labels, {
          "app" = "nginx-default-backend"
        })
      }

      spec {
        container {
          name  = "default-backend"
          image = "registry.k8s.io/ingress-nginx/nginx-errors:v1.9.4"
          
          port {
            container_port = 8080
            protocol       = "TCP"
          }

          resources {
            requests = {
              cpu    = "10m"
              memory = "16Mi"
            }
            limits = {
              cpu    = "50m"
              memory = "64Mi"
            }
          }

          env {
            name  = "DEBUG"
            value = "false"
          }
        }
      }
    }
  }

  depends_on = [
    kubernetes_namespace.ingress_nginx,
  ]
}

resource "kubernetes_service" "default_backend" {
  metadata {
    name      = "nginx-default-backend"
    namespace = kubernetes_namespace.ingress_nginx.metadata[0].name
    labels = merge(local.common_labels, {
      "app" = "nginx-default-backend"
    })
  }

  spec {
    selector = {
      app = "nginx-default-backend"
    }

    port {
      port        = 80
      target_port = 8080
      protocol    = "TCP"
    }

    type = "ClusterIP"
  }

  depends_on = [
    kubernetes_deployment.default_backend,
  ]
}

# ------------------------------------------------------------------------------
# Rate Limiting ConfigMap
# ------------------------------------------------------------------------------

resource "kubernetes_config_map" "nginx_config" {
  metadata {
    name      = "nginx-configuration"
    namespace = kubernetes_namespace.ingress_nginx.metadata[0].name
    labels    = local.common_labels
  }

  data = {
    "proxy-body-size"       = "50m"
    "proxy-read-timeout"    = "300"
    "proxy-send-timeout"    = "300"
    "use-forwarded-headers" = "true"
    "compute-full-forwarded-for" = "true"
    "use-proxy-protocol"    = "true"
    "limit-rps"             = tostring(var.nginx_rate_limit_rps)
    "limit-connections"     = tostring(var.nginx_rate_limit_burst)
  }

  depends_on = [
    kubernetes_namespace.ingress_nginx,
  ]
}

# ------------------------------------------------------------------------------
# Test Ingress Resource (Optional - for verification)
# ------------------------------------------------------------------------------

resource "kubernetes_ingress_v1" "test_ingress" {
  count = var.environment == "staging" ? 1 : 0

  metadata {
    name      = "test-ingress"
    namespace = kubernetes_namespace.ingress_nginx.metadata[0].name
    annotations = merge(local.nginx_annotations, {
      "cert-manager.io/cluster-issuer" = "letsencrypt-staging"
    })
  }

  spec {
    ingress_class_name = "nginx"

    tls {
      hosts       = ["test.${local.full_domain}"]
      secret_name = "test-tls-secret"
    }

    rule {
      host = "test.${local.full_domain}"

      http {
        path {
          path = "/"
          backend {
            service {
              name = kubernetes_service.default_backend.metadata[0].name
              port {
                number = 80
              }
            }
          }
        }
      }
    }
  }

  depends_on = [
    helm_release.nginx_ingress,
    kubectl_manifest.nginx_ingress_class,
  ]
}

# ------------------------------------------------------------------------------
# Data Sources
# ------------------------------------------------------------------------------

# Get ingress controller service info
data "kubernetes_service" "nginx_ingress" {
  metadata {
    name      = "nginx-ingress-ingress-nginx-controller"
    namespace = kubernetes_namespace.ingress_nginx.metadata[0].name
  }

  depends_on = [
    helm_release.nginx_ingress,
  ]
}

# ------------------------------------------------------------------------------
# Outputs
# ------------------------------------------------------------------------------

output "ingress_namespace" {
  description = "Namespace where ingress controller is deployed"
  value       = kubernetes_namespace.ingress_nginx.metadata[0].name
  sensitive   = false
}

output "cert_manager_namespace" {
  description = "Namespace where cert-manager is deployed"
  value       = kubernetes_namespace.cert_manager.metadata[0].name
  sensitive   = false
}

output "cluster_issuer_staging" {
  description = "Name of the staging Let's Encrypt ClusterIssuer"
  value       = "letsencrypt-staging"
  sensitive   = false
}

output "cluster_issuer_production" {
  description = "Name of the production Let's Encrypt ClusterIssuer"
  value       = "letsencrypt-production"
  sensitive   = false
}

output "wildcard_certificate_name" {
  description = "Name of the wildcard certificate resource"
  value       = var.enable_wildcard_cert ? "wildcard-${var.environment}-tls" : null
  sensitive   = false
}

output "wildcard_certificate_secret" {
  description = "Secret name containing the wildcard certificate"
  value       = var.enable_wildcard_cert ? "wildcard-${var.environment}-tls" : null
  sensitive   = false
}

output "wildcard_domains" {
  description = "Domains covered by the wildcard certificate"
  value       = var.enable_wildcard_cert ? [local.full_domain, local.wildcard_domain] : []
  sensitive   = false
}

output "ingress_class_name" {
  description = "Name of the NGINX IngressClass"
  value       = "nginx"
  sensitive   = false
}

output "ingress_controller_service" {
  description = "Service name of the NGINX ingress controller"
  value       = "nginx-ingress-ingress-nginx-controller"
  sensitive   = false
}

output "ingress_load_balancer_ip" {
  description = "External IP address of the ingress load balancer"
  value       = try(data.kubernetes_service.nginx_ingress.status[0].load_balancer[0].ingress[0].ip, "Pending")
  sensitive   = false
}

output "ingress_load_balancer_hostname" {
  description = "External hostname of the ingress load balancer"
  value       = try(data.kubernetes_service.nginx_ingress.status[0].load_balancer[0].ingress[0].hostname, "Pending")
  sensitive   = false
}

output "domain_name" {
  description = "Full domain name for the environment"
  value       = local.full_domain
  sensitive   = false
}

output "default_backend_service" {
  description = "Service name for default backend"
  value       = kubernetes_service.default_backend.metadata[0].name
  sensitive   = false
}

output "rate_limits" {
  description = "Configured rate limits"
  value = {
    requests_per_second = var.nginx_rate_limit_rps
    burst_size         = var.nginx_rate_limit_burst
  }
  sensitive = false
}

output "ingress_summary" {
  description = "Summary of ingress configuration"
  value = {
    controller_version = var.nginx_ingress_version
    cert_manager_version = var.cert_manager_version
    replica_count = var.nginx_replica_count
    domain = local.full_domain
    tls_enabled = true
    wildcard_enabled = var.enable_wildcard_cert
    metrics_enabled = var.nginx_metrics_enabled
    ssl_passthrough = var.nginx_ssl_passthrough
  }
  sensitive = false
}

# ------------------------------------------------------------------------------
# Documentation
# ------------------------------------------------------------------------------

/*
ASSUMPTIONS:
1. Kubernetes cluster is already provisioned and accessible
2. DigitalOcean API token has DNS management permissions
3. Domain (khanect.io) is managed via DigitalOcean DNS
4. Helm and kubectl providers are configured with cluster credentials
5. cert-manager CRDs are installed during Helm deployment

ARCHITECTURE:
- cert-manager handles ACME certificate issuance
- Let's Encrypt staging issuer for testing
- Let's Encrypt production issuer for live certificates
- DNS-01 challenge for wildcard certificates (*.khanect.io)
- HTTP-01 challenge for standard certificates
- NGINX Ingress Controller as the entry point
- Default backend provides custom 404 pages
- SSL passthrough enabled for services handling their own TLS
- Proxy protocol enabled for proper client IP preservation

INGRESS USAGE:

# Basic ingress with TLS
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-app
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-production"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - app.staging.khanect.io
    secretName: app-tls
  rules:
  - host: app.staging.khanect.io
    http:
      paths:
      - path: /
        backend:
          service:
            name: my-service
            port:
              number: 80

# Using wildcard certificate
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: my-app
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - app.staging.khanect.io
    secretName: wildcard-staging-tls  # Pre-created wildcard cert
  rules:
  - host: app.staging.khanect.io
    http:
      paths:
      - path: /
        backend:
          service:
            name: my-service
            port:
              number: 80

USAGE EXAMPLES:

# Deploy with cluster credentials
terraform apply \
  -var="environment=staging" \
  -var="cluster_endpoint=https://..." \
  -var="cluster_token=..." \
  -var="cluster_ca_certificate=..." \
  -var="do_api_token=$DIGITALOCEAN_TOKEN"

# Production with custom domain
terraform apply \
  -var="environment=production" \
  -var="domain_name=khanect.io" \
  -var="nginx_replica_count=3" \
  -var="nginx_resources={requests={cpu=\"200m\",memory=\"256Mi\"},limits={cpu=\"2000m\",memory=\"1Gi\"}}"

# Staging without wildcard
terraform apply \
  -var="environment=staging" \
  -var="enable_wildcard_cert=false"

SECURITY NOTES:
- Staging issuer should be used for all testing
- Production issuer has rate limits (50 certs/domain/week)
- DNS challenges require DO API token with write access
- SSL passthrough bypasses some ingress features
- Rate limiting is configured at ingress level

CERTIFICATE MANAGEMENT:
- Certificates auto-renew 30 days before expiry
- Wildcard certificates reduce management overhead
- Use kubectl describe certificate <name> for troubleshooting
- Check cert-manager logs: kubectl logs -n cert-manager deployment/cert-manager

MONITORING:
- Prometheus metrics enabled on :10254/metrics
- ServiceMonitor resources created for Prometheus Operator
- Access logs available via kubectl logs
*/
