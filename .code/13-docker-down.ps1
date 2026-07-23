# Stop Docker stack
. "$PSScriptRoot\_lib.ps1"

Write-Host ">>> docker compose down"
docker compose --env-file .env.docker down
Write-Host "DONE"
