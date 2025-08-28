# WeatherNow Application Launcher
# Opens the WeatherNow weather application in the default browser

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    WeatherNow Application Launcher    " -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Current application URL
$AppUrl = "https://tinyurl.com/WeatherNou"

param(
    [switch]$GetCurrentIP
)

if ($GetCurrentIP) {
    Write-Host "🔍 Getting current application IP..." -ForegroundColor Yellow
    try {
        $taskArn = aws ecs list-tasks --cluster weathernow-cluster --service-name weathernow-service --desired-status RUNNING --query 'taskArns[0]' --output text --region us-east-1
        $networkInterfaceId = aws ecs describe-tasks --cluster weathernow-cluster --tasks $taskArn --query 'tasks[0].attachments[0].details[?name==`networkInterfaceId`].value' --output text --region us-east-1
        $publicIp = aws ec2 describe-network-interfaces --network-interface-ids $networkInterfaceId --query 'NetworkInterfaces[0].Association.PublicIp' --output text --region us-east-1
        
        Write-Host "✅ Current IP: $publicIp" -ForegroundColor Green
        $url = "http://$publicIp"
    }
    catch {
        Write-Host "⚠️ Could not get current IP, using default..." -ForegroundColor Yellow
        $url = "http://34.229.22.102"
    }
}
else {
    $url = "http://34.229.22.102"
}

Write-Host "🚀 Opening WeatherNow at: $url" -ForegroundColor Green
Write-Host ""

Start-Process $url

Write-Host "✅ WeatherNow launched successfully!" -ForegroundColor Green
Write-Host "🌐 Access from any device: $url" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 Tip: Use -GetCurrentIP flag to auto-detect the latest IP address" -ForegroundColor Gray
