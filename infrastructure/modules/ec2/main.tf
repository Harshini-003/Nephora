terraform {
  required_version = ">=1.5"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}
variable "ami" {
  type = string
  validation {
    condition     = length(trimspace(var.ami)) > 0
    error_message = "Provide a valid ami."
  }
}
variable "subnet_id" {
  type = string
  validation {
    condition     = length(trimspace(var.subnet_id)) > 0
    error_message = "Provide a valid subnet_id."
  }
}
variable "group_id" {
  type = string
  validation {
    condition     = length(trimspace(var.group_id)) > 0
    error_message = "Provide a valid group_id."
  }
}
resource "aws_instance" "this" {
  ami                         = var.ami
  instance_type               = "t3.micro"
  subnet_id                   = var.subnet_id
  vpc_security_group_ids      = [var.group_id]
  associate_public_ip_address = false
  metadata_options { http_tokens = "required" }
  root_block_device { encrypted = true }
}

output "id" {
  value = aws_instance.this.id
}
