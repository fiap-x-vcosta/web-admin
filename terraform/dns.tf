resource "google_dns_record_set" "admin" {
  name         = "${local.admin_hostname}."
  managed_zone = local.dns_zone_name
  type         = "A"
  ttl          = 300
  rrdatas      = [google_compute_global_address.web_admin.address]
}
