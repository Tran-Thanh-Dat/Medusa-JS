# Shared helpers for .code scripts
# Dot-source: . "$PSScriptRoot\_lib.ps1"

$ErrorActionPreference = "Stop"

$script:MedusaRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
Set-Location $script:MedusaRoot

$script:PortableNode = Join-Path $script:MedusaRoot ".tools\node-v20.20.2-win-x64\node.exe"

function Get-MedusaNode {
  if (Test-Path $script:PortableNode) {
    return $script:PortableNode
  }
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if ($cmd) { return $cmd.Source }
  throw "Node.js not found. Install Node 20+ or place portable Node at .tools/node-v20.20.2-win-x64/node.exe"
}

function Assert-Node20 {
  $node = Get-MedusaNode
  $ver = & $node -v
  Write-Host "Using Node: $node ($ver)"
  if ($ver -notmatch '^v20\.') {
    Write-Warning "Medusa POC prefers Node 20. Current: $ver (Node 24 caused migrate hangs historically)."
  }
  return $node
}

function Get-PublishableKey {
  $paths = @(
    (Join-Path $script:MedusaRoot ".env.docker"),
    (Join-Path $script:MedusaRoot "apps\storefront\.env.local")
  )
  foreach ($p in $paths) {
    if (-not (Test-Path $p)) { continue }
    $m = Select-String -Path $p -Pattern '^NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=(.+)$' | Select-Object -First 1
    if ($m) { return $m.Matches.Groups[1].Value.Trim() }
  }
  return $env:MEDUSA_PUBLISHABLE_KEY
}

Write-Host "Repo root: $script:MedusaRoot"
