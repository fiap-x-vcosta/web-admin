resource "google_compute_backend_bucket" "static" {
  name        = "fiap-x-web-admin-backend"
  bucket_name = google_storage_bucket.static.name
  enable_cdn  = true

  cdn_policy {
    cache_mode        = "CACHE_ALL_STATIC"
    default_ttl       = 3600
    max_ttl           = 86400
    client_ttl        = 3600
    negative_caching  = true
    serve_while_stale = 86400
  }
}

resource "google_compute_url_map" "https" {
  name            = "fiap-x-web-admin-https"
  default_service = google_compute_backend_bucket.static.id
}

resource "google_compute_url_map" "http_redirect" {
  name = "fiap-x-web-admin-http-redirect"

  default_url_redirect {
    https_redirect         = true
    redirect_response_code = "MOVED_PERMANENTLY_DEFAULT"
    strip_query            = false
  }
}

resource "google_compute_managed_ssl_certificate" "web_admin" {
  name = var.ssl_certificate_name

  managed {
    domains = [local.admin_hostname]
  }

  lifecycle {
    create_before_destroy = true
  }
}

resource "google_compute_target_https_proxy" "web_admin" {
  name             = "fiap-x-web-admin-https-proxy"
  url_map          = google_compute_url_map.https.id
  ssl_certificates = [google_compute_managed_ssl_certificate.web_admin.id]
}

resource "google_compute_target_http_proxy" "web_admin" {
  name    = "fiap-x-web-admin-http-proxy"
  url_map = google_compute_url_map.http_redirect.id
}

resource "google_compute_global_address" "web_admin" {
  name         = var.lb_ip_name
  address_type = "EXTERNAL"
  ip_version   = "IPV4"
}

resource "google_compute_global_forwarding_rule" "https" {
  name                  = "fiap-x-web-admin-https-forwarding"
  ip_protocol           = "TCP"
  load_balancing_scheme = "EXTERNAL"
  port_range            = "443"
  target                = google_compute_target_https_proxy.web_admin.id
  ip_address            = google_compute_global_address.web_admin.address
}

resource "google_compute_global_forwarding_rule" "http" {
  name                  = "fiap-x-web-admin-http-forwarding"
  ip_protocol           = "TCP"
  load_balancing_scheme = "EXTERNAL"
  port_range            = "80"
  target                = google_compute_target_http_proxy.web_admin.id
  ip_address            = google_compute_global_address.web_admin.address
}
