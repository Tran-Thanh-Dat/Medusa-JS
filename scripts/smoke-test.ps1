# Smoke test for Medusa Store API
# Requires: Backend running at localhost:9000
# Usage:
#   $env:MEDUSA_PUBLISHABLE_KEY = "pk_xxxxxxxx"
#   .\scripts\smoke-test.ps1

$ErrorActionPreference = "Stop"

$baseUrl = if ($env:MEDUSA_BACKEND_URL) { $env:MEDUSA_BACKEND_URL } else { "http://localhost:9000" }
$key = $env:MEDUSA_PUBLISHABLE_KEY

if (-not $key) {
  Write-Error "Set MEDUSA_PUBLISHABLE_KEY environment variable"
  exit 1
}

$headers = @{
  "x-publishable-api-key" = $key
  "Content-Type"          = "application/json"
}

function Test-Endpoint {
  param(
    [string]$Name,
    [string]$Method,
    [string]$Uri,
    [hashtable]$ExtraHeaders = @{},
    [string]$Body = $null
  )

  Write-Host "`n--- $Name ---"
  Write-Host "$Method $Uri"

  $params = @{
    Uri     = $Uri
    Method  = $Method
    Headers = ($headers + $ExtraHeaders)
  }
  if ($Body) { $params.Body = $Body }

  try {
    $response = Invoke-WebRequest @params -UseBasicParsing
    Write-Host "Status: $($response.StatusCode) OK"
    return $response
  } catch {
    $status = $_.Exception.Response.StatusCode.value__
    Write-Host "Status: $status FAILED"
    Write-Host "Error: $($_.Exception.Message)"
    throw
  }
}

Write-Host "Medusa API Smoke Test"
Write-Host "Backend: $baseUrl"

# 1. Health
Test-Endpoint -Name "Health" -Method "GET" -Uri "$baseUrl/health"

# 2. Regions
$regionsResp = Test-Endpoint -Name "Regions" -Method "GET" -Uri "$baseUrl/store/regions"
$regionsJson = $regionsResp.Content | ConvertFrom-Json
$regionCount = ($regionsJson.regions | Measure-Object).Count
Write-Host "Regions found: $regionCount"

# 3. Products
$productsResp = Test-Endpoint -Name "Products" -Method "GET" -Uri "$baseUrl/store/products?limit=10"
$productsJson = $productsResp.Content | ConvertFrom-Json
$productCount = ($productsJson.products | Measure-Object).Count
Write-Host "Products found: $productCount"

if ($productCount -eq 0) {
  Write-Warning "No products found — run pnpm seed:demo"
}

# 4. Create cart
$regionId = $regionsJson.regions[0].id
$cartBody = (@{ region_id = $regionId } | ConvertTo-Json)
$cartResp = Test-Endpoint -Name "Create Cart" -Method "POST" -Uri "$baseUrl/store/carts" -Body $cartBody
$cartJson = $cartResp.Content | ConvertFrom-Json
$cartId = $cartJson.cart.id
Write-Host "Cart ID: $cartId"

# 5. Add line item
if ($productCount -gt 0) {
  $variantId = $productsJson.products[0].variants[0].id
  $lineItemBody = (@{ variant_id = $variantId; quantity = 1 } | ConvertTo-Json)
  Test-Endpoint -Name "Add Line Item" -Method "POST" -Uri "$baseUrl/store/carts/$cartId/line-items" -Body $lineItemBody
  Write-Host "Added variant: $variantId"
}

Write-Host "`n=== All smoke tests passed ==="
