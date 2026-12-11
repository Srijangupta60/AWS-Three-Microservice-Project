
provider "aws" {
  region = var.aws_region

  default_tags {
    tags = var.tags
  }
}

# Helm provider for EKS add-ons
provider "helm" {
  kubernetes = {
    config_path = "~/.kube/config"
  }
}
