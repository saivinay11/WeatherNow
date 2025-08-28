# WeatherNow - All Commands with Explanations & Impact

## 🔧 **AWS Configuration Commands**

### **1. Configure AWS CLI**
```bash
aws configure
```
**Purpose**: Sets up AWS credentials and default region  
**Impact**: Enables all AWS commands to work with your account  
**Required**: Your Access Key, Secret Key, Region (us-east-1)

### **2. Get AWS Account ID**
```bash
aws sts get-caller-identity --query Account --output text
```
**Purpose**: Retrieves your AWS account number  
**Impact**: Needed for ECR image URIs and IAM role ARNs  
**Result**: `515966540588`

### **3. Get Default VPC Subnet**
```bash
aws ec2 describe-subnets --filters "Name=default-for-az,Values=true" --query 'Subnets[0].SubnetId' --output text --region us-east-1
```
**Purpose**: Finds your default subnet for ECS tasks  
**Impact**: Where your containers will run in the network  
**Result**: `subnet-04c89472cdce19b0f`

### **4. Get Default Security Group**
```bash
aws ec2 describe-security-groups --filters "Name=group-name,Values=default" --query 'SecurityGroups[0].GroupId' --output text --region us-east-1
```
**Purpose**: Gets the default firewall rules group  
**Impact**: Controls network access to your application  
**Result**: `sg-0364a88a090c56088`

---

## 🔐 **Security Configuration Commands**

### **5. Open HTTP Port (Port 80)**
```bash
aws ec2 authorize-security-group-ingress \
    --group-id sg-0364a88a090c56088 \
    --protocol tcp \
    --port 80 \
    --cidr 0.0.0.0/0 \
    --region us-east-1
```
**Purpose**: Allows internet traffic to reach your weather app  
**Impact**: Makes your application accessible from anywhere  
**Security**: Opens port 80 to the world (0.0.0.0/0)

---

## 📦 **Docker Container Registry Commands**

### **6. Create ECR Repository**
```bash
aws ecr create-repository --repository-name weathernow --region us-east-1
```
**Purpose**: Creates a private Docker image storage on AWS  
**Impact**: Where your WeatherNow container image is stored  
**Result**: Repository URI for pushing/pulling images

### **7. Login to ECR**
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 515966540588.dkr.ecr.us-east-1.amazonaws.com
```
**Purpose**: Authenticates Docker to push images to ECR  
**Impact**: Allows uploading your WeatherNow container  
**Security**: Uses temporary tokens for secure access

### **8. Build Docker Image**
```bash
docker build -t weathernow .
```
**Purpose**: Creates container image from your WeatherNow files  
**Impact**: Packages HTML, CSS, JS, nginx into deployable container  
**Files Used**: Dockerfile, index.html, styles.css, script.js, nginx.conf

### **9. Tag Image for ECR**
```bash
docker tag weathernow:latest 515966540588.dkr.ecr.us-east-1.amazonaws.com/weathernow:latest
```
**Purpose**: Labels image with ECR repository path  
**Impact**: Prepares image for upload to AWS  
**Format**: `account-id.dkr.ecr.region.amazonaws.com/repo:tag`

### **10. Push Image to ECR**
```bash
docker push 515966540588.dkr.ecr.us-east-1.amazonaws.com/weathernow:latest
```
**Purpose**: Uploads WeatherNow container to AWS  
**Impact**: Makes image available for ECS deployment  
**Size**: ~50MB (nginx + your files)

---

## 🚀 **ECS Deployment Commands**

### **11. Create ECS Cluster**
```bash
aws ecs create-cluster --cluster-name weathernow-cluster --region us-east-1
```
**Purpose**: Creates container orchestration environment  
**Impact**: Provides compute resources to run your app  
**Type**: Fargate (serverless containers)

### **12. Create CloudWatch Log Group**
```bash
aws logs create-log-group --log-group-name /ecs/weathernow --region us-east-1
```
**Purpose**: Sets up logging for your application  
**Impact**: Captures container logs for debugging  
**Retention**: Default 30 days (configurable)

### **13. Register Task Definition**
```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json --region us-east-1
```
**Purpose**: Defines how your container should run  
**Impact**: Specifies CPU, memory, image, ports, logging  
**File**: Uses `task-definition.json` with your settings

### **14. Create ECS Service**
```bash
aws ecs create-service \
    --cluster weathernow-cluster \
    --service-name weathernow-service \
    --task-definition weathernow-task:1 \
    --desired-count 1 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[subnet-04c89472cdce19b0f],securityGroups=[sg-0364a88a090c56088],assignPublicIp=ENABLED}" \
    --region us-east-1
