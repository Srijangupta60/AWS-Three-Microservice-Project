
# Remove https:// from OIDC issuer URL
locals {
  oidc_issuer = trimprefix(
    var.oidc_issuer_url,
    "https://"
  )
}

# Trust policy for CloudWatch Agent
data "aws_iam_policy_document" "cloudwatch_assume_role" {
  statement {
    effect = "Allow"

    actions = [
      "sts:AssumeRoleWithWebIdentity"
    ]

    principals {
      type = "Federated"

      identifiers = [
        var.oidc_provider_arn
      ]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_issuer}:aud"

      values = [
        "sts.amazonaws.com"
      ]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.oidc_issuer}:sub"

      values = [
        "system:serviceaccount:amazon-cloudwatch:cloudwatch-agent"
      ]
    }
  }
}

# CloudWatch Agent IAM Role
resource "aws_iam_role" "cloudwatch_agent" {
  name = "${var.cluster_name}-cloudwatch-agent-role"

  assume_role_policy = data.aws_iam_policy_document.cloudwatch_assume_role.json

  tags = merge(var.tags, {
    Name = "${var.cluster_name}-cloudwatch-agent-role"
  })
}

# Attach CloudWatch Agent permissions
resource "aws_iam_role_policy_attachment" "cloudwatch_agent" {
  role = aws_iam_role.cloudwatch_agent.name

  policy_arn = "arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy"
}

# CloudWatch Container Log Groups
locals {
  container_log_groups = toset([
    "application",
    "dataplane",
    "host",
  ])
}

resource "aws_cloudwatch_log_group" "container" {
  for_each = local.container_log_groups

  name = "/aws/containerinsights/${var.cluster_name}/${each.value}"

  retention_in_days = var.log_retention_days

  tags = merge(var.tags, {
    Name = "${var.cluster_name}-${each.value}-logs"
  })
}

# Amazon CloudWatch Observability EKS Add-on
resource "aws_eks_addon" "observability" {
  cluster_name = var.cluster_name
  addon_name   = "amazon-cloudwatch-observability"

  service_account_role_arn = aws_iam_role.cloudwatch_agent.arn

  # Enable basic cluster metrics and container logs.
  # Disable Application Signals and extra ingestion features
  # initially to keep telemetry costs controlled.
  configuration_values = jsonencode({
    containerInsights = {
      enabled = true
    }

    containerLogs = {
      enabled = true
    }

    applicationSignals = {
      enabled = false
    }

    otlp = {
      enabled = false
    }

    otelPrometheusMonitor = {
      enabled = false
    }
  })

  resolve_conflicts_on_create = "OVERWRITE"
  resolve_conflicts_on_update = "PRESERVE"

  tags = var.tags

  depends_on = [
    aws_iam_role_policy_attachment.cloudwatch_agent,
    aws_cloudwatch_log_group.container,
  ]
}