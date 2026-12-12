terraform {
  required_version = ">=1.5"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}
variable "subnet_group" {
  type = string
  validation {
    condition     = length(trimspace(var.subnet_group)) > 0
    error_message = "Provide a valid subnet_group."
  }
}
variable "group_id" {
  type = string
  validation {
    condition     = length(trimspace(var.group_id)) > 0
    error_message = "Provide a valid group_id."
  }
}
resource "aws_db_instance" "this" {
  engine                      = "mysql"
  instance_class              = "db.t4g.micro"
  allocated_storage           = 20
  storage_encrypted           = true
  username                    = "dbowner"
  manage_master_user_password = true
  db_subnet_group_name        = var.subnet_group
  vpc_security_group_ids      = [var.group_id]
  publicly_accessible         = false
  deletion_protection         = true
  backup_retention_period     = 7
}

output "id" {
  value = aws_db_instance.this.id
}
