terraform {
  required_version = ">= 1.5"
}
variable "monthly_budget" {
  type    = number
  default = 16000
  validation {
    condition     = var.monthly_budget > 0
    error_message = "Budget must be positive."
  }
}
output "daily_target" {
  value = var.monthly_budget / 30
}
