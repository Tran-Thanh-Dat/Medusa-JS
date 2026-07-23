# Hướng dẫn Setup Base — Medusa DTC Starter (bản tiếng Việt)

Hướng dẫn **setup từ đầu đến cuối** cho môi trường local / TEST / STAGING.  
Bản tiếng Anh xem: [README.md](README.md), [README-LOCAL-SETUP.en.md](README-LOCAL-SETUP.en.md), [README-DOCKER.md](README-DOCKER.md).

> **Phạm vi:** môi trường **TEST / STAGING** trên máy local (hoặc Docker Desktop).  
> **Không** dùng làm production.

---

## Tổng quan luồng setup

```text
1. Chuẩn bị môi trường (Node 20, pnpm, Git, VPN nếu cần)
2. Clone source
3. Cài dependency
4. Tạo .env backend
5. Migrate database
6. Tạo admin user
7. Seed dữ liệu demo Việt Nam
8. Tạo .env.local storefront
9. Chạy Backend + Storefront
10. Kiểm tra listing / checkout / smoke
11. (Tuỳ chọn) Docker Desktop
```

Script chạy sẵn nằm trong [`.code/`](.code/README.md).

---

## 1. Yêu cầu trước

| Công cụ | Phiên bản | Kiểm tra |
|---------|-----------|----------|
| Node.js | **20.x** (khuyến nghị) | `node --version` |
| pnpm | 10.11.1 | `npx pnpm@10.11.1 --version` |
| Git | bất kỳ | `git --version` |
| PostgreSQL | 15+ (server ngoài) | Có quyền kết nối host:port |
| Docker Desktop | (tuỳ chọn, Phase Docker) | `docker version` |

### Node 20 portable (Windows, nếu chưa cài Node 20)

Nếu máy đang dùng Node 24, dùng Node portable trong repo:

```text
.tools/node-v20.20.2-win-x64/node.exe
```

Thư mục `.tools/` **không** commit lên Git.

### VPN / mạng

Nếu PostgreSQL nằm trong mạng công ty: **bật VPN** trước khi migrate / chạy backend.

---

## 2. Clone source

```powershell
git clone <URL-repo-của-bạn>
cd medusa-poc
git checkout feature/medusa-demo
```

---

## 3. Cài dependency

```powershell
.\.code\01-install-deps.ps1
```

Hoặc:

```powershell
npx pnpm@10.11.1 install
```

**Không** dùng `npm install`.

---

## 4. Tạo file môi trường Backend

### Cách A — Script (khuyến nghị)

```powershell
$env:POSTGRES_HOST = "192.168.125.6"
$env:POSTGRES_PORT = "5424"
$env:POSTGRES_DATABASE = "MEDUSA-JS-DTC-STARTER"
$env:POSTGRES_USERNAME = "postgres"
$env:POSTGRES_PASSWORD = "<MAT_KHAU_DB>"

.\.code\02-setup-backend-env.ps1
```

### Cách B — Thủ công

```powershell
copy apps\backend\.env.example apps\backend\.env
# Sửa apps/backend/.env
```

Nội dung tối thiểu trong `apps/backend/.env`:

```env
DATABASE_URL=postgres://<USER>:<PASSWORD>@<HOST>:<PORT>/MEDUSA-JS-DTC-STARTER
DB_NAME=MEDUSA-JS-DTC-STARTER
STORE_CORS=http://localhost:8000
ADMIN_CORS=http://localhost:9000,http://localhost:5173
AUTH_CORS=http://localhost:9000,http://localhost:8000,http://localhost:5173
JWT_SECRET=<chuoi-ngau-nhien-toi-thieu-32-ky-tu>
COOKIE_SECRET=<chuoi-ngau-nhien-toi-thieu-32-ky-tu>
```

**Lưu ý:**
- Password có ký tự đặc biệt (`@`, `:`, `/`, `#`, `%`…) phải **URL-encode** trong `DATABASE_URL`
- Database phải **đã tồn tại** (setup này không tạo database)
- Tên DB có dấu gạch ngang phải tạo bằng: `CREATE DATABASE "MEDUSA-JS-DTC-STARTER";`

### Cấu hình SSL trong `medusa-config.ts`

Đã có sẵn (bắt buộc với PG không SSL, host không phải localhost):

```ts
databaseDriverOptions: {
  connection: { ssl: false },
}
```

---

## 5. Migrate database

