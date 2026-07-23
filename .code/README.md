# `.code` — Script chạy lệnh (Windows PowerShell)

Thư mục này chứa các file lệnh chạy tách riêng theo từng việc (cài đặt, migrate, Docker, smoke…).

## Cách dùng

```powershell
cd medusa-poc
.\.code\05-db-migrate.ps1
```

Hoặc đứng trong `.code`:

```powershell
.\05-db-migrate.ps1
```

## Môi trường

Stack này chạy **TEST / STAGING** (local và Docker trên máy bạn).  
Chưa phải production. Khi ổn sẽ deploy lên server với env `test` hoặc `staging`.

- `APP_ENV=staging` trong `.env.docker`
- Backend Docker runtime: `NODE_ENV=development` (tránh Secure cookie trên HTTP)
- `COOKIE_SECURE=false` khi dùng `http://localhost`

## Điều kiện trước khi chạy

- **Node 20** (ưu tiên portable tại `.tools/node-v20.20.2-win-x64`; tránh Node 24 với Medusa CLI)
- **pnpm** 10.11.1
- **Docker Desktop** — chỉ cần cho các script `11`–`13`
- VPN — nếu PostgreSQL nằm trên mạng công ty

## Bảo mật

- Không commit `.env`, `.env.local`, `.env.docker`, `logs/*.local.txt`
- Account local: `logs/accounts.local.txt` (đã gitignore)

## Danh sách script

| File | Mục đích |
|------|----------|
| `_lib.ps1` | Helper chung (đường dẫn root, Node 20) |
| `01-install-deps.ps1` | Cài dependency (`pnpm install`) |
| `02-setup-backend-env.ps1` | Tạo `apps/backend/.env` |
| `03-setup-storefront-env.ps1` | Tạo `apps/storefront/.env.local` |
| `04-db-probe.ps1` | Kiểm tra kết nối PostgreSQL / migrations |
| `05-db-migrate.ps1` | Chạy `medusa db:migrate` |
| `06-create-admin.ps1` | Tạo user Admin (`TEMP_ADMIN_PASSWORD`) |
| `07-seed-demo.ps1` | Seed demo Việt Nam (VN/VND, sản phẩm, PK) |
| `08-run-backend-dev.ps1` | Chạy Medusa develop (port 9000) |
| `09-run-storefront-dev.ps1` | Chạy Next.js storefront (port 8000) |
| `10-run-all-dev.ps1` | Chạy cả backend + storefront |
| `11-docker-build.ps1` | Build image Docker |
| `12-docker-up.ps1` | `docker compose up -d` |
| `13-docker-down.ps1` | `docker compose down` |
| `14-smoke-test.ps1` | Smoke test API |
| `15-checkout-e2e.ps1` | E2E API: giỏ → đơn hàng |

## Gợi ý thứ tự lần đầu (local)

1. `01-install-deps.ps1`
2. `02-setup-backend-env.ps1`
3. `05-db-migrate.ps1` (nên `04-db-probe.ps1` trước/sau)
4. `06-create-admin.ps1`
5. `07-seed-demo.ps1`
6. `03-setup-storefront-env.ps1`
7. `08-run-backend-dev.ps1` + `09-run-storefront-dev.ps1` (hai terminal)

## Tài liệu thêm

- [README-LOCAL-SETUP.md](../README-LOCAL-SETUP.md) — hướng dẫn local chi tiết  
- [README-DOCKER.md](../README-DOCKER.md) — Docker  
- [README.md](../README.md) — tổng quan dự án  
