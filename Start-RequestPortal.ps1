$projectPath = "C:\PersonalWork\LoginBased"
$url = "http://localhost:3000/login"

Set-Location $projectPath

Write-Host "Starting Request Portal MVP..."
Write-Host "Project: $projectPath"
Write-Host "URL: $url"
Write-Host ""

$runningServer = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue

if ($runningServer) {
    Write-Host "Next.js is already running on port 3000."
} else {
    # Use npm.cmd directly so Windows does not try to run the npm.ps1 shim.
    Start-Process -FilePath "npm.cmd" -ArgumentList "run", "dev" -WorkingDirectory $projectPath -WindowStyle Hidden
    Start-Sleep -Seconds 6
}


Start-Process $url

Write-Host "Done. If the browser opens before Next.js finishes compiling, refresh the page once."
