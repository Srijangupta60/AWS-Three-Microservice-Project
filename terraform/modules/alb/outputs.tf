
output "alb_controller_role_arn" {
  description = "AWS Load Balancer Controller IAM role ARN"
  value       = aws_iam_role.alb_controller.arn
}

output "alb_controller_role_name" {
  description = "AWS Load Balancer Controller IAM role name"
  value       = aws_iam_role.alb_controller.name
}

output "alb_controller_policy_arn" {
  description = "AWS Load Balancer Controller IAM policy ARN"
  value       = aws_iam_policy.alb_controller.arn
}
