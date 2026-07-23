# Git — file nào commit / không commit (POC init)

Khi copy cả thư mục `medusa-poc` sang repo Git cá nhân, dựa vào **`.gitignore`**:  
file bị ignore thì `git add .` **không** đẩy lên.

## Không commit (đã ignore)

| Path | Lý do |
|------|--------|
| `apps/backend/.env` | DB password, JWT, cookie secret |
| `apps/storefront/.env.local` | Publishable key + URL local |
| `.env.docker` | Secret Docker / staging |
| `logs/` | Log migrate, cookie jar, account note |
| `*.local.txt` | `accounts.local.txt`, password admin |
| `.tools/` | Portable Node (nặng, máy cá nhân) |
| `node_modules/`, `.next/`, `.medusa/`, `dist/` | Build / deps |

## Nên commit (template + source)

| Path | Lý do |
|------|--------|
| `**/.env.example`, `.env.template`, `.env.docker.example` | Mẫu không secret — dev copy rồi điền |
| `.code/` | Script chạy lệnh |
| `.cursor/` | Rules / skills (không chứa password) |
| `apps/**` source, `Dockerfile*`, `docker-compose.yml` | Code + Docker |
| `scripts/`, `docs/`, `README*.md`, `AGENTS.md` | Hướng dẫn |
| `package.json`, `pnpm-lock.yaml` | Lock deps |

## Việc dev mới làm sau `git pull`

```powershell
copy apps\backend\.env.example apps\backend\.env
copy apps\storefront\.env.example apps\storefront\.env.local
copy .env.docker.example .env.docker
# Điền secret (DB, JWT, PK) — nhận qua kênh nội bộ, không qua Git
.\.code\01-install-deps.ps1
```

Hoặc xem [README-LOCAL-SETUP.md](../README-LOCAL-SETUP.md) và `.code/README.md`.

## Kiểm tra nhanh trước khi push

```powershell
git status
git check-ignore -v apps/backend/.env .env.docker logs/accounts.local.txt
# Ba path trên phải hiện rule ignore — nếu không, dừng lại đừng add
```
