# HMS 360 Dashboard

A Hospital Management System admin dashboard: a NestJS + Prisma API over PostgreSQL and a React dashboard built from the **Dashboard v1** design. Every admin sees only their own hospital's data.

![Dashboard](docs/screenshots/dashboard-top.jpg)

| | |
| --- | --- |
| ![Dashboard middle](docs/screenshots/dashboard-middle.jpg) | ![Dashboard bottom](docs/screenshots/dashboard-bottom.jpg) |
| ![Login](docs/screenshots/login.jpg) | ![Swagger](docs/screenshots/swagger.jpg) |

## Tech stack

| Area     | Choice                                                                    |
| -------- | ------------------------------------------------------------------------- |
| Backend  | Node.js 20, TypeScript, NestJS 11, Prisma 6, PostgreSQL                   |
| Auth     | JWT (`@nestjs/jwt`), bcrypt password hashes                               |
| Docs     | Swagger / OpenAPI at `/api/docs`                                          |
| Tests    | Jest (unit tests, no database needed)                                     |
| Frontend | React 19, TypeScript, Vite, TanStack Query, Tailwind CSS v4, Recharts     |
| Quality  | ESLint + Prettier in both apps, commitlint + husky for commit messages    |

## Quick start

**Prerequisites:** Node.js 20+ and a running PostgreSQL (14+).

```bash
# 0. Root: installs the commit-message git hook
npm install

# 1. Backend
cd backend
cp .env.example .env     # set your PostgreSQL password in DATABASE_URL and a JWT_SECRET
npm install              # also generates the Prisma client
npm run prisma:migrate   # creates the database and applies migrations
npm run db:seed          # 2 hospitals with patients, doctors, appointments, transactions
npm run start:dev        # http://localhost:3000/api/v1, docs at http://localhost:3000/api/docs

# 2. Frontend (new terminal)
cd frontend
cp .env.example .env     # VITE_API_URL, defaults to http://localhost:3000/api/v1
npm install
npm run dev              # http://localhost:5173
```

### Demo logins

| Hospital                  | Email                 | Password    |
| ------------------------- | --------------------- | ----------- |
| CityCare General Hospital | `admin@citycare.test` | `Admin@123` |
| Sunrise Medical Center    | `admin@sunrise.test`  | `Admin@123` |

Log in as each one to see that the two hospitals have different data.

### Environment variables

| File                    | Variable         | Purpose                                              |
| ----------------------- | ---------------- | ---------------------------------------------------- |
| `backend/.env`          | `DATABASE_URL`   | PostgreSQL connection string                         |
|                         | `JWT_SECRET`     | Token signing secret, at least 32 characters         |
|                         | `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d`                            |
|                         | `PORT`           | API port (default `3000`)                            |
|                         | `CORS_ORIGIN`    | Allowed frontend origin (default `http://localhost:5173`) |
| `frontend/.env`         | `VITE_API_URL`   | API base URL                                         |

The backend validates its environment on startup and refuses to start with a clear message if something is missing. Its local scripts load `backend/.env` with override enabled, so a `DATABASE_URL` set globally on your machine cannot point this project at another database.

### Seed data

For each hospital: 1 admin, 8 departments, 15 doctors, 150 patients and 300 appointments spread over the **last 60 days ending today**, plus transactions and patient reports for completed appointments. Every patient's first visit is inside the window and the remaining appointments are follow-ups, so there is a realistic mix of new and returning patients. The seed uses a fixed random seed and clears existing data first, so it can be re-run at any time.

## Scripts

| Where      | Command                                    | What it does                       |
| ---------- | ------------------------------------------ | ---------------------------------- |
| `backend`  | `npm run start:dev`                        | API with hot reload                |
|            | `npm test`                                 | Unit tests                         |
|            | `npm run lint` / `npm run format`          | ESLint / Prettier                  |
|            | `npm run prisma:migrate`                   | Create and apply migrations        |
|            | `npm run db:seed` / `npm run db:reset`     | Re-seed / drop, migrate and seed   |
| `frontend` | `npm run dev`                              | Dev server                         |
|            | `npm run build`                            | Type check and production build    |
|            | `npm run lint` / `npm run format`          | ESLint / Prettier                  |

## Project structure

