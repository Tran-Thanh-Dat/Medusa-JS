# Generates apps/storefront/.env.local from environment variables.
# Run from medusa-poc root.
#
# Required:
#   MEDUSA_PUBLISHABLE_KEY (or NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY)

$ErrorActionPreference = "Stop"

$key = [Environment]::GetEnvironmentVariable("MEDUSA_PUBLISHABLE_KEY")
if (-not $key) {
  $key = [Environment]::GetEnvironmentVariable("NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY")
}
if (-not $key) {
  Write-Error "Set MEDUSA_PUBLISHABLE_KEY or NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY"
  exit 1
}

$backendUrl = [Environment]::GetEnvironmentVariable("NEXT_PUBLIC_MEDUSA_BACKEND_URL")
if (-not $backendUrl) { $backendUrl = "http://localhost:9000" }

$region = [Environment]::GetEnvironmentVariable("NEXT_PUBLIC_DEFAULT_REGION")
if (-not $region) { $region = "vn" }

$baseUrl = [Environment]::GetEnvironmentVariable("NEXT_PUBLIC_BASE_URL")
if (-not $baseUrl) { $baseUrl = "http://localhost:8000" }

$envContent = @"
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$key
NEXT_PUBLIC_MEDUSA_BACKEND_URL=$backendUrl
NEXT_PUBLIC_DEFAULT_REGION=$region
NEXT_PUBLIC_BASE_URL=$baseUrl
NODE_ENV=development
"@

$outPath = Join-Path $PSScriptRoot "..\apps\storefront\.env.local"
$envContent | Set-Content -Path $outPath -Encoding UTF8 -NoNewline

Write-Host "Created $outPath (publishable key not displayed)."
