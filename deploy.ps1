# WeatherNow AWS ECS Deployment Script
# Make sure to replace YOUR_ACCOUNT_ID with your actual AWS Account ID

param(
    [Parameter(Mandatory=$true)]
    [string]$AccountId,
    
    [Parameter(Mandatory=$false)]
    [string]$Region = "us-east-1",
    
    [Parameter(Mandatory=$false)]
    [string]$SubnetId,
    
    [Parameter(Mandatory=$false)]
    [string]$SecurityGroupId
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting WeatherNow deployment to AWS ECS..." -ForegroundColor Green

# Step 1: Create ECR Repository
Write-Host "📦 Creating ECR repository..." -ForegroundColor Yellow
try {
    aws ecr create-repository --repository-name weathernow --region $Region
    Write-Host "✅ ECR repository created successfully" -ForegroundColor Green
} catch {
    Write-Host "⚠️ ECR repository might already exist, continuing..." -ForegroundColor Yellow
}

# Step 2: Get ECR login
Write-Host "🔑 Logging into ECR..." -ForegroundColor Yellow
$loginCommand = aws ecr get-login-password --region $Region
$loginCommand | docker login --username AWS --password-stdin "$AccountId.dkr.ecr.$Region.amazonaws.com"

# Step 3: Build Docker image
Write-Host "🔨 Building Docker image..." -ForegroundColor Yellow
docker build -t weathernow .

# Step 4: Tag image
Write-Host "🏷️ Tagging image for ECR..." -ForegroundColor Yellow
docker tag weathernow:latest "$AccountId.dkr.ecr.$Region.amazonaws.com/weathernow:latest"

# Step 5: Push to ECR
Write-Host "⬆️ Pushing image to ECR..." -ForegroundColor Yellow
docker push "$AccountId.dkr.ecr.$Region.amazonaws.com/weathernow:latest"

# Step 6: Create ECS cluster
Write-Host "🏗️ Creating ECS cluster..." -ForegroundColor Yellow
try {
    aws ecs create-cluster --cluster-name weathernow-cluster --capacity-providers FARGATE --region $Region
    Write-Host "✅ ECS cluster created successfully" -ForegroundColor Green
} catch {
    Write-Host "⚠️ ECS cluster might already exist, continuing..." -ForegroundColor Yellow
}

# Step 7: Update task definition with account ID
Write-Host "📝 Updating task definition..." -ForegroundColor Yellow
$taskDef = Get-Content "task-definition.json" -Raw
$taskDef = $taskDef -replace "YOUR_ACCOUNT_ID", $AccountId
$taskDef | Set-Content "task-definition-updated.json"

# Step 8: Register task definition
Write-Host "📋 Registering task definition..." -ForegroundColor Yellow
aws ecs register-task-definition --cli-input-json file://task-definition-updated.json --region $Region

# Step 9: Create ECS service (if subnet and security group provided)
if ($SubnetId -and $SecurityGroupId) {
    Write-Host "🌐 Creating ECS service..." -ForegroundColor Yellow
    aws ecs create-service `
        --cluster weathernow-cluster `
        --service-name weathernow-service `
        --task-definition weathernow-task:1 `
        --desired-count 1 `
        --launch-type FARGATE `
        --network-configuration "awsvpcConfiguration={subnets=[$SubnetId],securityGroups=[$SecurityGroupId],assignPublicIp=ENABLED}" `
        --region $Region
    
    Write-Host "✅ ECS service created successfully!" -ForegroundColor Green
    
    # Wait for service to be running
    Write-Host "⏳ Waiting for service to be running..." -ForegroundColor Yellow
    aws ecs wait services-running --cluster weathernow-cluster --services weathernow-service --region $Region
    
    # Get public IP
    Write-Host "🔍 Getting public IP address..." -ForegroundColor Yellow
    $taskArn = aws ecs list-tasks --cluster weathernow-cluster --service-name weathernow-service --query 'taskArns[0]' --output text --region $Region
    $taskDetails = aws ecs describe-tasks --cluster weathernow-cluster --tasks $taskArn --query 'tasks[0].attachments[0].details' --region $Region | ConvertFrom-Json
    
    $networkInterfaceId = ($taskDetails | Where-Object { $_.name -eq "networkInterfaceId" }).value
    $publicIp = aws ec2 describe-network-interfaces --network-interface-ids $networkInterfaceId --query 'NetworkInterfaces[0].Association.PublicIp' --output text --region $Region
    
    Write-Host "🎉 Deployment completed successfully!" -ForegroundColor Green
    Write-Host "🌐 Your WeatherNow app is available at: http://$publicIp" -ForegroundColor Cyan
} else {
    Write-Host "⚠️ Subnet ID and Security Group ID not provided. Service not created." -ForegroundColor Yellow
    Write-Host "📝 To create the service manually, run:" -ForegroundColor Yellow
    Write-Host "aws ecs create-service --cluster weathernow-cluster --service-name weathernow-service --task-definition weathernow-task:1 --desired-count 1 --launch-type FARGATE --network-configuration 'awsvpcConfiguration={subnets=[YOUR_SUBNET],securityGroups=[YOUR_SG],assignPublicIp=ENABLED}'" -ForegroundColor Gray
}

Write-Host "📊 To check service status:" -ForegroundColor Yellow
Write-Host "aws ecs describe-services --cluster weathernow-cluster --services weathernow-service --region $Region" -ForegroundColor Gray
