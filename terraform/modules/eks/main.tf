
# EKS Control Plane CloudWatch Log Group
resource "aws_cloudwatch_log_group" "eks_control_plane" {
  name = "/aws/eks/${var.cluster_name}/cluster"

  retention_in_days = var.control_plane_log_retention_days

  tags = merge(var.tags, {
    Name = "${var.cluster_name}-control-plane-logs"
  })
}

# --------------------------------------------------
# EKS CLUSTER
# --------------------------------------------------

resource "aws_eks_cluster" "main" {
  name     = var.cluster_name
  role_arn = var.cluster_role_arn
  version  = var.kubernetes_version

  enabled_cluster_log_types = var.cluster_log_types

  access_config {
    authentication_mode                         = "API_AND_CONFIG_MAP"
    bootstrap_cluster_creator_admin_permissions = true
  }

  vpc_config {
    subnet_ids = var.private_subnet_ids

    endpoint_private_access = true
    endpoint_public_access  = true

    public_access_cidrs = var.cluster_endpoint_public_access_cidrs
  }

  tags = merge(var.tags, {
    Name = var.cluster_name
  })

  depends_on = [
    aws_cloudwatch_log_group.eks_control_plane
  ]
}


# --------------------------------------------------
# EKS OIDC PROVIDER
# Required for IAM Roles for Service Accounts (IRSA)
# --------------------------------------------------

data "tls_certificate" "eks" {
  url = aws_eks_cluster.main.identity[0].oidc[0].issuer
}

resource "aws_iam_openid_connect_provider" "eks" {
  url = aws_eks_cluster.main.identity[0].oidc[0].issuer

  client_id_list = [
    "sts.amazonaws.com"
  ]

  thumbprint_list = [
    data.tls_certificate.eks.certificates[0].sha1_fingerprint
  ]

  tags = merge(var.tags, {
    Name = "${var.cluster_name}-oidc-provider"
  })
}

locals {
  oidc_issuer = trimprefix(
    aws_eks_cluster.main.identity[0].oidc[0].issuer,
    "https://"
  )
}


# --------------------------------------------------
# VPC CNI IAM ROLE
# --------------------------------------------------

data "aws_iam_policy_document" "vpc_cni_assume_role" {
  statement {
    effect = "Allow"

    actions = [
      "sts:AssumeRoleWithWebIdentity"
    ]

    principals {
      type = "Federated"

      identifiers = [
        aws_iam_openid_connect_provider.eks.arn
      ]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_issuer}:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_issuer}:sub"

      values = [
        "system:serviceaccount:kube-system:aws-node"
      ]
    }
  }
}

resource "aws_iam_role" "vpc_cni" {
  name               = "${var.cluster_name}-vpc-cni-role"
  assume_role_policy = data.aws_iam_policy_document.vpc_cni_assume_role.json

  tags = var.tags
}

resource "aws_iam_role_policy_attachment" "vpc_cni" {
  role = aws_iam_role.vpc_cni.name

  policy_arn = "arn:aws:iam::aws:policy/AmazonEKS_CNI_Policy"
}


# --------------------------------------------------
# EBS CSI DRIVER IAM ROLE
# --------------------------------------------------

data "aws_iam_policy_document" "ebs_csi_assume_role" {
  statement {
    effect = "Allow"

    actions = [
      "sts:AssumeRoleWithWebIdentity"
    ]

    principals {
      type = "Federated"

      identifiers = [
        aws_iam_openid_connect_provider.eks.arn
      ]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_issuer}:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_issuer}:sub"

      values = [
        "system:serviceaccount:kube-system:ebs-csi-controller-sa"
      ]
    }
  }
}

resource "aws_iam_role" "ebs_csi" {
  name               = "${var.cluster_name}-ebs-csi-role"
  assume_role_policy = data.aws_iam_policy_document.ebs_csi_assume_role.json

  tags = var.tags
}

resource "aws_iam_role_policy_attachment" "ebs_csi" {
  role = aws_iam_role.ebs_csi.name

  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonEBSCSIDriverPolicy"
}


# --------------------------------------------------
# EKS VPC CNI ADD-ON
# Install before worker nodes join the cluster
# --------------------------------------------------

