# API Smoke Test — Medusa DTC Starter (Vietnam Demo)

Manual and scripted checks for Store and Admin APIs. **Do not commit real API keys or tokens.**

## Prerequisites

- Backend running at `http://localhost:9000`
- Publishable API key created and linked to sales channel
- Set environment variable before running scripts:

```powershell
$env:MEDUSA_PUBLISHABLE_KEY = "pk_xxxxxxxx"
```

## Endpoints

### 1. Health check

```http
GET http://localhost:9000/health
```

**Expected:** `200 OK`, body indicates healthy.

### 2. List regions

```http
GET http://localhost:9000/store/regions
x-publishable-api-key: <PUBLISHABLE_API_KEY>
```

**Expected:** `200`, includes Vietnam region with `currency_code: vnd`.

### 3. List products

```http
GET http://localhost:9000/store/products
x-publishable-api-key: <PUBLISHABLE_API_KEY>
```

**Expected:** `200`, at least 5 demo products.

Optional query params:

```http
GET http://localhost:9000/store/products?country_code=vn
```

### 4. Create cart

```http
POST http://localhost:9000/store/carts
Content-Type: application/json
x-publishable-api-key: <PUBLISHABLE_API_KEY>

{
  "region_id": "<REGION_ID>"
}
```

**Expected:** `200`, returns cart object with `id`.

### 5. Add line item

```http
POST http://localhost:9000/store/carts/{cart_id}/line-items
Content-Type: application/json
x-publishable-api-key: <PUBLISHABLE_API_KEY>

{
  "variant_id": "<VARIANT_ID>",
  "quantity": 1
}
```

**Expected:** `200`, cart includes line item.

## Automated script

Run from repo root:

```powershell
.\scripts\smoke-test.ps1
```

Requires `$env:MEDUSA_PUBLISHABLE_KEY`.

## Common failures

| Status | Cause | Fix |
|--------|-------|-----|
| 401/403 on `/store/*` | Missing or invalid publishable key | Verify key in Admin, set env var |
| 404 on products | Region/country mismatch | Use `country_code=vn` |
| CORS error | Storefront origin not in `STORE_CORS` | Add `http://localhost:8000` to backend `.env` |
| Connection refused | Backend not running | `pnpm dev:backend` |

## Postman collection

Optional: import `postman/medusa-demo.postman_collection.json` if created.

Variables to set in Postman (not stored in repo):

- `base_url` = `http://localhost:9000`
- `publishable_api_key` = your key
- `cart_id` = from create cart response
- `variant_id` = from products response
