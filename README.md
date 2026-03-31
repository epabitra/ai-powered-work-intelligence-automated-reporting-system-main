# AI-Powered Work Intelligence & Automated Reporting System

Corporate-style full-stack app: employees log daily work, dashboards show productivity, OpenAI (optional) generates summaries, and a **7:00 PM** scheduler (cron `0 0 19 * * ?`, timezone configurable) builds a **team report**, persists it, and emails **active users with role `MANAGER`**.

## Live UI

**Production frontend:** [https://workintel-ui.onrender.com/](https://workintel-ui.onrender.com/)

The static UI calls the API using `VITE_API_BASE_URL` from the Render (or other) build environment. Point that variable at your deployed backend (for example your Render API service URL) so login and data load correctly.

## Repository layout

| Path | Stack |
|------|--------|
| `backend/` | Java 17, Spring Boot 3.2, Spring Data JPA, Flyway, MySQL, JWT, MapStruct, Lombok, Spring Mail, `@Scheduled` |
| `frontend/` | React 18, Vite 5, Tailwind CSS, Axios, Recharts |

## Prerequisites

- JDK 17, Maven 3.9+
- Node.js 20+ (for the UI)
- MySQL 8+ and an empty schema/database `workintel` (or adjust JDBC URL)

## Database schema (MySQL)

Flyway migration: `backend/src/main/resources/db/migration/V1__init_schema.sql`.

Column order per table: `id`, `uuid`, business columns, `created_by`, `created_date`, `updated_by`, `updated_date`, `active`.

**Note:** `users` includes a `password` column (BCrypt) for JWT login; it is required for authentication even though the original sketch listed only `name`, `email`, `role`.

- **users:** `name`, `email`, `role` (`ADMIN` \| `MANAGER` \| `EMPLOYEE`), `password`
- **work_logs:** `user_id`, `task_name`, `description`, `hours_spent`, `status` (`DONE` \| `IN_PROGRESS` \| `BLOCKED`), `log_date`
- **reports:** `report_date` (unique), `summary_text` (team daily narrative)

## Configuration (environment / `application.yml`)

| Variable | Purpose |
|----------|---------|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | MySQL JDBC |
| `JWT_SECRET` | HS256 key (≥ 256 bits recommended) |
| `OPENAI_API_KEY` | Chat Completions (`gpt-4o-mini` by default); if unset, template summaries are used |
| `OPENAI_MODEL`, `OPENAI_BASE_URL` | Optional overrides |
| `MAIL_ENABLED` | `true` to send mail |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP |
| `REPORT_CRON`, `REPORT_CRON_ZONE` | Scheduler (defaults: `0 0 19 * * ?`, `UTC`) |

## Run the backend

```bash
cd backend
mvn spring-boot:run
```

API base: `http://localhost:8080/api`

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

UI: `http://localhost:5173` — Vite proxies `/api` to `http://localhost:8080`.

## Seed data

On first startup with an **empty** `users` table, `DataInitializer` creates:

| Email | Role | Password |
|-------|------|----------|
| admin@workintel.com | ADMIN | `ChangeMe!123` |
| manager@workintel.com | MANAGER | `ChangeMe!123` |
| alice@workintel.com | EMPLOYEE | `ChangeMe!123` |
| bob@workintel.com | EMPLOYEE | `ChangeMe!123` |

Plus sample `work_logs` for the last few days.

## REST API (summary)

| Method | Path | Auth | Description |
|--------|------|------|---------------|
| POST | `/api/auth/login` | Public | JWT login |
| GET | `/api/users` | ADMIN, MANAGER | Paginated users |
| GET | `/api/users/{id}` | ADMIN, MANAGER | User by id |
| POST | `/api/users` | ADMIN | Create user |
| GET | `/api/work-logs` | Authenticated | Paginated search (`userId`, `from`, `to`, `sort`) |
| GET | `/api/work-logs/{id}` | Authenticated | Detail |
| POST | `/api/work-logs` | Authenticated | Create (always for **current** user) |
| PUT | `/api/work-logs/{id}` | Authenticated | Update (owner or ADMIN/MANAGER) |
| DELETE | `/api/work-logs/{id}` | Authenticated | Soft delete |
| GET | `/api/dashboard/stats` | Authenticated | Hours, status counts, trend (employee = self; manager/admin = org-wide) |
| GET | `/api/reports` | ADMIN, MANAGER | Stored daily team reports |
| POST | `/api/ai/summaries/team` | ADMIN, MANAGER | AI/template team summary for `date` |
| POST | `/api/ai/summaries/employee` | Authenticated | Summary for `userId`+`date` (managers) or self |
| POST | `/api/admin/jobs/daily-report` | ADMIN | Optional `date` query param; runs the same job as the scheduler |

## Sample requests (curl)

**Login**

```bash
curl -s -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"alice@workintel.com\",\"password\":\"ChangeMe!123\"}"
```

**Create work log (replace TOKEN)**

```bash
curl -s -X POST http://localhost:8080/api/work-logs ^
  -H "Authorization: Bearer TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"taskName\":\"Design review\",\"description\":\"UI flows\",\"hoursSpent\":2.5,\"status\":\"DONE\",\"logDate\":\"2026-03-28\"}"
```

**Dashboard stats**

```bash
curl -s "http://localhost:8080/api/dashboard/stats" -H "Authorization: Bearer TOKEN"
```

**Trigger daily report job (admin)**

```bash
curl -s -X POST "http://localhost:8080/api/admin/jobs/daily-report?date=2026-03-28" ^
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## Architecture notes

- **Layers:** `web.controller` → `service` → `repository`; DTOs + `GlobalExceptionHandler`.
- **Security:** JWT stateless filter; method security for admin/manager routes.
- **Scheduler:** `DailyReportScheduler` → loads **all** active logs for **today** in configured zone → OpenAI or fallback → upsert `reports` → email managers (if `MAIL_ENABLED=true`).

## Production hardening (checklist)

- Replace `JWT_SECRET`, database credentials, and SMTP secrets; use a secrets manager.
- Set `OPENAI_API_KEY` in a secure runtime environment.
- Tune CORS in `SecurityConfig` for your real front-end origins.
- Enable HTTPS and reverse proxy timeouts appropriate for OpenAI latency.
