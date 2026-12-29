$ErrorActionPreference = "Stop"
$Root = "C:\ViralFlowAI"
New-Item -ItemType Directory -Force -Path $Root | Out-Null
$Folders = @("storage\intake","storage\originals","storage\rendered","storage\published","storage\failed","logs","models")
foreach ($Folder in $Folders) { New-Item -ItemType Directory -Force -Path (Join-Path $Root $Folder) | Out-Null }
$ConfigPath = Join-Path $Root "config.json"
if (-not (Test-Path $ConfigPath)) {
  Copy-Item (Join-Path $PSScriptRoot "config.example.json") $ConfigPath
  Write-Host "Created $ConfigPath. Add permitted YouTube channel IDs."
}
python -m pip install -r (Join-Path $PSScriptRoot "requirements-automation.txt")
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue) -or -not (Get-Command ffprobe -ErrorAction SilentlyContinue)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Write-Host "Installing FFmpeg with Windows Package Manager..."
    winget install --id Gyan.FFmpeg --exact --accept-package-agreements --accept-source-agreements
    $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
  } else {
    throw "FFmpeg/ffprobe not found. Install FFmpeg and add its bin folder to PATH."
  }
}
ffmpeg -version | Out-Null
ffprobe -version | Out-Null
Write-Host "Setup complete. Open your ViralFlow dashboard, generate a one-time pairing code, then pair this PC."
python (Join-Path $PSScriptRoot "agent.py")
