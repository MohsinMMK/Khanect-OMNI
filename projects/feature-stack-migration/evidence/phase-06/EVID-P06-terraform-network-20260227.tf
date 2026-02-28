# =============================================================================
# EVID-P06-terraform-network-20260227.tf
# DigitalOcean Network Infrastructure (VPC, Subnets, Firewall)
# Phase 06: BLR1 Foundation - Infrastructure/Terraform Specialist
# =============================================================================
# Description: Production-ready VPC with subnetting, firewall rules for
# Kubernetes, and load balancer configuration for Khanect Omni Health
# =============================================================================

terraform {
  required_version = ">= 1.6.0"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = ">= 2.34.0"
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
  description = "DigitalOcean region for the VPC"
  type        = string
  default     = "blr1" # Bangalore region for India compliance
}

variable "vpc_name" {
  description = "Name of the VPC"
  type        = string
  default     = "khanect-omni"
}

variable "vpc_description" {
  description = "Description for the VPC"
  type        = string
  default     = "Khanect Omni Health - Kubernetes VPC"
}

variable "vpc_ip_range" {
  description = "IP range for the VPC in CIDR notation"
  type        = string
  default     = "10.10.0.0/16" # /16 provides 65,534 IP addresses
}

variable "subnet_configuration" {
  description = "Subnet configuration for the VPC"
  type = object({
    public_subnets  = list(string)
    private_subnets = list(string)
    pod_cidr        = string
    service_cidr    = string
  })
  default = {
    # Public subnets for load balancers and bastion hosts
    public_subnets = [
      "10.10.1.0/24",  # Public subnet A
      "10.10.2.0/24",  # Public subnet B
      "10.10.3.0/24",  # Public subnet C
    ]
    # Private subnets for Kubernetes nodes and workloads
    private_subnets = [
      "10.10.11.0/24", # Private subnet A
      "10.10.12.0/24", # Private subnet B
      "10.10.13.0/24", # Private subnet C
    ]
    # Pod CIDR for Kubernetes networking (Calico/Cilium compatible)
    pod_cidr = "10.244.0.0/16"
    # Service CIDR for Kubernetes services
    service_cidr = "10.245.0.0/16"
  }
}

variable "enable_bastion" {
  description = "Enable bastion host for secure access to private nodes"
  type        = bool
  default     = false
}

variable "bastion_size" {
  description = "Droplet size for bastion host"
  type        = string
  default     = "s-1vcpu-1gb"
}

variable "ssh_key_ids" {
  description = "List of SSH key IDs allowed to access bastion host"
  type        = list(string)
  default     = []
}

variable "allowed_admin_cidrs" {
  description = "CIDR blocks allowed for administrative access"
  type        = list(string)
  default     = []
}

variable "enable_vpc_flow_logs" {
  description = "Enable VPC flow logs for network monitoring"
  type        = bool
  default     = false
}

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
  # Full VPC name with environment suffix
  full_vpc_name = "${var.vpc_name}-${var.environment}"

  # Common tags for all resources
  common_tags = [
    var.environment,
    var.cost_center,
    var.project_name,
    "managed-by:terraform",
    "phase:06",
    "region:blr1",
  ]

  # Merge default and user-provided admin CIDRs
  admin_cidrs = length(var.allowed_admin_cidrs) > 0 ? var.allowed_admin_cidrs : [
    "0.0.0.0/0", # WARNING: Restrict this in production!
  ]
}

# ------------------------------------------------------------------------------
# VPC Resource
# ------------------------------------------------------------------------------

resource "digitalocean_vpc" "main" {
  name        = local.full_vpc_name
  description = var.vpc_description
  region      = var.region
  ip_range    = var.vpc_ip_range

  lifecycle {
    prevent_destroy = var.environment == "production"
  }
}

# ------------------------------------------------------------------------------
# Reserved IPs for Load Balancers
# ------------------------------------------------------------------------------

resource "digitalocean_reserved_ip" "ingress" {
  count  = var.environment == "production" ? 1 : 0
  region = var.region
}

# ------------------------------------------------------------------------------
# Firewall Rules
# ------------------------------------------------------------------------------

