# Managed Redis/Valkey — disabled for testing
# BLR1 supports "valkey" (Redis-compatible), not "redis"
# Uncomment and switch engine to "valkey" when needed for production
#
# resource "digitalocean_database_cluster" "redis" {
#   name                 = "${var.project_name}-${var.environment}-redis"
#   engine               = "valkey"
#   version              = "8"
#   size                 = var.redis_size
#   region               = var.region
#   node_count           = var.redis_node_count
#   private_network_uuid = digitalocean_vpc.main.id
# }
#
# output "redis_host" {
#   value = digitalocean_database_cluster.redis.host
# }
#
# output "redis_port" {
#   value = digitalocean_database_cluster.redis.port
# }
