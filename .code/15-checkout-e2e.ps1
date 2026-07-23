# Checkout E2E via Store API (guest cart → order)
. "$PSScriptRoot\_lib.ps1"
$node = Assert-Node20

$pk = Get-PublishableKey
if (-not $pk) {
  throw "Publishable key required (seed:demo then .env.local / .env.docker)"
}

$env:MEDUSA_BACKEND_URL = if ($env:MEDUSA_BACKEND_URL) { $env:MEDUSA_BACKEND_URL } else { "http://localhost:9000" }
$env:MEDUSA_PUBLISHABLE_KEY = $pk

Write-Host ">>> scripts/checkout-e2e.mjs"
& $node (Join-Path $script:MedusaRoot "scripts\checkout-e2e.mjs")
Write-Host "EXIT=$LASTEXITCODE"
