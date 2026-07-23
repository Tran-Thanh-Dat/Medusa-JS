# Seed Vietnam demo (region VN/VND, 5 products, publishable key)
. "$PSScriptRoot\_lib.ps1"
$node = Assert-Node20

$backend = Join-Path $script:MedusaRoot "apps\backend"
Set-Location $backend
$cli = Join-Path $backend "node_modules\@medusajs\cli\cli.js"

Write-Host ">>> medusa exec ./src/scripts/seed-demo.ts"
& $node $cli exec ./src/scripts/seed-demo.ts
Write-Host "DONE — copy publishable key into apps/storefront/.env.local and .env.docker"
