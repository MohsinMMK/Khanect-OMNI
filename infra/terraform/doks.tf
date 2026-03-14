resource "digitalocean_kubernetes_cluster" "omni" {
  name         = "${var.project_name}-${var.environment}"
  region       = var.region
  version      = var.k8s_version
  vpc_uuid     = digitalocean_vpc.main.id
  auto_upgrade = true

  tags = concat(["${var.project_name}-k8s-node"], [var.project_name, var.environment])

  # Default (system) node pool — inline, required by DOKS
  node_pool {
    name       = "system"
    size       = var.system_node_size
    node_count = var.system_node_count
    auto_scale = true
    min_nodes  = var.system_node_min
    max_nodes  = var.system_node_max
    tags       = ["${var.project_name}-k8s-node", var.environment, "system"]
  }

  maintenance_policy {
    start_time = "03:00"
    day        = "sunday"
  }
}

# App node pool — separate resource (DOKS allows only 1 inline pool)
resource "digitalocean_kubernetes_node_pool" "app" {
  cluster_id = digitalocean_kubernetes_cluster.omni.id
  name       = "app"
  size       = var.app_node_size
  node_count = var.app_node_count
  auto_scale = true
  min_nodes  = var.app_node_min
  max_nodes  = var.app_node_max
  tags       = ["${var.project_name}-k8s-node", var.environment, "app"]
}

output "k8s_cluster_name" {
  value = digitalocean_kubernetes_cluster.omni.name
}

output "k8s_cluster_id" {
  value = digitalocean_kubernetes_cluster.omni.id
}

output "k8s_cluster_endpoint" {
  value = digitalocean_kubernetes_cluster.omni.endpoint
}