```
backend/
  prisma/              schema.prisma, migrations, seed.ts
  src/
    auth/              login, global JWT guard, @Public and @CurrentUser decorators
    dashboard/         summary, patient-stats, gender-split, top-departments
    appointments/      paginated list with status filter
    doctors/           doctor list with department and availability
    common/            date range validation, pagination, % change, SQL helpers
    config/            env validation, Swagger, global validation pipe
    prisma/            PrismaService
frontend/
  src/
    features/auth/       login page, session, route guard
    features/dashboard/  page, widgets, query hooks, API calls, types
    components/          layout (sidebar, header) and shared UI (cards, states, badges)
    lib/                 API client, query client, formatting
docs/screenshots/
```

## API

Base URL `http://localhost:3000/api/v1`. Everything except login needs `Authorization: Bearer <token>`. The full interactive reference is at **http://localhost:3000/api/docs** (use the *Authorize* button with the token from login).

| Method | Endpoint                     | Query                                   | Returns                                                                     |
| ------ | ---------------------------- | --------------------------------------- | --------------------------------------------------------------------------- |
| POST   | `/auth/login`                | body `{ email, password }`              | `accessToken`, admin and hospital                                           |
| GET    | `/dashboard/summary`         | `from`, `to`                            | Patients, appointments, doctors, transaction total: value, previous value, `changePercent`, daily trend |
| GET    | `/dashboard/patient-stats`   | `from`, `to`                            | Per day: new and old patients, plus totals                                  |
| GET    | `/dashboard/gender-split`    | `from`, `to`                            | Male / female count and %, plus the overall visit rate                     |
| GET    | `/dashboard/top-departments` | `from`, `to`, `limit` (1–50, default 6) | Appointments and revenue per department, plus totals                        |
| GET    | `/appointments`              | `from`, `to`, `page`, `limit` (1–100), `status` | Latest appointments (newest first) and `meta { page, limit, total, totalPages }` |
| GET    | `/doctors`                   | `from`, `to`, `page`, `limit` (1–100)   | Doctors with department, availability and appointments in range             |

**Validation errors return 400** with a readable message: an invalid date (`2026-02-30`, `29-11-2026`), `from` after `to`, a range longer than 366 days, a non-integer or out-of-range `page`/`limit`, an unknown `status`, or any unknown query parameter (including `hospitalId`). Missing or invalid tokens return **401**.

## How the numbers are calculated

**Dates.** `from` and `to` are calendar days in UTC (`YYYY-MM-DD`), both inclusive. Both are optional: `to` defaults to today and `from` to 29 days before `to` (30 days). The UI shows dates in UTC too, so the table always agrees with the filter.

**Previous period.** The same number of days immediately before `from`. For 1–30 Nov the previous period is 2–31 Oct.

**Summary metrics** (for the selected range):

| Metric       | Definition                                         |
| ------------ | -------------------------------------------------- |
| Patients     | Distinct patients with at least one appointment    |
| Appointments | Number of appointments (any status)                |
| Doctors      | Distinct doctors with at least one appointment     |
| Transactions | Sum of `SUCCESS` transaction amounts               |

Doctors are counted as *active* doctors rather than the headcount, because the headcount barely changes and its % change would always be 0.

**% change** = `(current − previous) / previous × 100`, rounded to 1 decimal. When the previous value is **0** the change is undefined: `0 → 0` returns `0`, and `0 → N` returns `null`, shown as "—" in the UI. Returning 100% or infinity would be misleading.

**New vs old patients.** On a given day, a patient is **new** if their first appointment ever at this hospital falls on that day, and **old** otherwise. "Ever" means across the patient's whole history, not just the selected range. A patient counts once per day, and every day of the range is returned, with zeros if nobody came. Range totals count each patient once: new if their first visit is inside the range, old otherwise.

**Gender split** (the "Patient Visits" card): male and female are each a share of the distinct patients seen in the range, so they add up to 100%. The **All Patients %** in the middle of the gauge is the visit rate: patients seen in the range ÷ patients registered at the hospital by the end of the range (e.g. 109 of 150 = 72.7%). **Top departments** counts appointments by the doctor's department and sums successful transactions linked to those appointments. Totals cover all departments, so they match the summary. The donut adds an "Others" slice when `limit` hides some departments.

## Data isolation

An admin can only ever see their own hospital's data. This is enforced in three layers:

