
# Auth service - Users table
resource "aws_dynamodb_table" "users" {
  name         = "${var.project_name}-users"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "email"

  attribute {
    name = "email"
    type = "S"
  }

  tags = merge(var.tags, {
    Name = "${var.project_name}-users"
  })
}

# Medicine service - Carts table
resource "aws_dynamodb_table" "carts" {
  name         = "${var.project_name}-carts"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "userId"
  range_key    = "medicineId"

  attribute {
    name = "userId"
    type = "S"
  }

  attribute {
    name = "medicineId"
    type = "S"
  }

  tags = merge(var.tags, {
    Name = "${var.project_name}-carts"
  })
}

# Payment service - Payments table
resource "aws_dynamodb_table" "payments" {
  name         = "${var.project_name}-payments"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "userId"
  range_key    = "transactionId"

  attribute {
    name = "userId"
    type = "S"
  }

  attribute {
    name = "transactionId"
    type = "S"
  }

  tags = merge(var.tags, {
    Name = "${var.project_name}-payments"
  })
}
