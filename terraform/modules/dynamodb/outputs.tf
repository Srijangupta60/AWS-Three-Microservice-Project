
output "users_table_name" {
  value = aws_dynamodb_table.users.name
}

output "users_table_arn" {
  value = aws_dynamodb_table.users.arn
}

output "carts_table_name" {
  value = aws_dynamodb_table.carts.name
}

output "carts_table_arn" {
  value = aws_dynamodb_table.carts.arn
}

output "payments_table_name" {
  value = aws_dynamodb_table.payments.name
}

output "payments_table_arn" {
  value = aws_dynamodb_table.payments.arn
}
