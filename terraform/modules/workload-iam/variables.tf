variable "project_name" {
  description = "Project name"
  type        = string
}

variable "oidc_provider_arn" {
  description = "EKS OIDC provider ARN"
  type        = string
}

variable "oidc_issuer_url" {
  description = "EKS OIDC issuer URL"
  type        = string
}

variable "users_table_arn" {
  description = "DynamoDB users table ARN"
  type        = string
}

variable "carts_table_arn" {
  description = "DynamoDB carts table ARN"
  type        = string
}

variable "payments_table_arn" {
  description = "DynamoDB payments table ARN"
  type        = string
}

variable "tags" {
  description = "Common AWS resource tags"
  type        = map(string)
}