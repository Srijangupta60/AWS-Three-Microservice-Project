output "auth_role_arn" {
  description = "Auth service IAM role ARN"
  value       = aws_iam_role.auth.arn
}

output "medicine_role_arn" {
  description = "Medicine service IAM role ARN"
  value       = aws_iam_role.medicine.arn
}

output "payment_role_arn" {
  description = "Payment service IAM role ARN"
  value       = aws_iam_role.payment.arn
}