<#
.SYNOPSIS
  WattWise AI developer task runner.
.EXAMPLE
  .\scripts\dev.ps1              # Start Vite frontend with live reload (port 8000)
  .\scripts\dev.ps1 backend      # Start FastAPI backend (port 8001)
  .\scripts\dev.ps1 test         # Run pytest suite
  .\scripts\dev.ps1 docker       # Start full stack via Docker Compose
#>
param(
  [ValidateSet("frontend", "backend", "test", "docker")]
  [string]$Target = "frontend"
)

$Root = Resolve-Path "$PSScriptRoot\.."

function Ensure-Venv {
  $venvPython = Join-Path $Root ".venv\Scripts\python.exe"
  if (-not (Test-Path $venvPython)) {
    Write-Host "Creating .venv and installing dependencies..." -ForegroundColor Cyan
    python -m venv (Join-Path $Root ".venv")
    & $venvPython -m pip install -r (Join-Path $Root "requirements-dev.txt")
  }
  return $venvPython
}

switch ($Target) {
  "frontend" {
    Write-Host "Starting frontend with live reload at http://127.0.0.1:8000" -ForegroundColor Green
    Set-Location $Root
    npm run dev
  }
  "backend" {
    $py = Ensure-Venv
    Write-Host "Starting backend at http://127.0.0.1:8001" -ForegroundColor Green
    Set-Location $Root
    & $py -m uvicorn src.main:app --reload --port 8001
  }
  "test" {
    $py = Ensure-Venv
    Set-Location $Root
    & $py -m pytest -v
  }
  "docker" {
    Write-Host "Starting full stack with Docker Compose..." -ForegroundColor Green
    Set-Location $Root
    docker compose up --build
  }
}
