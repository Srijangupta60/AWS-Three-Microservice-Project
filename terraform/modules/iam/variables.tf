
variable "project_name" {
  description = "Name of the MEDICAP project"
  type        = string
}

variable "tags" {
  description = "Common tags for IAM resources"
  type        = map(string)
  default     = {}
}

variable "github_repository_subject" {
  description = "Immutable GitHub repository identity used for OIDC trust"
  type        = string
}

variable "ecr_repository_arns" {
  description = "ARNs of MEDICAP ECR repositories allowed for GitHub Actions"
  type        = map(string)
}