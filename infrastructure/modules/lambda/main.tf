terraform {
  required_version = ">=1.5"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}
variable "name" {
  type = string
  validation {
    condition     = length(trimspace(var.name)) > 0
    error_message = "Provide a valid name."
  }
}
variable "role_arn" {
  type = string
  validation {
    condition     = length(trimspace(var.role_arn)) > 0
    error_message = "Provide a valid role_arn."
  }
}
variable "archive" {
  type = string
  validation {
    condition     = length(trimspace(var.archive)) > 0
    error_message = "Provide a valid archive."
  }
}
resource "aws_lambda_function" "this" {
  function_name = var.name
  role          = var.role_arn
  filename      = var.archive
  runtime       = "python3.12"
  handler       = "index.handler"
}

output "id" {
  value = aws_lambda_function.this.id
}