```
**Purpose**: Runs and maintains your WeatherNow application  
**Impact**: Keeps 1 instance running 24/7, auto-restarts if crashes  
**Network**: Assigns public IP for internet access

---

## 🔍 **Monitoring & Management Commands**

### **15. List Running Tasks**
```bash
aws ecs list-tasks --cluster weathernow-cluster --service-name weathernow-service --desired-status RUNNING --query 'taskArns[0]' --output text --region us-east-1
```
**Purpose**: Gets the ID of your running container  
**Impact**: Needed to find network details and logs  
**Output**: Task ARN (unique identifier)

### **16. Get Network Interface ID**
```bash
aws ecs describe-tasks --cluster weathernow-cluster --tasks <TASK_ARN> --query 'tasks[0].attachments[0].details[?name==`networkInterfaceId`].value' --output text --region us-east-1
```
**Purpose**: Finds the network adapter of your container  
**Impact**: Needed to get the public IP address  
**Use**: Replace `<TASK_ARN>` with result from command 15

### **17. Get Public IP Address**
```bash
aws ec2 describe-network-interfaces --network-interface-ids <ENI_ID> --query 'NetworkInterfaces[0].Association.PublicIp' --output text --region us-east-1
```
**Purpose**: Gets the internet-accessible IP of your app  
**Impact**: This is how users access WeatherNow  
**Result**: `34.229.22.102` (changes when container restarts)

---

## 🛠️ **Service Management Commands**

### **18. Stop Service (Save Money)**
```bash
aws ecs update-service --cluster weathernow-cluster --service weathernow-service --desired-count 0 --region us-east-1
```
**Purpose**: Stops your application to avoid charges  
**Impact**: App becomes inaccessible, costs drop to $0  
**Use Case**: When not needed for extended periods

### **19. Start Service**
```bash
aws ecs update-service --cluster weathernow-cluster --service weathernow-service --desired-count 1 --region us-east-1
```
**Purpose**: Restarts your application  
**Impact**: App becomes accessible again, billing resumes  
**Note**: Public IP will change after restart

### **20. Force New Deployment**
```bash
aws ecs update-service --cluster weathernow-cluster --service weathernow-service --force-new-deployment --region us-east-1
```
**Purpose**: Restarts containers with latest image  
**Impact**: Updates app without changing service configuration  
**Use Case**: After pushing new Docker image to ECR

---

## 📊 **Monitoring Commands**

### **21. View Service Status**
```bash
aws ecs describe-services --cluster weathernow-cluster --services weathernow-service --region us-east-1
```
**Purpose**: Shows detailed service information  
**Impact**: Check running status, task count, events  
**Output**: JSON with service health and configuration

### **22. View Task Logs**
```bash
aws logs get-log-events --log-group-name /ecs/weathernow --log-stream-name ecs/weathernow-container/<TASK_ID> --region us-east-1
```
**Purpose**: Read application logs for debugging  
**Impact**: See nginx access logs, error messages  
**Use Case**: Troubleshooting when app doesn't work

### **23. Check Container Health**
```bash
curl -I http://34.229.22.102
```
**Purpose**: Tests if your application is responding  
**Impact**: Verifies WeatherNow is accessible  
**Expected**: HTTP 200 OK response

---

## 🧹 **Cleanup Commands (If Needed)**

### **24. Delete ECS Service**
```bash
aws ecs delete-service --cluster weathernow-cluster --service weathernow-service --force --region us-east-1
```
**Purpose**: Removes the running service  
**Impact**: Stops all containers and billing  
**Warning**: Application becomes permanently unavailable

### **25. Delete ECS Cluster**
```bash
aws ecs delete-cluster --cluster weathernow-cluster --region us-east-1
```
**Purpose**: Removes the container environment  
**Impact**: Cleans up cluster resources  
**Prerequisite**: All services must be deleted first

### **26. Delete ECR Repository**
```bash
aws ecr delete-repository --repository-name weathernow --force --region us-east-1
```
**Purpose**: Removes Docker image storage  
**Impact**: Deletes all stored container images  
**Warning**: Cannot recover images after deletion

---

## 💡 **Local Development Commands**

### **27. Test Locally with Docker**
```bash
docker run -p 8080:80 weathernow
```
**Purpose**: Run WeatherNow on your local machine  
**Impact**: Test changes before deploying to AWS  
**Access**: http://localhost:8080

### **28. Build for Local Testing**
```bash
docker build -t weathernow .
```
**Purpose**: Create container image for local testing  
**Impact**: Packages your latest changes  
**Files**: Uses current directory files

---

## 📈 **Cost Impact Summary**

| Command Category | Cost Impact | Monthly Cost |
|------------------|-------------|--------------|
| **AWS Configuration** | Free | $0 |
| **Security Setup** | Free | $0 |
| **ECR Repository** | Storage only | ~$0 (under 500MB) |
| **ECS Cluster** | Free (serverless) | $0 |
| **ECS Service Running** | **Main cost** | **$8-12** |
| **CloudWatch Logs** | Free tier | ~$0 (under 5GB) |
| **Data Transfer** | Free tier | ~$0 (under 1GB) |

**Total Monthly Cost**: ~$8-12 (only when service is running)

---

## 🎯 **Command Categories by Purpose**

### **Setup (Run Once)**
- Commands 1-4: AWS configuration
- Commands 5-6: Security and repository setup
- Command 12: Log group creation

### **Deploy Application (Run When Updating)**
- Commands 7-11: Build and push container
- Commands 13-14: Deploy to ECS

### **Daily Operations**
- Commands 15-17: Get current IP
- Commands 21-23: Monitor health
- Commands 18-20: Start/stop/update

### **Emergency/Cleanup**
- Commands 24-26: Delete resources
- Commands 27-28: Local testing

---

## ⚠️ **Critical Commands for WeatherNow**

**Most Important for Daily Use:**
1. **Get Public IP** (Commands 15-17): Find current access URL
2. **Stop Service** (Command 18): Save money when not needed
3. **Start Service** (Command 19): Resume application
4. **Check Health** (Command 23): Verify app is working

**Most Expensive if Forgotten:**
- **Stop Service** (Command 18): Prevents continuous $8-12/month charges
- **Delete Resources** (Commands 24-26): Complete cleanup to avoid all charges
