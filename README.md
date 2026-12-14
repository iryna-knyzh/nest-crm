# Nest CRM

Mini CRM for a small sales team: clients, a deals pipeline on a kanban board, tasks with deadlines, a dashboard
with pipeline totals in UAH, and a public API that takes leads from a website. Full-stack TypeScript:
NestJS + Prisma + PostgreSQL on the backend, React + React Query on the frontend, deployed as a single service on Railway.

## Live Preview

[DEMO LINK](https://web-production-aaf93080.up.railway.app) · [Swagger API docs](https://web-production-aaf93080.up.railway.app/api/docs)

Demo accounts (password `demo1234`): `admin@demo.ua` (admin), `manager@demo.ua` (manager). The login page fills them in with one click.

![Dashboard](docs/screenshots/1-dash-desk.png)

| Deals kanban | Clients table | Mobile |
|---|---|---|
| ![Deals](docs/screenshots/4-deals-desk.png) | ![Clients](docs/screenshots/2-clients-desk.png) | ![Tasks](docs/screenshots/5-tasks-mob.png) |

## Technologies Used

**Backend:** Node.js, NestJS 11 (modules, DI, guards, DTO validation with class-validator), Prisma 6, PostgreSQL, JWT (Passport), Swagger, Jest

**Frontend:** React 19, TypeScript, Vite, TanStack React Query, axios, React Router, react-hook-form + zod, Tailwind CSS 4

**Infra:** Docker (multi-stage) + Docker Compose, GitHub Actions CI, Railway (auto-deploys on every push to `main`)

## Getting Started

Requires [Docker](https://docs.docker.com/get-docker/).

```bash
git clone https://github.com/iryna-knyzh/nest-crm.git
cd nest-crm
docker compose up
```

Open http://localhost:3000 and sign in as `admin@demo.ua` / `demo1234`. Migrations and demo data are applied on start.

<details>
<summary>Development mode with hot reload</summary>

```bash
docker compose up db -d                                   # only Postgres
cd server && cp .env.example .env && npm install && npx prisma migrate deploy && npm run seed && npm run start:dev
cd client && npm install && npm run dev                   # http://localhost:5173
```

Tests: `cd server && npm run test:cov`.

</details>

## Features

- **Auth & roles:** JWT Bearer tokens, global guard with `@Public()` opt-out, `ADMIN` / `MANAGER` roles (only admins delete records or reopen closed deals), login rate limiting.
- **Clients:** CRUD with server-side search (name, email, phone, ЄДРПОУ), filters, whitelisted sorting and pagination; filters live in the URL so a filtered list can be shared as a link.
- **Deals pipeline:** kanban with drag & drop and optimistic updates; stage transitions follow business rules (`deal-stage.rules.ts`), and a won deal turns the lead into an active client in the same transaction.
- **Tasks:** "mine" and "overdue" filters, priorities, deadlines, quick complete checkbox.
- **Lead intake API:** `POST /api/leads` protected by an `x-api-key` header; dedupes clients by email/phone and creates a deal and a follow-up task atomically.
- **External integration:** National Bank of Ukraine exchange rates with a timeout, retries with backoff, a 1-hour cache and stale-if-error fallback; the dashboard converts USD/EUR deals to UAH.
- **Error handling:** validation errors return 400 with field messages, Prisma errors map to 404/409 instead of 500.
- **Docs:** [user stories and a use case](docs/user-stories.md), [BPMN of the deal process](docs/deal-process.bpmn) (open in [demo.bpmn.io](https://demo.bpmn.io)).
- **AI-assisted workflow:** [`CLAUDE.md`](CLAUDE.md) with project rules for coding agents and custom slash commands in [`.claude/commands`](.claude/commands) (`/new-module`, `/review-api`).

### API example: send a lead

Call this endpoint from your website's **backend**: an API key placed in browser JavaScript is public. The endpoint is limited to 30 requests per minute per IP.

```bash
curl -X POST https://web-production-aaf93080.up.railway.app/api/leads \
  -H "x-api-key: <LEADS_API_KEY>" -H "content-type: application/json" \
  -d '{"name":"Петро Іваненко","phone":"+380501234567","subject":"Сайт для ОСББ","budget":20000,"source":"landing"}'
# {"clientId":7,"dealId":8,"duplicate":false}
```
