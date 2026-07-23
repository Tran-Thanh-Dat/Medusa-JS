# Probe external PostgreSQL (migrations / tables)
. "$PSScriptRoot\_lib.ps1"
$node = Assert-Node20

$probe = Join-Path $script:MedusaRoot "scripts\probe-db.mjs"
Write-Host ">>> node scripts/probe-db.mjs"
& $node $probe
Write-Host "DONE"
