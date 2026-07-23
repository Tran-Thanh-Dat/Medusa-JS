# Start backend + storefront via turbo (requires Node/pnpm on PATH)
. "$PSScriptRoot\_lib.ps1"
Assert-Node20 | Out-Null

Write-Host ">>> pnpm dev (backend 9000 + storefront 8000)"
Write-Host "Prefer Node 20 for Medusa. For portable Node, run 08 + 09 in two terminals instead."
npx --yes pnpm@10.11.1 dev
