variable "project_name" {
  description = "Name of the MEDICAP project"
  type        = string
}

variable "tags" {
  description = "Common tags for ECR resources"
  type        = map(string)
  default     = {}
}