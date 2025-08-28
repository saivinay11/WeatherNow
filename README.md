# WeatherNow - Real-time Weather Website

A beautiful, responsive weather application that provides real-time weather updates with dynamic themes and animations based on current weather conditions.

## Features

- **Real-time Weather Data**: Powered by OpenWeatherMap API
- **Dynamic Themes**: Background and animations change based on weather conditions
  - Sunny: Bright gradient with animated sun rays
  - Rainy: Dark theme with animated raindrops
  - Cloudy: Soft theme with floating clouds
  - Snowy: Light theme with falling snowflakes
  - Stormy: Dark theme with lightning effects
  - Misty: Soft theme with fog effects
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Location Services**: Auto-detect user location or search by city name
- **Clean UI**: Modern, user-friendly interface with glassmorphism design
- **Containerized**: Ready for deployment on AWS ECS

## Setup Instructions

### 1. Get OpenWeatherMap API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Generate an API key
4. Replace `YOUR_OPENWEATHERMAP_API_KEY` in `script.js` with your actual API key

### 2. Local Development

Open `index.html` in your browser or serve it using a local web server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .

# Using PHP
php -S localhost:8000
```

### 3. Docker Deployment

Build and run the Docker container:

```bash
# Build the image
docker build -t weathernow .

# Run the container
docker run -p 80:80 weathernow

# Or use docker-compose
docker-compose up -d
```

## AWS ECS Deployment

### Prerequisites

- AWS CLI configured
- Docker installed
- ECR repository created

### Steps

1. **Create ECR Repository**:
```bash
aws ecr create-repository --repository-name weathernow --region us-east-1
```

2. **Build and Push Docker Image**:
```bash
# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Build image
docker build -t weathernow .

# Tag image
docker tag weathernow:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/weathernow:latest

# Push image
docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/weathernow:latest
```

3. **Create ECS Cluster**:
```bash
aws ecs create-cluster --cluster-name weathernow-cluster --capacity-providers FARGATE
```

4. **Update Task Definition**:
   - Edit `task-definition.json`
   - Replace `YOUR_ACCOUNT_ID` with your AWS account ID
   - Replace `YOUR_ECR_REPO_URI` with your ECR repository URI

5. **Register Task Definition**:
```bash
aws ecs register-task-definition --cli-input-json file://task-definition.json
```

6. **Create ECS Service**:
```bash
aws ecs create-service \
  --cluster weathernow-cluster \
  --service-name weathernow-service \
  --task-definition weathernow-task:1 \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-12345],securityGroups=[sg-12345],assignPublicIp=ENABLED}"
```

### Load Balancer Setup (Optional)

For production deployment, consider setting up an Application Load Balancer:

1. Create an ALB
2. Create target group for port 80
3. Update ECS service to use the target group
4. Configure health checks on `/health` endpoint

## Project Structure

```
WeatherNow/
├── index.html              # Main HTML file
├── styles.css              # CSS with weather themes and animations
├── script.js               # JavaScript for API calls and interactions
├── nginx.conf              # Nginx configuration for container
├── Dockerfile              # Docker configuration
├── docker-compose.yml      # Docker Compose configuration
├── task-definition.json    # ECS task definition
└── README.md              # This file
```

## Weather Themes

The application automatically switches between different themes based on weather conditions:

- **Sunny**: Bright blue gradient with animated sun and rays
- **Rainy**: Dark gradient with animated raindrops
- **Cloudy**: Gray gradient with floating cloud animations
- **Snowy**: Light gradient with falling snowflakes
- **Stormy**: Dark theme with lightning flash effects
- **Misty**: Soft gradient with fog/mist effects

## API Usage

The application uses the OpenWeatherMap API:
- Current Weather Data API for real-time weather information
- Geocoding API for location search functionality

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Security Features

- Content Security Policy headers
- XSS protection
- CORS configuration
- Non-root container user
- Health check endpoints

## Performance Optimizations

- Gzip compression enabled
- Static asset caching
- Optimized images and fonts
- Minimal JavaScript bundle
- Efficient CSS animations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues and questions, please create an issue in the repository or contact the development team.
