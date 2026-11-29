# HMS Dashboard

Hospital Management System admin dashboard.

- **Backend:** Node.js, TypeScript, NestJS, PostgreSQL, Prisma
- **Frontend:** React, TypeScript, Vite

## Repository layout

```
backend/    NestJS API
frontend/   React dashboard
```

## Prerequisites

- Node.js 20+
- PostgreSQL 14+

## Setup

```bash
# Install root tooling (git hooks)
npm install
```

### Backend

```bash
cd backend
cp .env.example .env     # then set your PostgreSQL password in DATABASE_URL and a JWT_SECRET
npm install              # also generates the Prisma client
npm run prisma:migrate   # creates the database and tables
npm run db:seed          # 2 hospitals with patients, doctors, appointments, transactions
npm run start:dev
```

- API: http://localhost:3000/api/v1
- Swagger docs: http://localhost:3000/api/docs

> The local scripts load `backend/.env` with override enabled, so a `DATABASE_URL` set
> globally on your machine will not point this project at another database.

### Tests

```bash
cd backend
npm test
```

Unit tests cover the % change calculation, new vs old patient classification and hospital isolation (JWT guard, query validation and per-service query scoping). They do not need a database.

### Seeded admin logins

| Hospital                  | Email               | Password    |
| ------------------------- | ------------------- | ----------- |
| CityCare General Hospital | admin@citycare.test | `Admin@123` |
| Sunrise Medical Center    | admin@sunrise.test  | `Admin@123` |

The seed is deterministic and idempotent: re-running `npm run db:seed` resets all data.
Appointments are spread over the last 60 days (UTC), ending today.

### Frontend

```bash
cd frontend
cp .env.example .env     # VITE_API_URL, defaults to http://localhost:3000/api/v1
npm install
npm run dev
```

- App: http://localhost:5173 (log in with a seeded admin below)
- Scripts: `npm run lint`, `npm run format`, `npm run typecheck`, `npm run build`

## Commit convention

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) and are checked by commitlint through a husky `commit-msg` hook.
