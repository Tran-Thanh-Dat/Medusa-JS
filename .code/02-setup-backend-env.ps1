# Create apps/backend/.env from POC setup script / examples
. "$PSScriptRoot\_lib.ps1"

$setup = Join-Path $script:MedusaRoot "scripts\setup-backend-env.ps1"
if (Test-Path $setup) {
  Write-Host ">>> Running scripts/setup-backend-env.ps1"
  Write-Host "Requires env POSTGRES_PASSWORD (and optional POSTGRES_HOST/PORT/USER)."
  & $setup
} else {
  $example = Join-Path $script:MedusaRoot "apps\backend\.env.example"
  $target = Join-Path $script:MedusaRoot "apps\backend\.env"
  if (-not (Test-Path $target)) {
    Copy-Item $example $target
    Write-Host "Created $target — edit DATABASE_URL and secrets."
  } else {
    Write-Host "Already exists: $target"
  }
}
Write-Host "DONE"