```powershell
.\.code\05-db-migrate.ps1
```

Hoặc:

```powershell
pnpm db:migrate
```

**Không** dùng `db:setup` (có thể drop schema).  
**Không** chạy nhiều tiến trình migrate song song.

Kiểm tra:

```powershell
.\.code\04-db-probe.ps1
```

PASS khi: `appliedMigrations > 0` và có nhiều bảng public.

---

## 6. Tạo Admin user

```powershell
$env:TEMP_ADMIN_EMAIL = "admin2@medusa-demo.local"
$env:TEMP_ADMIN_PASSWORD = "<MAT_KHAU_ADMIN>"
.\.code\06-create-admin.ps1
```

Hoặc:

```powershell
cd apps\backend
pnpm medusa user -e admin2@medusa-demo.local -p <MAT_KHAU_ADMIN>
```

Đăng nhập Admin: http://localhost:9000/app  
Chi tiết account (local): `logs/accounts.local.txt`

---

## 7. Seed dữ liệu demo Việt Nam

```powershell
.\.code\07-seed-demo.ps1
```

Hoặc:

```powershell
pnpm seed:demo
```

Seed tạo:
- Region Vietnam (VND)
- Sales channel, stock location, shipping
- Publishable API key
- 5 sản phẩm demo
- Inventory > 0

Copy publishable key từ log seed hoặc Admin → Settings → Publishable API Keys.

---

## 8. Tạo `.env.local` cho Storefront

```powershell
$env:MEDUSA_PUBLISHABLE_KEY = "pk_xxxxxxxx"
.\.code\03-setup-storefront-env.ps1
```

Hoặc thủ công:

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_xxxxxxxx
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_DEFAULT_REGION=vn
NEXT_PUBLIC_BASE_URL=http://localhost:8000
NODE_ENV=development
```

---

## 9. Chạy Backend + Storefront

**Terminal A — Backend:**

```powershell
.\.code\08-run-backend-dev.ps1
```

**Terminal B — Storefront:**

```powershell
.\.code\09-run-storefront-dev.ps1
```

Hoặc cả hai:

```powershell
.\.code\10-run-all-dev.ps1
```

| Service | URL |
|---------|-----|
| Backend API | http://localhost:9000 |
| Health | http://localhost:9000/health |
| Admin | http://localhost:9000/app |
| Storefront | http://localhost:8000 |
| Listing VN | http://localhost:8000/vn/store |

---

## 10. Kiểm tra nhanh

1. Health: http://localhost:9000/health → `OK`
2. Admin login thành công
3. Storefront listing: http://localhost:8000/vn/store → thấy sản phẩm
4. PDP một sản phẩm (ví dụ Laptop Demo) mở được, giá VND
5. Smoke API:

```powershell
.\.code\14-smoke-test.ps1
```

6. (Tuỳ chọn) Checkout E2E:

```powershell
.\.code\15-checkout-e2e.ps1
```

Chi tiết luồng commerce: [docs/commerce-flow-test.md](docs/commerce-flow-test.md)

---

## 11. Docker (TEST/STAGING)

Chi tiết: [README-DOCKER.md](README-DOCKER.md)

```powershell
copy .env.docker.example .env.docker
# Sửa DATABASE_URL (IP thật, không localhost), JWT, COOKIE, publishable key
# COOKIE_SECURE=false nếu truy cập bằng HTTP

.\.code\11-docker-build.ps1
.\.code\12-docker-up.ps1
.\.code\14-smoke-test.ps1
```

---

## Lỗi thường gặp

| Vấn đề | Cách xử lý |
|--------|------------|
| `db:migrate` treo ở `Running migrations...` | Thêm `databaseDriverOptions.connection.ssl: false` |
| Không kết nối DB | Bật VPN, kiểm tra firewall / `DATABASE_URL` |
| Admin login xong lại về `/login` | Đặt `COOKIE_SECURE=false`, `NODE_ENV=development` (HTTP local) |
| Storefront CORS / 401 | Kiểm tra `STORE_CORS`, publishable key, region `vn` |
| `pnpm` không có | Dùng `npx pnpm@10.11.1` |
| Docker BuildKit lỗi FS | Restart Docker Desktop rồi build lại |

---

## Chính sách reset / reseed

- **Không** drop schema / reset DB ngoài trừ khi được xác nhận rõ
- `seed:demo` là idempotent — chạy lại an toàn (bỏ qua record đã có)
