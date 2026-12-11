
output "vpc_id" {
  description = "MEDICAP VPC ID"
  value       = module.network.vpc_id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = module.network.public_subnet_ids
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = module.network.private_subnet_ids
}

output "internet_gateway_id" {
  description = "Internet Gateway ID"
  value       = module.network.internet_gateway_id
}

output "nat_gateway_ids" {
  description = "NAT Gateway IDs"
  value       = module.network.nat_gateway_ids
}

output "nat_public_ips" {
  description = "NAT Gateway public IPs"
  value       = module.network.nat_public_ips
}

output "ecr_repository_urls" {
  description = "MEDICAP ECR repository URLs"
  value       = module.ecr.repository_urls
}

output "ecr_repository_arns" {
  description = "MEDICAP ECR repository ARNs"
  value       = module.ecr.repository_arns
}

output "eks_cluster_role_arn" {
  description = "EKS cluster IAM role ARN"
  value       = module.iam.eks_cluster_role_arn
}

output "eks_cluster_role_name" {
  description = "EKS cluster IAM role name"
  value       = module.iam.eks_cluster_role_name
}

output "eks_node_role_arn" {
  description = "EKS worker node IAM role ARN"
  value       = module.iam.eks_node_role_arn
}

output "eks_node_role_name" {
  description = "EKS worker node IAM role name"
  value       = module.iam.eks_node_role_name
}


output "eks_cluster_name" {
  description = "MEDICAP EKS cluster name"
  value       = module.eks.cluster_name
}

output "eks_cluster_arn" {
  description = "MEDICAP EKS cluster ARN"
  value       = module.eks.cluster_arn
}

output "eks_cluster_endpoint" {
  description = "MEDICAP EKS API endpoint"
  value       = module.eks.cluster_endpoint
}

output "eks_oidc_issuer_url" {
  description = "MEDICAP EKS OIDC issuer URL"
  value       = module.eks.oidc_issuer_url
}

output "eks_oidc_provider_arn" {
  description = "MEDICAP EKS OIDC provider ARN"
  value       = module.eks.oidc_provider_arn
}

output "eks_node_group_arn" {
  description = "MEDICAP EKS managed node group ARN"
  value       = module.eks.node_group_arn
}

output "eks_node_group_status" {
  description = "MEDICAP EKS managed node group status"
  value       = module.eks.node_group_status
}

output "eks_vpc_cni_role_arn" {
  description = "MEDICAP VPC CNI IRSA role ARN"
  value       = module.eks.vpc_cni_role_arn
}

output "eks_ebs_csi_role_arn" {
  description = "MEDICAP EBS CSI IRSA role ARN"
  value       = module.eks.ebs_csi_role_arn
}


output "alb_controller_role_arn" {
  description = "ALB Controller IAM role ARN"
  value       = module.alb.alb_controller_role_arn
}

output "alb_controller_role_name" {
  description = "ALB Controller IAM role name"
  value       = module.alb.alb_controller_role_name
}

output "alb_controller_policy_arn" {
  description = "ALB Controller IAM policy ARN"
  value       = module.alb.alb_controller_policy_arn
}


output "cloudwatch_agent_role_arn" {
  description = "CloudWatch Agent IAM role ARN"
  value       = module.cloudwatch.cloudwatch_agent_role_arn
}

output "cloudwatch_addon_arn" {
  description = "CloudWatch Observability add-on ARN"
  value       = module.cloudwatch.cloudwatch_addon_arn
}

output "eks_control_plane_log_group_name" {
  description = "EKS control plane log group name"
  value       = module.eks.control_plane_log_group_name
}


output "cloudfront_distribution_id" {
  description = "MEDICAP CloudFront distribution ID"
  value       = module.cloudfront.distribution_id
}

output "cloudfront_distribution_domain_name" {
  description = "MEDICAP CloudFront domain name"
  value       = module.cloudfront.distribution_domain_name
}

output "cloudfront_distribution_status" {
  description = "MEDICAP CloudFront deployment status"
  value       = module.cloudfront.distribution_status
}

# DynamoDB table outputs

output "users_table_name" {
  description = "MEDICAP users DynamoDB table name"
  value       = module.dynamodb.users_table_name
}

output "users_table_arn" {
  description = "MEDICAP users DynamoDB table ARN"
  value       = module.dynamodb.users_table_arn
}

output "carts_table_name" {
  description = "MEDICAP carts DynamoDB table name"
  value       = module.dynamodb.carts_table_name
}

output "carts_table_arn" {
  description = "MEDICAP carts DynamoDB table ARN"
  value       = module.dynamodb.carts_table_arn
}

output "payments_table_name" {
  description = "MEDICAP payments DynamoDB table name"
  value       = module.dynamodb.payments_table_name
}

output "payments_table_arn" {
  description = "MEDICAP payments DynamoDB table ARN"
  value       = module.dynamodb.payments_table_arn
}

# Application IAM role outputs

output "auth_service_role_arn" {
  description = "Auth service IAM role ARN"
  value       = module.workload_iam.auth_role_arn
}

output "medicine_service_role_arn" {
  description = "Medicine service IAM role ARN"
  value       = module.workload_iam.medicine_role_arn
}

output "payment_service_role_arn" {
  description = "Payment service IAM role ARN"
  value       = module.workload_iam.payment_role_arn
}
output "github_actions_role_arn" {
  description = "IAM role ARN used by GitHub Actions"
  value       = module.iam.github_actions_role_arn
}

output "github_actions_role_name" {
  description = "IAM role name used by GitHub Actions"
  value       = module.iam.github_actions_role_name
}

output "devops_tools_instance_id" {
  description = "MEDICAP DevOps tooling EC2 instance ID"
  value       = module.ec2.instance_id
}

output "devops_tools_public_ip" {
  description = "MEDICAP DevOps tooling EC2 public IP"
  value       = module.ec2.public_ip
}

output "devops_tools_security_group_id" {
  description = "MEDICAP DevOps tooling security group ID"
  value       = module.ec2.security_group_id
}