# Start Docker stack (backend + storefront)
. "$PSScriptRoot\_lib.ps1"

if (-not (Test-Path (Join-Path $script:MedusaRoot ".env.docker"))) {
  throw ".env.docker missing"
}

Write-Host ">>> docker compose up -d"
docker compose --env-file .env.docker up -d
docker compose --env-file .env.docker ps
Write-Host "Backend:    http://localhost:9000/health"
Write-Host "Admin:      http://localhost:9000/app"
Write-Host "Storefront: http://localhost:8000"
Write-Host "DONE"
