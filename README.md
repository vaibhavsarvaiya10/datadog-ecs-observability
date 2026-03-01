
---

# 📘 ECS Fargate + Datadog Observability Project

## 📌 Overview

This project demonstrates end-to-end observability for a containerized Node.js microservice deployed on AWS ECS Fargate using Terraform and integrated with Datadog.

It simulates a production-grade architecture including:

* Containerized application (Node.js)
* ECS Fargate deployment
* Application Load Balancer
* AWS Secrets Manager for secure API key handling
* Datadog Agent sidecar pattern
* APM tracing
* Custom metrics
* Centralized logging
* Observability dashboards and alerts
* Remote Terraform state in S3

---

# 🏗️ Architecture

```
Internet
   ↓
Application Load Balancer
   ↓
ECS Fargate Service
   ├── Node.js App Container
   └── Datadog Agent Sidecar
          ↓
     Datadog SaaS Platform
```

---

# 📁 Directory Structure

```
ecs-datadog-observability/
│
├── app/
│   ├── src/ 
│   │   ├── index.js                # Node.js application
│   ├── package.json
│   └── Dockerfile
│
├── terraform/
│   ├── main.tf               # AWS provider config & core infrastructure resources
│   ├── variables.tf          # Input variables
│   ├── outputs.tf            # Output values
│   ├── ecs.tf                # ECS cluster, task, service
│   ├── alb.tf                # ALB + target group
│   ├── iam.tf                # IAM roles & policies
│   ├── ecr.tf                # ECR repository
│   └── secrets.tf            # Secrets Manager config
│
├── .gitignore
├── README.md
└── terraform.tfvars          # (optional) variable values
```

---

## 📌 Explanation

### `/app`

Contains the application source code and Docker configuration.

### `/terraform`

Contains Infrastructure as Code files to provision:

* ECS Fargate
* ALB
* ECR
* Secrets Manager
* IAM
* CloudWatch logs

### `terraform.tfvars`

Optional file to store:

```hcl
datadog_api_key = "xxxx"
region          = "ap-south-1"
```

---

# 🔧 Technology Stack

* Node.js
* Docker
* AWS ECS Fargate
* Application Load Balancer
* AWS Secrets Manager
* AWS ECR
* Terraform
* Datadog (APM + Metrics + Logs)

---

# 🚀 Step-by-Step Setup Guide

## 1️⃣ Prerequisites

* AWS CLI configured
* Terraform installed
* Docker installed
* Datadog account created
* Datadog API key generated

---

## 2️⃣ Clone Repository

```bash
git clone <repo-url>
cd datadog-ecs-observability
```

---

## 3️⃣ Build and Push Docker Image

From `app/` directory:

```bash
docker build -t ecs-datadog-demo .
```

Login to ECR:

```bash
aws ecr get-login-password --region ap-south-1 | \
docker login --username AWS --password-stdin <account-id>.dkr.ecr.ap-south-1.amazonaws.com
```

Tag image:

```bash
docker tag ecs-datadog-demo:latest <ecr-repo-url>:latest
```

Push image:

```bash
docker push <ecr-repo-url>:latest
```

---

## 4️⃣ Configure Terraform Remote Backend (S3)

In `main.tf`:

```hcl
terraform {
  backend "s3" {
    bucket  = "your-tfstate-bucket"
    key     = "ecs-datadog-demo/terraform.tfstate"
    region  = "ap-south-1"
    encrypt = true
  }
}
```

Initialize:

```bash
terraform init
```

---

## 5️⃣ Deploy Infrastructure

From `terraform/` directory:

```bash
terraform apply -var="datadog_api_key=YOUR_KEY"
```

Confirm with:

```
yes
```

Resources created:

* ECS Cluster
* ECS Task Definition
* Fargate Service
* ALB
* Target Group
* Security Groups
* ECR Repository
* Secrets Manager secret
* CloudWatch Log Group

---

## 6️⃣ Verify Deployment

Get ALB DNS from AWS Console:

EC2 → Load Balancers → Copy DNS

Test:

```bash
curl http://<alb-dns>/health
```

Expected:

```
OK
```

Generate traffic:

```bash
curl http://<alb-dns>/users
curl http://<alb-dns>/orders
curl http://<alb-dns>/error
curl http://<alb-dns>/slow
```

---

# 📊 Datadog Observability Setup

## APM

Navigate to:

Datadog → APM → Services

Verify service:

```
ecs-demo-app
```

---

## Custom Metrics

Search in Metrics Explorer:

```
demo.users.request
demo.orders.request
demo.errors
```

---

## Dashboard

Created dashboard includes:

* Request Rate
* Error Rate %
* P95 Latency
* Container CPU usage
* Custom metrics visualization

---

## Alerts Configured

* Error rate > 5%
* Latency > 2 seconds
* CPU usage > 80%

---

# 🔐 Security Implementation

* Datadog API key stored in AWS Secrets Manager
* Injected into ECS task via secrets block
* No hardcoded credentials
* Terraform state stored in S3 (encrypted)

---

# 🧠 Key Concepts Demonstrated

* Sidecar pattern in ECS
* Infrastructure as Code (Terraform)
* Remote Terraform state management
* Secure secret injection
* APM tracing with dd-trace
* DogStatsD custom metrics
* Container log collection
* Load-balanced container architecture
* Production-grade observability stack

---

# 🧨 Destroy Infrastructure

To delete all resources:

```bash
terraform destroy -var="datadog_api_key=YOUR_KEY"
```

Confirm:

```
yes
```

---

# 📝 Important Note

⚠️ In the file `ecs.tf` replace `<YOUR_ECR_URL>` with the Terraform output value:

```
aws_ecr_repository.app.repository_url
```

You can retrieve it using:

```bash
terraform output
```

Or specifically:

```bash
terraform output aws_ecr_repository.app.repository_url
```

This ensures you are tagging and pushing your Docker image to the correct ECR repository created by Terraform.

---

# 🔄 Alternative: Use Terraform `data` Block for ECR

Instead of manually replacing `<YOUR_ECR_URL>`, you can fetch the ECR repository dynamically using a `data` block.

## Example

```hcl
data "aws_ecr_repository" "app" {
  name = "ecs-datadog-demo"
}
```

Then reference it like this:

```hcl
image = "${data.aws_ecr_repository.app.repository_url}:latest"
```

---

## ✅ Why This Is Better

* No hardcoded values
* Automatically fetches existing ECR repository
* Cleaner Terraform design
* Useful when ECR repo already exists
* Good practice for production setups

---

## ⚠️ When to Use `data` vs `resource`

| Use `resource` when           | Use `data` when               |
| ----------------------------- | ----------------------------- |
| Terraform creates the repo    | Repo already exists           |
| You want lifecycle management | You only want to reference it |

---
