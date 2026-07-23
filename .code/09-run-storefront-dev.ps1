# Start Next.js storefront on port 8000 — Node 20
. "$PSScriptRoot\_lib.ps1"
$node = Assert-Node20

$sf = Join-Path $script:MedusaRoot "apps\storefront"
Set-Location $sf
$next = Join-Path $sf "node_modules\next\dist\bin\next"

if (-not (Test-Path (Join-Path $sf ".env.local"))) {
  Write-Warning ".env.local missing — run .\.code\03-setup-storefront-env.ps1"
}

Write-Host ">>> next dev --turbopack -p 8000 → http://localhost:8000"
& $node $next dev --turbopack -p 8000
