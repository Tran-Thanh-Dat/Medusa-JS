# Create apps/storefront/.env.local
. "$PSScriptRoot\_lib.ps1"

$setup = Join-Path $script:MedusaRoot "scripts\setup-storefront-env.ps1"
if (Test-Path $setup) {
  Write-Host ">>> Running scripts/setup-storefront-env.ps1"
  Write-Host "Pass publishable key via `$env:MEDUSA_PUBLISHABLE_KEY or after seed:demo."
  & $setup
} else {
  $example = Join-Path $script:MedusaRoot "apps\storefront\.env.example"
  $target = Join-Path $script:MedusaRoot "apps\storefront\.env.local"
  if (-not (Test-Path $target)) {
    Copy-Item $example $target
    Write-Host "Created $target — set NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY and region=vn."
  } else {
    Write-Host "Already exists: $target"
  }
}
Write-Host "DONE"
