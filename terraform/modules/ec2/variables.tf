
variable "project_name" {
  description = "MEDICAP project name"
  type        = string
}

variable "vpc_id" {
  description = "VPC ID for the DevOps tooling EC2"
  type        = string
}

variable "public_subnet_id" {
  description = "Public subnet where the DevOps tooling EC2 will run"
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type for DevOps tools"
  type        = string
  default     = "c7i-flex.large"
}

variable "root_volume_size" {
  description = "EC2 root volume size in GiB"
  type        = number
  default     = 30
}

variable "admin_cidr" {
  description = "Public IPv4 CIDR allowed to access the tooling server"
  type        = string
}

variable "key_name" {
  description = "Existing AWS EC2 key pair name for server access"
  type        = string
}