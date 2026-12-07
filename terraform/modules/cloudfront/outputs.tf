
output "distribution_id" {
  description = "CloudFront distribution ID"

  value = try(
    aws_cloudfront_distribution.main[0].id,
    null
  )
}

output "distribution_arn" {
  description = "CloudFront distribution ARN"

  value = try(
    aws_cloudfront_distribution.main[0].arn,
    null
  )
}

output "distribution_domain_name" {
  description = "CloudFront distribution domain name"

  value = try(
    aws_cloudfront_distribution.main[0].domain_name,
    null
  )
}

output "distribution_status" {
  description = "CloudFront distribution deployment status"

  value = try(
    aws_cloudfront_distribution.main[0].status,
    null
  )
}
