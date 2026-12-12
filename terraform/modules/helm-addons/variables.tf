
variable "cluster_name" {
  description = "Name of the MEDICAP EKS cluster"
  type        = string
}

variable "aws_region" {
  description = "AWS region where EKS is deployed"
  type        = string
}

variable "vpc_id" {
  description = "MEDICAP VPC ID"
  type        = string
}

variable "alb_controller_role_arn" {
  description = "IAM role ARN for AWS Load Balancer Controller"
  type        = string
}
