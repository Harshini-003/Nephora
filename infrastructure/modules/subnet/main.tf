terraform {
  required_version = ">=1.5"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}
variable "vpc_id" {
  type = string
  validation {
    condition     = length(trimspace(var.vpc_id)) > 0
    error_message = "Provide a valid vpc_id."
  }
}
variable "cidr" {
  type = string
  validation {
    condition     = can(cidrnetmask(var.cidr))
    error_message = "Provide a valid cidr."
  }
}
resource "aws_subnet" "this" {
  vpc_id                  = var.vpc_id
  cidr_block              = var.cidr
  map_public_ip_on_launch = false
}

output "id" {
  value = aws_subnet.this.id
}
