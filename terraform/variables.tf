
variable "aws_region" {
  description = "AWS region for MEDICAP infrastructure"
  type        = string
}

variable "project_name" {
  description = "MEDICAP project name"
  type        = string
}

variable "vpc_cidr" {
  description = "CIDR block for the shared VPC"
  type        = string
}

variable "availability_zones" {
  description = "Availability zones for the VPC"
  type        = list(string)
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDR blocks"
  type        = list(string)
}

variable "private_subnet_cidrs" {
  description = "Private subnet CIDR blocks"
  type        = list(string)
}

variable "enable_nat_gateway" {
  description = "Whether to create a NAT Gateway"
  type        = bool
  default     = true
}

variable "tags" {
  description = "Common AWS resource tags"
  type        = map(string)
}


variable "kubernetes_version" {
  description = "Kubernetes version for MEDICAP EKS"
  type        = string
  default     = "1.37"
}

variable "node_instance_type" {
  description = "EC2 instance type for EKS worker nodes"
  type        = string
  default     = "m7i-flex.large"
}

variable "node_desired_size" {
  description = "Desired worker node count"
  type        = number
  default     = 2
}

variable "node_min_size" {
  description = "Minimum worker node count"
  type        = number
  default     = 2
}

variable "node_max_size" {
  description = "Maximum worker node count"
  type        = number
  default     = 2
}

variable "node_disk_size" {
  description = "Worker node disk size in GiB"
  type        = number
  default     = 30
}

variable "cluster_endpoint_public_access_cidrs" {
  description = "Allowed public CIDRs for the EKS API endpoint"
  type        = list(string)
}

variable "cluster_log_types" {
  description = "EKS control plane log types"
  type        = list(string)
  default     = ["api", "audit", "authenticator"]
}


variable "cloudwatch_log_retention_days" {
  description = "EKS control plane log retention period"
  type        = number
  default     = 7
}


variable "alb_origin_domain_name" {
  description = "ALB origin DNS name for CloudFront"
  type        = string
  default     = ""
}

variable "cloudfront_price_class" {
  description = "CloudFront distribution price class"
  type        = string
  default     = "PriceClass_200"
}

variable "cloudfront_origin_protocol_policy" {
  description = "Protocol used between CloudFront and ALB"
  type        = string
  default     = "https-only"
}
