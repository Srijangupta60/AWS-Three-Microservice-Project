
output "cluster_name" {
  description = "EKS cluster name"
  value       = aws_eks_cluster.main.name
}

output "cluster_arn" {
  description = "EKS cluster ARN"
  value       = aws_eks_cluster.main.arn
}

output "cluster_endpoint" {
  description = "EKS API endpoint"
  value       = aws_eks_cluster.main.endpoint
}

output "cluster_certificate_authority_data" {
  description = "EKS certificate authority data"
  value       = aws_eks_cluster.main.certificate_authority[0].data
}

output "oidc_issuer_url" {
  description = "EKS OIDC issuer URL"
  value       = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

output "oidc_provider_arn" {
  description = "EKS OIDC provider ARN"
  value       = aws_iam_openid_connect_provider.eks.arn
}

output "node_group_arn" {
  description = "EKS managed node group ARN"
  value       = aws_eks_node_group.main.arn
}

output "node_group_status" {
  description = "EKS managed node group status"
  value       = aws_eks_node_group.main.status
}

output "vpc_cni_role_arn" {
  description = "VPC CNI IRSA role ARN"
  value       = aws_iam_role.vpc_cni.arn
}

output "ebs_csi_role_arn" {
  description = "EBS CSI driver IRSA role ARN"
  value       = aws_iam_role.ebs_csi.arn
}


output "control_plane_log_group_name" {
  description = "EKS control plane CloudWatch log group"
  value       = aws_cloudwatch_log_group.eks_control_plane.name
}

output "control_plane_log_group_arn" {
  description = "EKS control plane CloudWatch log group ARN"
  value       = aws_cloudwatch_log_group.eks_control_plane.arn
}
