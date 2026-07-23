# Hướng dẫn chạy nhanh — DB đã có sẵn (bản tiếng Việt)

Case **đơn giản nhất**: database đã migrate + đã seed, chỉ cần **clone source + lấy file env + sửa thông tin kết nối** là chạy được.

> Dành cho môi trường **TEST / STAGING** local.  
> Bản setup từ đầu đến cuối: [README-BASE-SETUP.md](README-BASE-SETUP.md)  
> Bản tiếng Anh: [README-LOCAL-SETUP.en.md](README-LOCAL-SETUP.en.md)

---

## Khi nào dùng file này?

Dùng khi **đã có sẵn**:
- Database PostgreSQL `MEDUSA-JS-DTC-STARTER` (schema Medusa đã có)
- Dữ liệu demo (region VN, products, publishable key…)
- File env mẫu từ máy cũ / đồng nghiệp / backup

**Không cần** migrate lại, **không cần** seed lại (trừ khi thiếu data).

---

## 1. Clone source

```powershell
git clone <URL-repo-của-bạn>
cd medusa-poc
git checkout feature/medusa-demo
```

---

## 2. Cài dependency

```powershell
.\.code\01-install-deps.ps1
```

Hoặc:

```powershell
npx pnpm@10.11.1 install
```

---

## 3. Lấy các file env đã setup

Copy từ máy cũ / đồng nghiệp / backup vào đúng chỗ:

| File cần có | Đặt tại |
|-------------|---------|
| `.env` | `apps/backend/.env` |
| `.env.local` | `apps/storefront/.env.local` |
| `.env.docker` (nếu dùng Docker) | `medusa-poc/.env.docker` |

> Các file này **không** nằm trên Git. Phải lấy ngoài repo.

---

## 4. Sửa thông tin kết nối (nếu khác máy)

### Backend — `apps/backend/.env`

Chỉnh lại nếu cần:

```env
DATABASE_URL=postgres://<USER>:<PASSWORD>@<HOST>:<PORT>/MEDUSA-JS-DTC-STARTER
DB_NAME=MEDUSA-JS-DTC-STARTER
STORE_CORS=http://localhost:8000
ADMIN_CORS=http://localhost:9000,http://localhost:5173
AUTH_CORS=http://localhost:9000,http://localhost:8000,http://localhost:5173
JWT_SECRET=<giu-nguyen-hoac-dung-lai-secret-cu>
COOKIE_SECRET=<giu-nguyen-hoac-dung-lai-secret-cu>
```

**Lưu ý:**
- Bật **VPN** nếu DB nội bộ công ty
- Password đặc biệt phải URL-encode trong `DATABASE_URL`
- Nên giữ nguyên `JWT_SECRET` / `COOKIE_SECRET` nếu dùng chung DB đã có session/user

### Storefront — `apps/storefront/.env.local`

```env
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=<pk_tu_may_cu_hoac_tu_Admin>
NEXT_PUBLIC_MEDUSA_BACKEND_URL=http://localhost:9000
NEXT_PUBLIC_DEFAULT_REGION=vn
NEXT_PUBLIC_BASE_URL=http://localhost:8000
NODE_ENV=development
```

Publishable key lấy từ:
- File `.env.local` máy cũ, hoặc
- Admin → Settings → Publishable API Keys

---

## 5. Kiểm tra DB trước khi chạy (khuyến nghị)

```powershell
.\.code\04-db-probe.ps1
```

OK khi thấy kết nối thành công và `appliedMigrations > 0`.

---

## 6. Chạy ứng dụng

**Cách A — Script `.code` (khuyến nghị, Node 20):**

```powershell
# Terminal 1
.\.code\08-run-backend-dev.ps1

# Terminal 2
.\.code\09-run-storefront-dev.ps1
```

**Cách B — pnpm:**

```powershell
pnpm dev:backend
pnpm dev:storefront
```

**Cách C — Docker (TEST/STAGING):**

```powershell
.\.code\11-docker-build.ps1
.\.code\12-docker-up.ps1
```

---

## 7. Kiểm tra nhanh

| Kiểm tra | URL / lệnh | Kỳ vọng |
|----------|------------|---------|
| Health | http://localhost:9000/health | `OK` |
| Admin | http://localhost:9000/app | Login được |
| Listing | http://localhost:8000/vn/store | Thấy sản phẩm, giá VND |
| PDP | http://localhost:8000/vn/products/laptop-demo | Chi tiết OK |
| Smoke | `.\.code\14-smoke-test.ps1` | Pass |

Account xem tại: `logs/accounts.local.txt` (local, không commit).

---

## Không làm gì thêm (với case này)

- Không chạy lại migrate (trừ khi schema thiếu)
- Không chạy lại seed (trừ khi thiếu product / key)
- Không `db:setup`, không drop schema
- Không đổi sang cấu hình production

---

## Lỗi thường gặp

| Vấn đề | Cách xử lý |
|--------|------------|
| Timeout DB | Bật VPN / kiểm tra firewall |
| Admin login xong lại về `/login` | `COOKIE_SECURE=false`, backend `NODE_ENV=development` (HTTP) |
| Storefront không ra product | Sai/missing publishable key hoặc sai region (`vn`) |
| CORS | `STORE_CORS` phải có `http://localhost:8000` |

---

## Nếu DB chưa có schema / chưa seed

Chuyển sang hướng dẫn đầy đủ: [README-BASE-SETUP.md](README-BASE-SETUP.md)
