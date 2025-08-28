# AWS Prerequisites Setup for WeatherNow ECS Deployment

## Required Information
Before deploying, you'll need:
1. **AWS Account ID** - Find this in AWS Console top-right corner
2. **Default VPC Subnet ID** - Get from VPC console
3. **Security Group ID** - Create or use existing one with port 80 open

## Quick Setup Commands

### 1. Get your AWS Account ID
```bash
aws sts get-caller-identity --query Account --output text
```

### 2. Get Default VPC and Subnet
```bash
# Get default VPC
aws ec2 describe-vpcs --filters "Name=isDefault,Values=true" --query 'Vpcs[0].VpcId' --output text

# Get public subnet from default VPC
aws ec2 describe-subnets --filters "Name=vpc-id,Values=YOUR_VPC_ID" "Name=map-public-ip-on-launch,Values=true" --query 'Subnets[0].SubnetId' --output text
```

### 3. Create Security Group (if needed)
```bash
# Create security group
aws ec2 create-security-group --group-name weathernow-sg --description "Security group for WeatherNow app" --vpc-id YOUR_VPC_ID

# Add inbound rule for HTTP (port 80)
aws ec2 authorize-security-group-ingress --group-id YOUR_SG_ID --protocol tcp --port 80 --cidr 0.0.0.0/0
```

### 4. Create IAM Role for ECS Task Execution
```bash
# Create trust policy file
cat > trust-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "ecs-tasks.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

# Create IAM role
aws iam create-role --role-name ecsTaskExecutionRole --assume-role-policy-document file://trust-policy.json

# Attach policy
aws iam attach-role-policy --role-name ecsTaskExecutionRole --policy-arn arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy
```

## Deployment Options

### Option 1: Automated Deployment (Recommended)
```powershell
# Run the PowerShell deployment script
.\deploy.ps1 -AccountId "123456789012" -SubnetId "subnet-abc123" -SecurityGroupId "sg-abc123"
```

### Option 2: Manual Step-by-Step
Follow the commands in `deploy-commands.md`

### Option 3: Using AWS Console
1. Go to ECS Console
2. Create cluster (Fargate)
3. Create task definition using `task-definition.json`
4. Create service with public IP enabled

## Troubleshooting

### Common Issues:
1. **IAM Role Missing**: Create `ecsTaskExecutionRole` with proper permissions
2. **Network Issues**: Ensure subnet has internet gateway and public IP assignment
3. **Security Group**: Must allow inbound traffic on port 80
4. **ECR Permissions**: Ensure AWS CLI has ECR push permissions

### Useful Commands:
```bash
# Check ECS service status
aws ecs describe-services --cluster weathernow-cluster --services weathernow-service

# View logs
aws logs get-log-events --log-group-name /ecs/weathernow --log-stream-name ecs/weathernow-container/TASK_ID

# Update service (after new image push)
aws ecs update-service --cluster weathernow-cluster --service weathernow-service --force-new-deployment
```
