
# Remove https:// from OIDC issuer URL
locals {
  oidc_issuer = trimprefix(
    var.oidc_issuer_url,
    "https://"
  )
}

# Auth Service Trust Policy
data "aws_iam_policy_document" "auth_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [var.oidc_provider_arn]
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
        "system:serviceaccount:app-dev:auth-service-sa",
        "system:serviceaccount:app-qe:auth-service-sa",
        "system:serviceaccount:app-prod:auth-service-sa"
      ]
    }
  }
}

# Medicine Service Trust Policy
data "aws_iam_policy_document" "medicine_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [var.oidc_provider_arn]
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
        "system:serviceaccount:app-dev:medicine-service-sa",
        "system:serviceaccount:app-qe:medicine-service-sa",
        "system:serviceaccount:app-prod:medicine-service-sa"
      ]
    }
  }
}

# Payment Service Trust Policy
data "aws_iam_policy_document" "payment_assume_role" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [var.oidc_provider_arn]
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
        "system:serviceaccount:app-dev:payment-service-sa",
"system:serviceaccount:app-qe:payment-service-sa",
"system:serviceaccount:app-prod:payment-service-sa"
      ]
    }
  }
}

# Auth Service IAM Role
resource "aws_iam_role" "auth" {
  name               = "${var.project_name}-auth-service-role"
  assume_role_policy = data.aws_iam_policy_document.auth_assume_role.json

  tags = merge(var.tags, {
    Name = "${var.project_name}-auth-service-role"
  })
}

# Medicine Service IAM Role
resource "aws_iam_role" "medicine" {
  name               = "${var.project_name}-medicine-service-role"
  assume_role_policy = data.aws_iam_policy_document.medicine_assume_role.json

  tags = merge(var.tags, {
    Name = "${var.project_name}-medicine-service-role"
  })
}

# Payment Service IAM Role
resource "aws_iam_role" "payment" {
  name               = "${var.project_name}-payment-service-role"
  assume_role_policy = data.aws_iam_policy_document.payment_assume_role.json

  tags = merge(var.tags, {
    Name = "${var.project_name}-payment-service-role"
  })
}

# Auth Service DynamoDB Permissions
resource "aws_iam_role_policy" "auth_dynamodb" {
  name = "${var.project_name}-auth-dynamodb-policy"
  role = aws_iam_role.auth.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [{
      Effect = "Allow"

      Action = [
        "dynamodb:GetItem",
        "dynamodb:PutItem"
      ]

      Resource = var.users_table_arn
    }]
  })
}

# Medicine Service DynamoDB Permissions
resource "aws_iam_role_policy" "medicine_dynamodb" {
  name = "${var.project_name}-medicine-dynamodb-policy"
  role = aws_iam_role.medicine.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [{
      Effect = "Allow"

      Action = [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Query"
      ]

      Resource = var.carts_table_arn
    }]
  })
}

# Payment Service DynamoDB Permissions
resource "aws_iam_role_policy" "payment_dynamodb" {
  name = "${var.project_name}-payment-dynamodb-policy"
  role = aws_iam_role.payment.id

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [{
      Effect = "Allow"

      Action = [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:Query"
      ]

      Resource = var.payments_table_arn
    }]
  })
}
