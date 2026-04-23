# Minimal 1-hospital testing environment
# Usage: terraform apply -var-file="testing.tfvars" -var="do_token=YOUR_TOKEN"

environment = "production"
region      = "blr1"

# Single pool — skip separate system pool for testing
k8s_version      = "1.32.13-do.0"
system_node_size  = "s-2vcpu-4gb"
system_node_count = 1
system_node_min   = 1
system_node_max   = 1

app_node_size  = "s-4vcpu-8gb"
app_node_count = 1
app_node_min   = 1
app_node_max   = 2

# Skip managed Redis for testing (use in-cluster instead)
# Keeping it minimal — comment out redis.tf if you want to skip entirely
redis_size       = "db-s-1vcpu-1gb"
redis_node_count = 1

# Container registry
registry_tier = "starter"

# Managed PostgreSQL (DPDP-compliant, BLR1)
pg_size = "db-s-1vcpu-2gb"
