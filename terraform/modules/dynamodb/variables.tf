
variable "project_name" {
  description = "Project name used for DynamoDB table names"
  type        = string
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
}
