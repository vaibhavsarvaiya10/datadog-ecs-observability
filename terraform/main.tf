provider "aws" {
  region = var.region
}

terraform {
  backend "s3" {
    bucket  = "datadog-ecs-dd-tfstate"
    key     = "ecs-datadog-demo/terraform.tfstate"
    region  = "ap-south-1"
    encrypt = true
  }
}

data "aws_vpc" "default" {
  default = true
}

data "aws_subnets" "default" {
  filter {
    name   = "vpc-id"
    values = [data.aws_vpc.default.id]
  }
}
