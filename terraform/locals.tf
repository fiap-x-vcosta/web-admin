locals {
  dns_zone_name  = data.terraform_remote_state.bootstrap.outputs.dns_managed_zone_name
  dns_name       = trimsuffix(data.terraform_remote_state.bootstrap.outputs.dns_name, ".")
  admin_hostname = "admin.${local.dns_name}"
}