resource "aws_eks_addon" "vpc_cni" {
  cluster_name = aws_eks_cluster.main.name
  addon_name   = "vpc-cni"

  service_account_role_arn = aws_iam_role.vpc_cni.arn

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "PRESERVE"

  tags = var.tags

  depends_on = [
    aws_iam_role_policy_attachment.vpc_cni
  ]
}

# --------------------------------------------------
# CANONICAL UBUNTU EKS AMI
# --------------------------------------------------

data "aws_ami" "ubuntu_eks" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name = "name"
    values = [
      "ubuntu-eks/k8s_${var.kubernetes_version}/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"
    ]
  }

  filter {
    name   = "architecture"
    values = ["x86_64"]
  }

  filter {
    name   = "state"
    values = ["available"]
  }
}

# --------------------------------------------------
# UBUNTU WORKER LAUNCH TEMPLATE
# --------------------------------------------------

resource "aws_launch_template" "ubuntu_workers" {
  name_prefix   = "${var.cluster_name}-ubuntu-workers-"
  image_id      = data.aws_ami.ubuntu_eks.id
  instance_type = var.node_instance_type

  update_default_version = true

  user_data = base64encode(join("\n", [
    "#!/bin/bash",
    "/etc/eks/bootstrap.sh ${var.cluster_name}",
    ""
  ]))

  block_device_mappings {
    device_name = data.aws_ami.ubuntu_eks.root_device_name

    ebs {
      volume_size           = var.node_disk_size
      volume_type           = "gp3"
      encrypted             = true
      delete_on_termination = true
    }
  }

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 2
  }

  tag_specifications {
    resource_type = "instance"

    tags = merge(var.tags, {
      Name = "${var.cluster_name}-ubuntu-worker"
    })
  }
}

# --------------------------------------------------
# UBUNTU EKS MANAGED NODE GROUP
# --------------------------------------------------

resource "aws_eks_node_group" "ubuntu" {
  cluster_name    = aws_eks_cluster.main.name
  node_group_name = "${var.cluster_name}-ubuntu-workers"

  node_role_arn = var.node_role_arn
  subnet_ids    = var.private_subnet_ids

  launch_template {
    id      = aws_launch_template.ubuntu_workers.id
    version = tostring(aws_launch_template.ubuntu_workers.latest_version)
  }

  capacity_type = "ON_DEMAND"

  scaling_config {
    desired_size = var.node_desired_size
    min_size     = var.node_min_size
    max_size     = var.node_max_size
  }

  update_config {
    max_unavailable = 1
  }

  labels = {
    role = "general"
    os   = "ubuntu"
  }

  tags = merge(var.tags, {
    Name = "${var.cluster_name}-ubuntu-workers"
  })

  depends_on = [
    aws_eks_addon.vpc_cni
  ]
}

# --------------------------------------------------
# EKS COREDNS ADD-ON
# --------------------------------------------------

resource "aws_eks_addon" "coredns" {
  cluster_name = aws_eks_cluster.main.name
  addon_name   = "coredns"

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "PRESERVE"

  tags = var.tags

  depends_on = [
    aws_eks_node_group.ubuntu
  ]
}


# --------------------------------------------------
# EKS KUBE-PROXY ADD-ON
# --------------------------------------------------

resource "aws_eks_addon" "kube_proxy" {
  cluster_name = aws_eks_cluster.main.name
  addon_name   = "kube-proxy"

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "PRESERVE"

  tags = var.tags

  depends_on = [
    aws_eks_node_group.ubuntu
  ]
}


# --------------------------------------------------
# EKS EBS CSI DRIVER ADD-ON
# --------------------------------------------------

resource "aws_eks_addon" "ebs_csi_driver" {
  cluster_name = aws_eks_cluster.main.name
  addon_name   = "aws-ebs-csi-driver"

  service_account_role_arn = aws_iam_role.ebs_csi.arn

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "PRESERVE"

  tags = var.tags

  depends_on = [
    aws_eks_node_group.ubuntu,
    aws_iam_role_policy_attachment.ebs_csi
  ]
}
