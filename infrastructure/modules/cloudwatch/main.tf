terraform {
  required_version = ">=1.5"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}
variable "instance_id" {
  type = string
  validation {
    condition     = length(trimspace(var.instance_id)) > 0
    error_message = "Provide a valid instance_id."
  }
}
resource "aws_cloudwatch_metric_alarm" "this" {
  alarm_name          = "cpu-${var.instance_id}"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 3
  metric_name         = "CPUUtilization"
  namespace           = "AWS/EC2"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  treat_missing_data  = "missing"
  dimensions          = { InstanceId = var.instance_id }
}

output "id" {
  value = aws_cloudwatch_metric_alarm.this.id
}
