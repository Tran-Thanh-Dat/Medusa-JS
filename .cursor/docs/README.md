# Cursor AI Resources

This folder contains rules, docs, reference, and skills for AI-assisted development of the Medusa DTC **Vietnam POC**.

Runnable shell scripts for install/migrate/docker/smoke live in [`.code/`](../../.code/README.md) (outside `.cursor`).

## Folder structure

```
.cursor/
├── rules/          Auto-applied coding conventions (.mdc files)
├── docs/           Architecture and setup guides
├── reference/      Quick lookup (env vars, commands, concepts)
└── skills/         Step-by-step workflows for common tasks
```

## How it works

### Rules (`.cursor/rules/`)

Rules are automatically applied by Cursor based on context:

| Rule | When applied |
|------|-------------|
| `project-core.mdc` | Always — monorepo + POC conventions (Node 20, vn/VND, `.code/`) |
| `medusa-backend.mdc` | When editing `apps/backend/**` |
| `medusa-storefront.mdc` | When editing `apps/storefront/**` |
| `typescript-standards.mdc` | When editing `*.{ts,tsx}` files |

### Skills (`.cursor/skills/`)

Skills provide step-by-step workflows. The agent uses them when you ask to:

| Skill | Use when |
|-------|----------|
| `dev-setup` | Local setup, migrate, seed, first run |
| `docker-poc` | Docker build/up/smoke (Phase 8) |
| `medusa-custom-module` | Create a custom Medusa module |
| `medusa-workflow` | Create a workflow with steps |
| `medusa-api-route` | Add store/admin API endpoint |
| `medusa-storefront-feature` | Add a storefront page or feature |

### Reference (`.cursor/reference/`)

Quick lookup docs — point the agent to these when you need specific info:

- [Project structure](../reference/project-structure.md)
- [Environment variables](../reference/env-vars.md)
- [Medusa v2 concepts](../reference/medusa-v2-concepts.md)
- [Commands](../reference/commands.md)

### Docs (`.cursor/docs/`)

- [Architecture](architecture.md) — system overview
- [Getting started](getting-started.md) — first-time setup

---

## Hướng dẫn sử dụng (Tiếng Việt)

Thư mục `.cursor/` chứa cấu hình AI cho dự án Medusa.js:

- **rules/** — Quy tắc coding tự động áp dụng khi AI làm việc với code
- **docs/** — Tài liệu kiến trúc và hướng dẫn setup
- **reference/** — Tra cứu nhanh (env vars, commands, concepts)
- **skills/** — Quy trình từng bước cho các task phổ biến

Khi yêu cầu AI tạo module, workflow, API route, hoặc tính năng storefront — agent sẽ tự động tham chiếu skills và rules tương ứng.

Entry point cho agent: [AGENTS.md](../../AGENTS.md) ở root project.