1. **The tenant comes only from the token.** On login, the JWT is signed with `{ sub, hospitalId, role }`. A **global** guard verifies every request (routes are protected by default; only login is `@Public()`) and puts `hospitalId` on `request.user`. Controllers pass `user.hospitalId` to services; no endpoint reads a hospital id from the URL, query or body.
2. **The request can't carry a hospital id.** The global `ValidationPipe` uses `whitelist` + `forbidNonWhitelisted`, so `?hospitalId=…` is rejected with 400 instead of being silently ignored.
3. **Every query is scoped.** Each tenant table stores its own `hospital_id` (indexed), and every Prisma query and raw SQL statement filters on it. Raw SQL uses parameterized `Prisma.sql`.

`src/hospital-isolation.spec.ts` tests all three layers:
- a forged or edited token is rejected
- `hospitalId` in the query gets a 400
- every service method queries only the hospital it was given, even if another id is smuggled into the query object

On the frontend, the query cache is cleared on sign-in and sign-out, so one hospital's data is never shown to another.

## Tests

```bash
cd backend && npm test
```

31 unit tests, no database needed:

- `percent-change.spec.ts`: increase, decrease, rounding, and the previous = 0 cases.
- `patient-classification.spec.ts`: first visit is new, a later return is old, once per day, zero-filled days, distinct totals.
- `hospital-isolation.spec.ts`: the three isolation layers above.

I also checked that the tests catch real bugs: deliberately breaking the % change rule, the new/old rule, or a hospital filter makes the matching test fail.

## Decisions

- **Tenant scoping from the JWT only, with a global guard.** Protection is the default, so a new endpoint can't be left open by forgetting a decorator. The `hospitalId` is on every table so scoping never depends on a join.
- **Raw SQL for the aggregates, Prisma for everything else.** Distinct counts with `FILTER`, current vs previous period in one scan, and the "first appointment ever" lookup are clearer and faster in SQL. Plain lists use the Prisma query builder.
- **Logic that needs to be right is in pure functions.** The % change and new/old classification are framework-free, so they can be unit-tested directly.
- **UTC calendar days everywhere.** One rule for the API, database and UI avoids off-by-one-day bugs between time zones. Timestamps are bound as text in SQL so results do not depend on the database's time zone setting.
- **`null` for undefined % change** instead of a made-up number, and the UI says "—".
- **Design fidelity within scope.** The design has three widgets the brief does not ask for (Appointment Request, Patient Reports, Patient Record). They are shown as "Coming soon" cards so the layout still matches. To match the design, the schema has a patient code (`PT0001`), the appointment session type and end time, and an `IN_PROGRESS` status.
- **Frontend data layer with TanStack Query.** The date range is part of every query key, so changing it refetches every widget. Each widget has its own loading skeleton, empty message and error with retry, so one failing widget doesn't break the page.
- **No extra infrastructure.** Postgres is assumed to be installed locally; Docker, caching and deployment were left out to keep setup to a few commands.

## What I would improve with more time

- **Summary API at scale (e.g. millions of appointments).**
  - The queries already use `(hospital_id, scheduled_at)` indexes and a single scan per table.
  - Next, I'd pre-aggregate daily counts per hospital (a materialized view or a rollup table updated on write). The dashboard would then read about 60 rows instead of scanning appointments.
  - I'd also cache the summary per `(hospitalId, from, to)` in Redis with a short TTL, invalidated on new appointments.
- **Roles and permissions.**
  - Add a `RECEPTIONIST` role to the `Role` enum (it's already in the JWT).
  - Add a `@Roles()` decorator and a `RolesGuard`. Allow appointments and doctors for receptionists, and restrict transaction data (the summary's transaction total, top-department revenue) to admins.
- **Database-level isolation:** composite foreign keys or PostgreSQL row-level security, so even a buggy query can't cross hospitals.
- **Auth hardening:** refresh tokens in an httpOnly cookie instead of localStorage, login rate limiting, and checking the user still exists on each request.
- **Tests:** e2e tests against a throwaway database (Testcontainers), and component tests for the widgets.
- **Ops:** Docker Compose, CI (lint, test, build on every push), structured logging and a health endpoint.
- **UX:** keep the selected date range in the URL, and make the sidebar responsive.

## Commit convention

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat(dashboard): …`, `fix(db): …`) and are checked by commitlint through a husky `commit-msg` hook.
