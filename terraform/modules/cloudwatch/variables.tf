
variable "cluster_name" {
  description = "MEDICAP EKS cluster name"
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

variable "tags" {
  description = "Common tags for CloudWatch resources"
  type        = map(string)
  default     = {}
}

variable "log_retention_days" {
  description = "Retention period for EKS container and host logs"
  type        = number
  default     = 3
}