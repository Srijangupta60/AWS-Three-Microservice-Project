# Terraform configuration for AWS infrastructure for VPC
module "network" {
  source = "./modules/network"

  name         = var.project_name
  cluster_name = "${var.project_name}-eks"

  vpc_cidr           = var.vpc_cidr
  availability_zones = var.availability_zones

  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs

  enable_nat_gateway = var.enable_nat_gateway

  tags = var.tags
}

# IAM policy module

module "iam" {
  source = "./modules/iam"

  project_name = var.project_name
  tags         = var.tags
}

# ECR module

module "ecr" {
  source = "./modules/ecr"

  project_name = var.project_name
  tags         = var.tags
}


module "eks" {
  source = "./modules/eks"

  cluster_name       = "${var.project_name}-eks"
  kubernetes_version = var.kubernetes_version

  # IAM roles from our custom IAM module
  cluster_role_arn = module.iam.eks_cluster_role_arn
  node_role_arn    = module.iam.eks_node_role_arn

  # Private subnets from our custom Network module
  private_subnet_ids = module.network.private_subnet_ids

  # Worker configuration
  node_instance_type = var.node_instance_type
  node_desired_size  = var.node_desired_size
  node_min_size      = var.node_min_size
  node_max_size      = var.node_max_size
  node_disk_size     = var.node_disk_size

  cluster_endpoint_public_access_cidrs = var.cluster_endpoint_public_access_cidrs
  cluster_log_types                    = var.cluster_log_types

  control_plane_log_retention_days = var.cloudwatch_log_retention_days
  tags                             = var.tags

  depends_on = [
    module.network,
    module.iam
  ]
}


module "cloudwatch" {
  source = "./modules/cloudwatch"

  cluster_name = module.eks.cluster_name

  oidc_provider_arn = module.eks.oidc_provider_arn
  oidc_issuer_url   = module.eks.oidc_issuer_url

  tags = var.tags

  log_retention_days = var.cloudwatch_log_retention_days

  # Wait until EKS and its worker nodes are ready.
  depends_on = [
    module.eks
  ]
}


module "alb" {
  source = "./modules/alb"

  cluster_name = module.eks.cluster_name

  oidc_provider_arn = module.eks.oidc_provider_arn
  oidc_issuer_url   = module.eks.oidc_issuer_url

  tags = var.tags
}


module "cloudfront" {
  source = "./modules/cloudfront"

  alb_origin_domain_name = var.alb_origin_domain_name

  price_class = var.cloudfront_price_class

  origin_protocol_policy = var.cloudfront_origin_protocol_policy

  tags = var.tags
}

# DynamoDB module

module "dynamodb" {
  source = "./modules/dynamodb"

  project_name = var.project_name
  tags         = var.tags
}


# Application Workload IAM Roles for IRSA

module "workload_iam" {
  source = "./modules/workload-iam"

  project_name = var.project_name

  # EKS OIDC identity provider
  oidc_provider_arn = module.eks.oidc_provider_arn
  oidc_issuer_url   = module.eks.oidc_issuer_url

  # DynamoDB table ARNs
  users_table_arn    = module.dynamodb.users_table_arn
  carts_table_arn    = module.dynamodb.carts_table_arn
  payments_table_arn = module.dynamodb.payments_table_arn

  tags = var.tags
}

