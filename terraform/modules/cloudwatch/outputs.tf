
output "cloudwatch_agent_role_arn" {
  description = "CloudWatch Agent IAM role ARN"
  value       = aws_iam_role.cloudwatch_agent.arn
}

output "cloudwatch_addon_arn" {
  description = "Amazon CloudWatch Observability add-on ARN"
  value       = aws_eks_addon.observability.arn
}

