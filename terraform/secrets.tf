resource "aws_secretsmanager_secret" "datadog" {
  name = "datadog-api-key"
}

resource "aws_secretsmanager_secret_version" "datadog_value" {
  secret_id     = aws_secretsmanager_secret.datadog.id
  secret_string = var.datadog_api_key
}
