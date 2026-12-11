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

  # GitHub Actions OIDC configuration
  github_repository_subject = var.github_repository_subject

  # Allow GitHub Actions to push to MEDICAP ECR repositories
  ecr_repository_arns = module.ecr.repository_arns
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


# --------------------------------------------------
# HELM ADD-ONS
# --------------------------------------------------

module "helm_addons" {
  count  = var.install_helm_addons ? 1 : 0
  source = "./modules/helm-addons"

  cluster_name            = module.eks.cluster_name
  aws_region              = var.aws_region
  vpc_id                  = module.network.vpc_id
  alb_controller_role_arn = module.alb.alb_controller_role_arn

  depends_on = [
    module.eks,
    module.alb
  ]
}

module "ec2" {
  count  = var.create_devops_ec2 ? 1 : 0
  source = "./modules/ec2"

  project_name = var.project_name

  vpc_id           = module.network.vpc_id
  public_subnet_id = module.network.public_subnet_ids[0]

  instance_type    = "c7i-flex.large"
  root_volume_size = 30

  key_name   = var.devops_key_name
  admin_cidr = var.devops_admin_cidr
}