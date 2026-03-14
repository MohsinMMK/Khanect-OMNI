# Object storage — disabled for testing (needs Spaces access keys)
# Generate keys at: DigitalOcean dashboard → API → Spaces Keys
# Then add spaces_access_id and spaces_secret_key variables
#
# resource "digitalocean_spaces_bucket" "dicom" {
#   name   = "${var.project_name}-${var.environment}-dicom"
#   region = var.spaces_region
#   acl    = "private"
# }
#
# resource "digitalocean_spaces_bucket" "backups" {
#   name   = "${var.project_name}-${var.environment}-backups"
#   region = var.spaces_region
#   acl    = "private"
# }
#
# output "spaces_dicom_bucket" {
#   value = digitalocean_spaces_bucket.dicom.name
# }
#
# output "spaces_backups_bucket" {
#   value = digitalocean_spaces_bucket.backups.name
# }
