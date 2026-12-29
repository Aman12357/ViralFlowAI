$ErrorActionPreference = "Stop"
$Root = "C:\\ViralFlowAI"
$RepoPath = Join-Path $Root "app"
New-Item -ItemType Directory -Force -Path $Root | Out-Null

function Ensure-Command($Name, $PackageId) {
  if (Get-Command $Name -ErrorAction SilentlyContinue) { return }
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    throw "$Name is missing and winget is unavailable. Install $Name, then rerun this installer."
  }
  winget install --id $PackageId --exact --accept-package-agreements --accept-source-agreements
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
  }
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "$Name was installed but is not available in this PowerShell session. Close and reopen PowerShell, then rerun."
  }
}

Ensure-Command "git" "Git.Git"
Ensure-Command "python" "Python.Python.3.12"

if (Test-Path (Join-Path $RepoPath ".git")) {
  git -C $RepoPath pull --ff-only
} elseif (Test-Path $RepoPath) {
  throw "$RepoPath exists but is not a Git repository. Rename it and rerun."
} else {
  git clone https://github.com/Aman12357/ViralFlowAI.git $RepoPath
}

powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $RepoPath "apps\\local-agent\\Start-ViralFlow.ps1")
