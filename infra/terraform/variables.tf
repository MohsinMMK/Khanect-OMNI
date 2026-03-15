variable "do_token" {
  description = "DigitalOcean API token"
  type        = string
  sensitive   = true
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "staging"

  validation {
    condition     = contains(["staging", "production"], var.environment)
    error_message = "environment must be staging or production"
  }
}

variable "project_name" {
  description = "Project slug"
  type        = string
  default     = "khanect-omni"
}

variable "region" {
  description = "Primary DigitalOcean region"
  type        = string
  default     = "blr1"
}

variable "vpc_cidr" {
  description = "VPC network range"
  type        = string
  default     = "10.10.0.0/16"
}

variable "allowed_admin_cidrs" {
  description = "CIDRs allowed to SSH to nodes"
  type        = list(string)
  default     = []
}

variable "k8s_version" {
  description = "DOKS Kubernetes version"
  type        = string
  default     = "1.32.13-do.0"
}

variable "system_node_size" {
  description = "System pool size"
  type        = string
  default     = "s-2vcpu-4gb"
}

variable "system_node_count" {
  description = "System pool initial count"
  type        = number
  default     = 2
}

variable "system_node_min" {
  description = "System pool minimum nodes"
  type        = number
  default     = 2
}

variable "system_node_max" {
  description = "System pool maximum nodes"
  type        = number
  default     = 4
}

variable "app_node_size" {
  description = "Application pool size"
  type        = string
  default     = "s-4vcpu-8gb"
}

variable "app_node_count" {
  description = "Application pool initial count"
  type        = number
  default     = 3
}

variable "app_node_min" {
  description = "Application pool minimum nodes"
  type        = number
  default     = 3
}

variable "app_node_max" {
  description = "Application pool maximum nodes"
  type        = number
  default     = 10
}

variable "registry_name" {
  description = "Container registry name"
  type        = string
  default     = "khanect-omni"
}

variable "registry_tier" {
  description = "Container registry tier"
  type        = string
  default     = "starter"
}

variable "spaces_region" {
  description = "Spaces region"
  type        = string
  default     = "blr1"
}

variable "redis_version" {
  description = "Managed Redis version"
  type        = string
  default     = "7"
}

variable "redis_size" {
  description = "Managed Redis node size"
  type        = string
  default     = "db-s-1vcpu-1gb"
}

variable "redis_node_count" {
  description = "Managed Redis node count"
  type        = number
  default     = 1
}

variable "pg_version" {
  description = "Managed PostgreSQL version"
  type        = string
  default     = "16"
}

variable "pg_size" {
  description = "Managed PostgreSQL node size"
  type        = string
  default     = "db-s-1vcpu-2gb"
}
