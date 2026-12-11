
variable "alb_origin_domain_name" {
  description = "DNS name of the MEDICAP Application Load Balancer"
  type        = string
  default     = ""
}

variable "price_class" {
  description = "CloudFront price class"
  type        = string
  default     = "PriceClass_200"

  validation {
    condition = contains(
      ["PriceClass_100", "PriceClass_200", "PriceClass_All"],
      var.price_class
    )
    error_message = "Select PriceClass_100, PriceClass_200, or PriceClass_All."
  }
}

variable "origin_protocol_policy" {
  description = "Protocol CloudFront uses to connect to the ALB"
  type        = string
  default     = "https-only"

  validation {
    condition = contains(
      ["http-only", "https-only", "match-viewer"],
      var.origin_protocol_policy
    )
    error_message = "Invalid CloudFront origin protocol policy."
  }
}

variable "tags" {
  description = "Common tags for CloudFront resources"
  type        = map(string)
  default     = {}
}
