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
resource "aws_security_group" "this" {
  vpc_id      = var.vpc_id
  description = "Nephora isolated workload"
}

output "id" {
  value = aws_security_group.this.id
}
