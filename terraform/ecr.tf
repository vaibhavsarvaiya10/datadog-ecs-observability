resource "aws_ecr_repository" "app" {
  name = "ecs-datadog-demo"

  image_scanning_configuration {
    scan_on_push = true
  }

  force_delete = true
}
