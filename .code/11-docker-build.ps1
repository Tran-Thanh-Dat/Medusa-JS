# Build Docker images (backend + storefront)
# Requires: Docker Desktop, .env.docker, VPN if DB is on company network
. "$PSScriptRoot\_lib.ps1"

$envFile = Join-Path $script:MedusaRoot ".env.docker"
if (-not (Test-Path $envFile)) {
  throw ".env.docker missing. Copy from .env.docker.example and fill values (no localhost in DATABASE_URL)."
}

Write-Host ">>> docker compose build backend"
docker compose --env-file .env.docker build backend
if ($LASTEXITCODE -ne 0) { throw "backend build failed" }

Write-Host ">>> ensure backend is up for storefront next build (API fetch)"
docker compose --env-file .env.docker up -d backend
$deadline = (Get-Date).AddMinutes(2)
do {
  Start-Sleep -Seconds 4
  try {
    $r = Invoke-WebRequest http://localhost:9000/health -UseBasicParsing -TimeoutSec 5
    if ($r.StatusCode -eq 200) { break }
  } catch { Write-Host "waiting health..." }
} while ((Get-Date) -lt $deadline)

Write-Host ">>> docker compose build storefront (host.docker.internal)"
docker compose --env-file .env.docker build `
  --build-arg NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://host.docker.internal:9000 `
  storefront
if ($LASTEXITCODE -ne 0) { throw "storefront build failed" }

Write-Host "DONE: images built"
