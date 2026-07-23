# Install monorepo dependencies (pnpm 10.11.1)
. "$PSScriptRoot\_lib.ps1"
Assert-Node20 | Out-Null

Write-Host ">>> pnpm install"
npx --yes pnpm@10.11.1 install
Write-Host "DONE: dependencies installed"
