# Managed PostgreSQL — DISABLED (using CloudNativePG in-cluster instead)
# Uncomment to switch back to DO Managed PG ($30/mo)
# CloudNativePG manifests: infra/k8s/supabase/cloudnative-pg.yaml

# resource "digitalocean_database_cluster" "pg" {
#   name                 = "${var.project_name}-${var.environment}-pg"
#   engine               = "pg"
#   version              = var.pg_version
#   size                 = var.pg_size
#   region               = var.region
#   node_count           = 1
#   private_network_uuid = digitalocean_vpc.main.id
#
#   tags = local.tags
# }
#
# # --- Encore backend databases ---
#
# resource "digitalocean_database_db" "agent" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "agent"
# }
#
# resource "digitalocean_database_db" "abdm" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "abdm"
# }
#
# resource "digitalocean_database_db" "appointments" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "appointments"
# }
#
# resource "digitalocean_database_db" "billing" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "billing"
# }
#
# resource "digitalocean_database_db" "inventory" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "inventory"
# }
#
# resource "digitalocean_database_db" "jobs" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "jobs"
# }
#
# resource "digitalocean_database_db" "patients" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "patients"
# }
#
# resource "digitalocean_database_db" "reports" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "reports"
# }
#
# # --- Supabase web database ---
#
# resource "digitalocean_database_db" "supabase_web" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "supabase_web"
# }
#
# # --- Database users ---
#
# resource "digitalocean_database_user" "encore_backend" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "encore_backend"
# }
#
# resource "digitalocean_database_user" "supabase_services" {
#   cluster_id = digitalocean_database_cluster.pg.id
#   name       = "supabase_services"
# }
#
# # --- Firewall: restrict to DOKS cluster + VPS IP ---
#
# resource "digitalocean_database_firewall" "pg" {
#   cluster_id = digitalocean_database_cluster.pg.id
#
#   rule {
#     type  = "k8s"
#     value = digitalocean_kubernetes_cluster.omni.id
#   }
#
#   dynamic "rule" {
#     for_each = var.allowed_admin_cidrs
#     content {
#       type  = "ip_addr"
#       value = rule.value
#     }
#   }
# }
#
# # --- Outputs ---
#
# output "pg_host" {
#   value = digitalocean_database_cluster.pg.private_host
# }
#
# output "pg_port" {
#   value = digitalocean_database_cluster.pg.port
# }
#
# output "pg_ca_cert" {
#   value     = digitalocean_database_cluster.pg.urn
#   sensitive = true
# }
#
# output "pg_encore_password" {
#   value     = digitalocean_database_user.encore_backend.password
#   sensitive = true
# }
#
# output "pg_supabase_password" {
#   value     = digitalocean_database_user.supabase_services.password
#   sensitive = true
# }
