# AWS ECS Deployment Commands for WeatherNow

## Step 1: Create ECR Repository
```bash
aws ecr create-repository --repository-name weathernow --region us-east-1
```

## Step 2: Get ECR Login Token
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
```

## Step 3: Build Docker Image
```bash
cd C:\Users\91728\CascadeProjects\WeatherNow
docker build -t weathernow .
```

## Step 4: Tag Image for ECR
```bash
docker tag weathernow:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/weathernow:latest
```

## Step 5: Push Image to ECR
```bash
docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/weathernow:latest
```

## Step 6: Create ECS Cluster
```bash
aws ecs create-cluster --cluster-name weathernow-cluster --capacity-providers FARGATE
```

## Step 7: Create CloudWatch Log Group
```bash
aws logs create-log-group --log-group-name /ecs/weathernow --region us-east-1
```

## Step 8: Register Task Definition
```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

## Step 9: Create ECS Service
```bash
aws ecs create-service \
  --cluster weathernow-cluster \
  --service-name weathernow-service \
  --task-definition weathernow-task:1 \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-XXXXXXXX],securityGroups=[sg-XXXXXXXX],assignPublicIp=ENABLED}"
```

## Step 10: Check Service Status
```bash
aws ecs describe-services --cluster weathernow-cluster --services weathernow-service
```

## Step 11: Get Public IP
```bash
aws ecs describe-tasks --cluster weathernow-cluster --tasks $(aws ecs list-tasks --cluster weathernow-cluster --service-name weathernow-service --query 'taskArns[0]' --output text)
```
