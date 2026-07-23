# Generates apps/backend/.env from POSTGRES_* environment variables.
# Does NOT log passwords. Run from medusa-poc root.
#
# Required env vars:
#   POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DATABASE,
#   POSTGRES_USERNAME, POSTGRES_PASSWORD
# Optional:
#   POSTGRES_SSL_MODE, JWT_SECRET, COOKIE_SECRET

$ErrorActionPreference = "Stop"

$required = @(
  "POSTGRES_HOST",
  "POSTGRES_PORT",
  "POSTGRES_DATABASE",
  "POSTGRES_USERNAME",
  "POSTGRES_PASSWORD"
)

foreach ($name in $required) {
  if (-not [Environment]::GetEnvironmentVariable($name)) {
    Write-Error "Missing required environment variable: $name"
    exit 1
  }
}

$host_ = [Environment]::GetEnvironmentVariable("POSTGRES_HOST")
$port = [Environment]::GetEnvironmentVariable("POSTGRES_PORT")
$database = [Environment]::GetEnvironmentVariable("POSTGRES_DATABASE")
$user = [Environment]::GetEnvironmentVariable("POSTGRES_USERNAME")
$password = [Environment]::GetEnvironmentVariable("POSTGRES_PASSWORD")

# URL-encode password for DATABASE_URL
Add-Type -AssemblyName System.Web
$encodedPassword = [System.Web.HttpUtility]::UrlEncode($password)

$databaseUrl = "postgres://${user}:${encodedPassword}@${host_}:${port}/${database}"

$jwtSecret = [Environment]::GetEnvironmentVariable("JWT_SECRET")
if (-not $jwtSecret) {
  $jwtSecret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
}

$cookieSecret = [Environment]::GetEnvironmentVariable("COOKIE_SECRET")
if (-not $cookieSecret) {
  $cookieSecret = [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
}

$envContent = @"
DATABASE_URL=$databaseUrl
DB_NAME=$database
STORE_CORS=http://localhost:8000
ADMIN_CORS=http://localhost:9000,http://localhost:5173
AUTH_CORS=http://localhost:9000,http://localhost:8000,http://localhost:5173
REDIS_URL=redis://localhost:6379
JWT_SECRET=$jwtSecret
COOKIE_SECRET=$cookieSecret
"@

$outPath = Join-Path $PSScriptRoot "..\apps\backend\.env"
$envContent | Set-Content -Path $outPath -Encoding utf8NoBOM -NoNewline

Write-Host "Created $outPath (credentials not displayed)."
