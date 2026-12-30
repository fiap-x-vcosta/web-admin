variable "project_id" {
  type        = string
  description = "GCP project ID da demo."
  default     = "fiap-x-vcosta"
}

variable "region" {
  type        = string
  description = "Região do bucket estático."
  default     = "us-central1"
}

variable "bucket_name" {
  type        = string
  description = "Nome do bucket GCS do front estático."
  default     = "fiap-x-web-admin-static"
}

variable "lb_ip_name" {
  type        = string
  description = "Nome do IP global do HTTPS LB do front."
  default     = "fiap-x-web-admin-ip"
}

variable "ssl_certificate_name" {
  type        = string
  description = "Nome do certificado gerenciado (admin)."
  default     = "fiap-x-web-admin-cert"
}
