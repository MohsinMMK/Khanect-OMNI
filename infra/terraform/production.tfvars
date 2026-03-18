# Production environment — HA for 5-10 hospital multi-tenant workload
# Usage: terraform apply -var-file="production.tfvars" -var="do_token=$DO_TOKEN"
#
# IMPORTANT: Use a separate workspace to isolate state from staging:
#   terraform workspace new production 2>/dev/null || terraform workspace select production

environment = "production"
region      = "blr1"

# HA system pool (CNPG, Supabase services, cert-manager, monitoring)
k8s_version       = "1.32.13-do.0"
system_node_size  = "s-2vcpu-4gb"
system_node_count = 2
system_node_min   = 2
system_node_max   = 3

# HA app pool (backend pods — 3 replicas + topology spread need 3+ nodes)
app_node_size  = "s-4vcpu-8gb"
app_node_count = 3
app_node_min   = 3
app_node_max   = 5

# Shared container registry (already exists from staging — starter tier is shared)
registry_tier = "starter"

# Managed PG/Redis not used — CloudNativePG + in-cluster Redis instead
# These values are required by variables.tf but the resources are commented out
redis_size       = "db-s-1vcpu-1gb"
redis_node_count = 1
pg_size          = "db-s-1vcpu-2gb"