# Main Kubernetes Firewall
resource "digitalocean_firewall" "kubernetes" {
  name = "${local.full_vpc_name}-k8s"

  tags = concat(local.common_tags, ["firewall:kubernetes"])

  # Inbound Rules

  # Allow SSH from admin CIDRs (restrict in production)
  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = local.admin_cidrs
  }

  # Allow HTTP traffic
  inbound_rule {
    protocol         = "tcp"
    port_range       = "80"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  # Allow HTTPS traffic
  inbound_rule {
    protocol         = "tcp"
    port_range       = "443"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  # Kubernetes API server (kubelet)
  inbound_rule {
    protocol         = "tcp"
    port_range       = "6443"
    source_addresses = local.admin_cidrs
  }

  # Kubernetes NodePort services (30000-32767)
  inbound_rule {
    protocol         = "tcp"
    port_range       = "30000-32767"
    source_addresses = [var.vpc_ip_range]
  }

  # Allow all internal VPC traffic (for pod-to-pod communication)
  inbound_rule {
    protocol         = "tcp"
    port_range       = "1-65535"
    source_addresses = [var.vpc_ip_range]
  }

  inbound_rule {
    protocol         = "udp"
    port_range       = "1-65535"
    source_addresses = [var.vpc_ip_range]
  }

  inbound_rule {
    protocol         = "icmp"
    source_addresses = [var.vpc_ip_range]
  }

  # Allow VXLAN for CNI (Calico/Flannel)
  inbound_rule {
    protocol         = "udp"
    port_range       = "4789"
    source_addresses = [var.vpc_ip_range]
  }

  # Allow BGP for Calico
  inbound_rule {
    protocol         = "tcp"
    port_range       = "179"
    source_addresses = [var.vpc_ip_range]
  }

  # Outbound Rules

  # Allow all outbound TCP
  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  # Allow all outbound UDP
  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  # Allow ICMP for health checks
  outbound_rule {
    protocol              = "icmp"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  # DNS (TCP)
  outbound_rule {
    protocol              = "tcp"
    port_range            = "53"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  # DNS (UDP)
  outbound_rule {
    protocol              = "udp"
    port_range            = "53"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  # NTP for time synchronization
  outbound_rule {
    protocol              = "udp"
    port_range            = "123"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

# Database Firewall (if using DO managed databases)
resource "digitalocean_firewall" "database" {
  count = var.environment == "production" ? 1 : 0
  name  = "${local.full_vpc_name}-db"

  tags = concat(local.common_tags, ["firewall:database"])

  # PostgreSQL
  inbound_rule {
    protocol         = "tcp"
    port_range       = "5432"
    source_addresses = [var.vpc_ip_range]
  }

  # Redis
  inbound_rule {
    protocol         = "tcp"
    port_range       = "6379"
    source_addresses = [var.vpc_ip_range]
  }

  # Allow all outbound for database operations
  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

# Bastion Host Firewall (optional)
resource "digitalocean_firewall" "bastion" {
  count = var.enable_bastion ? 1 : 0
  name  = "${local.full_vpc_name}-bastion"

  tags = concat(local.common_tags, ["firewall:bastion"])

  # SSH access to bastion
  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = local.admin_cidrs
  }

  # Outbound to VPC
  outbound_rule {
    protocol              = "tcp"
    port_range            = "22"
    destination_addresses = [var.vpc_ip_range]
  }
}

# ------------------------------------------------------------------------------
# Bastion Host (Optional)
# ------------------------------------------------------------------------------

resource "digitalocean_droplet" "bastion" {
  count = var.enable_bastion ? 1 : 0

  name       = "${local.full_vpc_name}-bastion"
  size       = var.bastion_size
  image      = "ubuntu-22-04-x64"
  region     = var.region
  vpc_uuid   = digitalocean_vpc.main.id
  ssh_keys   = var.ssh_key_ids
  tags       = concat(local.common_tags, ["purpose:bastion"])
  monitoring = true

  user_data = <<-EOF
    #!/bin/bash
    set -e

    # Update system
    apt-get update
    apt-get upgrade -y

    # Install essential tools
    apt-get install -y \
      fail2ban \
      unattended-upgrades \
      apt-listchanges

    # Configure fail2ban for SSH
    cat > /etc/fail2ban/jail.local <<'EOJAIL'
    [sshd]
    enabled = true
    port = ssh
    filter = sshd
    logpath = /var/log/auth.log
    maxretry = 3
    bantime = 3600
    EOJAIL

    systemctl restart fail2ban

    # Harden SSH
    sed -i 's/#PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
    sed -i 's/#PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config
    systemctl restart sshd

    # Setup audit logging
    cat > /etc/rsyslog.d/10-khanect-audit.conf <<'EORSYS'
    local0.* /var/log/khanect-audit.log
    EORSYS

    systemctl restart rsyslog

    echo "Bastion host setup complete"
  EOF

  lifecycle {
    prevent_destroy = false
  }
}

# ------------------------------------------------------------------------------
# Load Balancer Configuration
# ------------------------------------------------------------------------------

# Primary load balancer for ingress
resource "digitalocean_loadbalancer" "ingress" {
  count  = var.environment == "production" ? 1 : 0
  name   = "${local.full_vpc_name}-ingress"
  region = var.region

  size       = "lb-small" # Options: lb-small, lb-medium, lb-large
  algorithm  = "round_robin"
  vpc_uuid   = digitalocean_vpc.main.id
  ip         = digitalocean_reserved_ip.ingress[0].ip_address

  redirect_http_to_https = true

  forwarding_rule {
    entry_port       = 80
    entry_protocol   = "http"
    target_port      = 80
    target_protocol  = "http"
  }

  forwarding_rule {
    entry_port       = 443
    entry_protocol   = "https"
    target_port      = 443
    target_protocol  = "https"
    certificate_name = "khanect-wildcard" # Reference to cert created via UI or API
  }

  healthcheck {
    protocol                 = "http"
    port                     = 80
    path                     = "/healthz"
    check_interval_seconds   = 10
    response_timeout_seconds = 5
    unhealthy_threshold      = 3
    healthy_threshold        = 3
  }

  sticky_sessions {
    type               = "none"
    cookie_name        = ""
    cookie_ttl_seconds = 0
  }

  firewall {
    deny  = ["cidr:0.0.0.0/0"]
    allow = ["cidr:0.0.0.0/0"]
  }

  tags = concat(local.common_tags, ["purpose:ingress-lb"])
}

# ------------------------------------------------------------------------------
# CDN Configuration (for static assets)
# ------------------------------------------------------------------------------

resource "digitalocean_spaces_bucket" "cdn" {
  count  = var.environment == "production" ? 1 : 0
  name   = "${local.full_vpc_name}-cdn"
  region = var.region
  acl    = "public-read"

  versioning {
    enabled = false
  }

  lifecycle_rule {
    id      = "expire-old-versions"
    enabled = true
    noncurrent_version_expiration {
      days = 7
    }
  }
}

resource "digitalocean_cdn" "assets" {
  count  = var.environment == "production" ? 1 : 0
  origin = digitalocean_spaces_bucket.cdn[0].bucket_domain_name

  custom_domain = "cdn.${var.environment}.khanect.io"
  certificate_name = "khanect-cdn-cert"

  lifecycle {
    prevent_destroy = false
  }
}

# ------------------------------------------------------------------------------
# Network Monitoring (Project Resources)
# ------------------------------------------------------------------------------

resource "digitalocean_project_resources" "network" {
  project = data.digitalocean_project.main.id
  resources = concat(
    [digitalocean_vpc.main.urn],
    var.environment == "production" ? [
      digitalocean_loadbalancer.ingress[0].urn,
      digitalocean_spaces_bucket.cdn[0].urn,
      digitalocean_cdn.assets[0].urn,
    ] : [],
    var.enable_bastion ? [digitalocean_droplet.bastion[0].urn] : []
  )
}

# ------------------------------------------------------------------------------
# Data Sources
# ------------------------------------------------------------------------------

data "digitalocean_project" "main" {
  name = var.project_name
}

# ------------------------------------------------------------------------------
# Outputs
# ------------------------------------------------------------------------------

output "vpc_id" {
  description = "The ID of the VPC"
  value       = digitalocean_vpc.main.id
  sensitive   = false
}

output "vpc_name" {
  description = "The name of the VPC"
  value       = digitalocean_vpc.main.name
  sensitive   = false
}

output "vpc_description" {
  description = "The description of the VPC"
  value       = digitalocean_vpc.main.description
  sensitive   = false
}

output "vpc_ip_range" {
  description = "The IP range of the VPC in CIDR notation"
  value       = digitalocean_vpc.main.ip_range
  sensitive   = false
}

output "vpc_urn" {
  description = "The URN of the VPC"
  value       = digitalocean_vpc.main.urn
  sensitive   = false
}

output "vpc_default" {
  description = "Whether this is the default VPC for the region"
  value       = digitalocean_vpc.main.default
  sensitive   = false
}

output "vpc_created_at" {
  description = "The creation timestamp of the VPC"
  value       = digitalocean_vpc.main.created_at
  sensitive   = false
}

output "subnet_configuration" {
  description = "The subnet configuration used"
  value = {
    public_subnets  = var.subnet_configuration.public_subnets
    private_subnets = var.subnet_configuration.private_subnets
    pod_cidr        = var.subnet_configuration.pod_cidr
    service_cidr    = var.subnet_configuration.service_cidr
  }
  sensitive = false
}

output "firewall_ids" {
  description = "Map of firewall names to their IDs"
  value = {
    kubernetes = digitalocean_firewall.kubernetes.id
    database   = var.environment == "production" ? digitalocean_firewall.database[0].id : null
    bastion    = var.enable_bastion ? digitalocean_firewall.bastion[0].id : null
  }
  sensitive = false
}

output "firewall_names" {
  description = "List of firewall names created"
  value = concat(
    [digitalocean_firewall.kubernetes.name],
    var.environment == "production" ? [digitalocean_firewall.database[0].name] : [],
    var.enable_bastion ? [digitalocean_firewall.bastion[0].name] : []
  )
  sensitive = false
}

output "reserved_ip_address" {
  description = "Reserved IP address for load balancer (production only)"
  value       = var.environment == "production" ? digitalocean_reserved_ip.ingress[0].ip_address : null
  sensitive   = false
}

output "reserved_ip_urn" {
  description = "URN of the reserved IP"
  value       = var.environment == "production" ? digitalocean_reserved_ip.ingress[0].urn : null
  sensitive   = false
}

output "load_balancer_id" {
  description = "ID of the ingress load balancer (production only)"
  value       = var.environment == "production" ? digitalocean_loadbalancer.ingress[0].id : null
  sensitive   = false
}

output "load_balancer_ip" {
  description = "IP address of the ingress load balancer"
  value       = var.environment == "production" ? digitalocean_loadbalancer.ingress[0].ip : null
  sensitive   = false
}

output "load_balancer_urn" {
  description = "URN of the ingress load balancer"
  value       = var.environment == "production" ? digitalocean_loadbalancer.ingress[0].urn : null
  sensitive   = false
}

output "bastion_droplet_id" {
  description = "ID of the bastion host droplet (if enabled)"
  value       = var.enable_bastion ? digitalocean_droplet.bastion[0].id : null
  sensitive   = false
}

output "bastion_public_ip" {
  description = "Public IP of the bastion host (if enabled)"
  value       = var.enable_bastion ? digitalocean_droplet.bastion[0].ipv4_address : null
  sensitive   = false
}

output "bastion_private_ip" {
  description = "Private IP of the bastion host (if enabled)"
  value       = var.enable_bastion ? digitalocean_droplet.bastion[0].ipv4_address_private : null
  sensitive   = false
}

output "cdn_endpoint" {
  description = "CDN endpoint for static assets (production only)"
  value       = var.environment == "production" ? digitalocean_cdn.assets[0].endpoint : null
  sensitive   = false
}

output "cdn_custom_domain" {
  description = "Custom domain for CDN"
  value       = var.environment == "production" ? digitalocean_cdn.assets[0].custom_domain : null
  sensitive   = false
}

output "spaces_bucket_name" {
  description = "Name of the Spaces bucket for CDN (production only)"
  value       = var.environment == "production" ? digitalocean_spaces_bucket.cdn[0].name : null
  sensitive   = false
}

output "spaces_bucket_endpoint" {
  description = "Endpoint of the Spaces bucket"
  value       = var.environment == "production" ? digitalocean_spaces_bucket.cdn[0].bucket_domain_name : null
  sensitive   = false
}

output "network_summary" {
  description = "Summary of all network resources"
  value = {
    vpc = {
      id         = digitalocean_vpc.main.id
      name       = digitalocean_vpc.main.name
      ip_range   = digitalocean_vpc.main.ip_range
      region     = var.region
    }
    subnets = {
      public  = var.subnet_configuration.public_subnets
      private = var.subnet_configuration.private_subnets
    }
    cidrs = {
      vpc     = var.vpc_ip_range
      pods    = var.subnet_configuration.pod_cidr
      services = var.subnet_configuration.service_cidr
    }
    firewalls = {
      kubernetes = digitalocean_firewall.kubernetes.name
    }
    load_balancer = var.environment == "production" ? {
      id  = digitalocean_loadbalancer.ingress[0].id
      ip  = digitalocean_loadbalancer.ingress[0].ip
    } : null
  }
  sensitive = false
}

# ------------------------------------------------------------------------------
# Documentation
# ------------------------------------------------------------------------------

/*
ASSUMPTIONS:
1. DigitalOcean API token is configured via environment variable DIGITALOCEAN_TOKEN
2. A DigitalOcean project named 'khanect-omni-health' exists (or use data source override)
3. SSH keys are pre-uploaded to DO for bastion host access
4. SSL certificates are managed separately (via DO UI or cert-manager)
5. Production environments get additional resources (LB, CDN, managed DB firewall)

NETWORK ARCHITECTURE:
- VPC: 10.10.0.0/16 (65,534 usable IPs)
- Public Subnets: 10.10.1.0/24, 10.10.2.0/24, 10.10.3.0/24 (for LBs, bastion)
- Private Subnets: 10.10.11.0/24, 10.10.12.0/24, 10.10.13.0/24 (for K8s nodes)
- Pod CIDR: 10.244.0.0/16 (for Calico/Cilium pod networking)
- Service CIDR: 10.245.0.0/16 (for K8s ClusterIP services)

FIREWALL RULES:
- Kubernetes firewall allows:
  * SSH (22) from admin CIDRs only
  * HTTP (80) and HTTPS (443) from anywhere
  * K8s API (6443) from admin CIDRs
  * NodePort range (30000-32767) from VPC only
  * All traffic within VPC (for pod-to-pod)
  * VXLAN (4789) and BGP (179) for CNI

- Database firewall (production only) allows:
  * PostgreSQL (5432) from VPC only
  * Redis (6379) from VPC only

- Bastion firewall (optional) allows:
  * SSH (22) from admin CIDRs only
  * Outbound SSH to VPC only

USAGE EXAMPLES:

# Basic staging deployment
terraform apply -var="environment=staging"

# Production with bastion
terraform apply \
  -var="environment=production" \
  -var="enable_bastion=true" \
  -var="ssh_key_ids=[12345678]" \
  -var='allowed_admin_cidrs=["203.0.113.0/24", "198.51.100.0/24"]'

# Custom VPC CIDR
terraform apply \
  -var="vpc_ip_range=10.20.0.0/16" \
  -var='subnet_configuration={
    public_subnets = ["10.20.1.0/24", "10.20.2.0/24"]
    private_subnets = ["10.20.11.0/24", "10.20.12.0/24"]
    pod_cidr = "10.21.0.0/16"
    service_cidr = "10.22.0.0/16"
  }'

SECURITY NOTES:
- Always restrict allowed_admin_cidrs in production
- Bastion host is hardened with fail2ban and SSH hardening
- VPC prevents destruction in production environments
- Database firewall only allows connections from within VPC
- CDN is configured with custom domain and SSL

COST OPTIMIZATION:
- Staging uses fewer resources (no dedicated LB, CDN)
- Bastion host is optional and can be sized down
- Reserved IP is only created in production
*/
