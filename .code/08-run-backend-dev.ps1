# Start Medusa backend (develop) on port 9000 — Node 20
. "$PSScriptRoot\_lib.ps1"
$node = Assert-Node20

$backend = Join-Path $script:MedusaRoot "apps\backend"
Set-Location $backend
$cli = Join-Path $backend "node_modules\@medusajs\cli\cli.js"
$env:NODE_ENV = "development"

Write-Host ">>> medusa develop → http://localhost:9000 (Admin /app)"
& $node $cli develop
