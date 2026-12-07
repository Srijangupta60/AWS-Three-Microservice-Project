
# MEDICAP CloudFront Distribution
resource "aws_cloudfront_distribution" "main" {
  count = var.alb_origin_domain_name == "" ? 0 : 1

  enabled         = true
  is_ipv6_enabled = true

  comment             = "MEDICAP application distribution"
  default_root_object = "index.html"

  price_class = var.price_class

  # ALB origin
  origin {
    domain_name = var.alb_origin_domain_name
    origin_id   = "medicap-alb-origin"

    custom_origin_config {
      http_port  = 80
      https_port = 443

      origin_protocol_policy = var.origin_protocol_policy

      origin_ssl_protocols = ["TLSv1.2"]
    }
  }

  # Default behavior: dynamic application and API requests
  default_cache_behavior {
    target_origin_id = "medicap-alb-origin"

    allowed_methods = [
      "DELETE",
      "GET",
      "HEAD",
      "OPTIONS",
      "PATCH",
      "POST",
      "PUT"
    ]

    cached_methods = [
      "GET",
      "HEAD"
    ]

    viewer_protocol_policy = "redirect-to-https"

    # Disable caching for authenticated and dynamic requests
    cache_policy_id = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"

    # Forward viewer headers, cookies and query strings
    origin_request_policy_id = "216adef6-5c7f-47e4-b989-5492eafa07d3"

    compress = true
  }

  # Cache Vite frontend assets
  ordered_cache_behavior {
    path_pattern = "assets/*"

    target_origin_id = "medicap-alb-origin"

    allowed_methods = [
      "GET",
      "HEAD",
      "OPTIONS"
    ]

    cached_methods = [
      "GET",
      "HEAD"
    ]

    viewer_protocol_policy = "redirect-to-https"

    # AWS managed CachingOptimized policy
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"

    compress = true
  }

  # Geographic restrictions
  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # Use CloudFront's default HTTPS certificate initially
  viewer_certificate {
    cloudfront_default_certificate = true
  }

  # Do not make Terraform wait for the full distribution deployment
  wait_for_deployment = false

  tags = var.tags
}
