
variable "project_name" {
  description = "Name of the MEDICAP project"
  type        = string
}

variable "tags" {
  description = "Common tags for IAM resources"
  type        = map(string)
  default     = {}
}
