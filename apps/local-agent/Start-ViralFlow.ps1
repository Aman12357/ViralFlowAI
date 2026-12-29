$ErrorActionPreference = "Stop"
$Root = "C:\ViralFlowAI"
$Repo = Split-Path -Parent $PSScriptRoot
New-Item -ItemType Directory -Force -Path $Root | Out-Null
$Folders = @("storage\intake","storage\originals","storage\rendered","storage\published","storage\failed","logs","models")
foreach ($Folder in $Folders) { New-Item -ItemType Directory -Force -Path (Join-Path $Root $Folder) | Out-Null }
if (-not (Test-Path (Join-Path $Root "config.json"))) {
  Copy-Item (Join-Path $PSScriptRoot "config.example.json") (Join-Path $Root "config.json")
  Write-Host "Created $Root\config.json. Add the permitted YouTube channel IDs before starting."
}
python -m pip install -r (Join-Path $PSScriptRoot "requirements-automation.txt")
Write-Host "Checking FFmpeg..."
ffmpeg -version | Out-Null
ffprobe -version | Out-Null
python (Join-Path $PSScriptRoot "automation.py")
