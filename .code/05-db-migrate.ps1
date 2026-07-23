# Run Medusa database migrations (Node 20 recommended)
# Does NOT use db:setup / does NOT drop schema.
. "$PSScriptRoot\_lib.ps1"
$node = Assert-Node20

$backend = Join-Path $script:MedusaRoot "apps\backend"
Set-Location $backend
$env:NODE_ENV = "development"

$cli = Join-Path $backend "node_modules\@medusajs\cli\cli.js"
if (-not (Test-Path $cli)) {
  throw "Medusa CLI missing. Run .\.code\01-install-deps.ps1 first."
}

New-Item -ItemType Directory -Force -Path (Join-Path $script:MedusaRoot "logs") | Out-Null
$log = Join-Path $script:MedusaRoot "logs\migrate.log"

Write-Host ">>> medusa db:migrate (log: $log)"
Write-Host "Tip: ensure medusa-config.ts has databaseDriverOptions.connection.ssl=false for non-SSL external PG."
& $node $cli db:migrate --verbose 2>&1 | Tee-Object -FilePath $log
Write-Host "EXIT=$LASTEXITCODE"
Write-Host "Verify with: .\.code\04-db-probe.ps1"
