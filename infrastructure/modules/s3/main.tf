terraform {
  required_version = ">=1.5"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}
variable "bucket" {
  type = string
  validation {
    condition     = length(trimspace(var.bucket)) > 0
    error_message = "Provide a valid bucket."
  }
}
resource "aws_s3_bucket" "this" {
  bucket        = var.bucket
  force_destroy = false
}
resource "aws_s3_bucket_public_access_block" "guard" {
  bucket                  = aws_s3_bucket.this.id
  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = true
  restrict_public_buckets = true
}
output "id" {
  value = aws_s3_bucket.this.id
}
