# API smoke test against running backend
. "$PSScriptRoot\_lib.ps1"

$pk = Get-PublishableKey
if (-not $pk) {
  throw "Set MEDUSA_PUBLISHABLE_KEY or put NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY in .env.local / .env.docker"
}

$env:MEDUSA_BACKEND_URL = if ($env:MEDUSA_BACKEND_URL) { $env:MEDUSA_BACKEND_URL } else { "http://localhost:9000" }
$env:MEDUSA_PUBLISHABLE_KEY = $pk

Write-Host ">>> scripts/smoke-test.ps1 (backend=$($env:MEDUSA_BACKEND_URL))"
& (Join-Path $script:MedusaRoot "scripts\smoke-test.ps1")
Write-Host "EXIT=$LASTEXITCODE"
