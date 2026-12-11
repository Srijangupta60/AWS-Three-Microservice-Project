output "instance_id" {
  description = "MEDICAP DevOps tooling EC2 instance ID"
  value       = aws_instance.devops_tools.id
}

output "public_ip" {
  description = "MEDICAP DevOps tooling EC2 public IP"
  value       = aws_instance.devops_tools.public_ip
}

output "security_group_id" {
  description = "MEDICAP DevOps tooling security group ID"
  value       = aws_security_group.devops_tools.id
}