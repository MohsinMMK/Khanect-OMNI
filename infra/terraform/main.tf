terraform {
  required_version = ">= 1.15.5, < 1.16.0"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = ">= 2.87.0, < 3.0.0"
    }
  }
}

provider "digitalocean" {
  token = var.do_token
}

locals {
  name_prefix = "${var.project_name}-${var.environment}"
  tags        = [var.project_name, var.environment, "managed-by-terraform"]
}

resource "digitalocean_vpc" "main" {
  name     = "${local.name_prefix}-vpc"
  region   = var.region
  ip_range = var.vpc_cidr
}

resource "digitalocean_container_registry" "main" {
  name                   = var.registry_name
  subscription_tier_slug = var.registry_tier
}

resource "digitalocean_firewall" "k8s_nodes" {
  name = "${local.name_prefix}-k8s-fw"

  # Reference K8s node tag created by the cluster, not the environment tag
  tags = ["${var.project_name}-k8s-node"]

  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = var.allowed_admin_cidrs
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "80"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "443"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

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
