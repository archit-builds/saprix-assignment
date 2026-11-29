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
cp .env.example .env   # then set your PostgreSQL password in DATABASE_URL
npm install            # also generates the Prisma client
npm run start:dev
```

- API: http://localhost:3000/api/v1
- Swagger docs: http://localhost:3000/api/docs

_Frontend setup steps will be added as it is built._

## Commit convention

Commits follow [Conventional Commits](https://www.conventionalcommits.org/) and are checked by commitlint through a husky `commit-msg` hook.
