# Create Medusa Admin user
# Usage:
#   $env:TEMP_ADMIN_PASSWORD = "YourPassword"
#   .\.code\06-create-admin.ps1
# Optional:
#   $env:TEMP_ADMIN_EMAIL = "admin2@medusa-demo.local"
. "$PSScriptRoot\_lib.ps1"
$node = Assert-Node20

$email = if ($env:TEMP_ADMIN_EMAIL) { $env:TEMP_ADMIN_EMAIL } else { "admin2@medusa-demo.local" }
$password = $env:TEMP_ADMIN_PASSWORD
if (-not $password) {
  throw "Set `$env:TEMP_ADMIN_PASSWORD before running (do not hard-code in scripts)."
}

$backend = Join-Path $script:MedusaRoot "apps\backend"
Set-Location $backend
$cli = Join-Path $backend "node_modules\@medusajs\cli\cli.js"

Write-Host ">>> medusa user -e $email"
& $node $cli user -e $email -p $password

$accounts = Join-Path $script:MedusaRoot "logs\accounts.local.txt"
New-Item -ItemType Directory -Force -Path (Join-Path $script:MedusaRoot "logs") | Out-Null
@"
email=$email
password=$password
updated=$(Get-Date -Format o)
"@ | Set-Content -Path (Join-Path $script:MedusaRoot "logs\admin-password.local.txt") -Encoding utf8
Write-Host "Saved credentials hint to logs/admin-password.local.txt (gitignored)."
Write-Host "Also update logs/accounts.local.txt if needed."
Write-Host "DONE — login http://localhost:9000/app"
