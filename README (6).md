# Helpdesk Complete

A full-stack helpdesk application built with **NestJS**, **React + Vite**, and **PostgreSQL**.

This repository contains the application source and configuration templates. Dependencies and generated build output are intentionally excluded; each developer installs dependencies locally.

## Current features

- Ticket dashboard and ticket listing
- Create, view, update, and close tickets
- Staff directory management
- Ticket assignment to staff
- Ticket comments/internal notes and activity timeline
- NestJS REST API with a global `/api` prefix
- PostgreSQL persistence through TypeORM

> **Development status / security notice:** This project is a development-stage application, not a production-ready public service. The current shared staff API key is sent by the browser through a `VITE_*` variable. Vite variables are included in client-side bundles and must never be treated as secrets. Do not deploy this authentication design to the public internet or use it to protect sensitive data. Implement proper server-side authentication (for example, sessions/JWT), role-based authorization, and production security controls first.

## Technology stack

- Backend: NestJS, TypeORM, PostgreSQL
- Frontend: React, Vite, React Router, Axios, Tailwind CSS
- Validation: `class-validator` / NestJS `ValidationPipe`

## Prerequisites

- Node.js compatible with the installed NestJS and Vite versions (Node.js 22 LTS is a suitable starting point)
- npm
- PostgreSQL
- Git

## 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Helpdesk_Complete
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with this repository's HTTPS or SSH clone URL.

## 2. Create a PostgreSQL database

Create a local database, for example `helpdesk_db`, using pgAdmin or `psql`:

```sql
CREATE DATABASE helpdesk_db;
```

Do not use a database containing important data for the initial schema setup.

## 3. Configure the backend

From the repository root, copy the example environment file:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Edit `.env` and set your local PostgreSQL username/password and a long random `STAFF_API_KEY` value.

The project currently has no database migration files. For a brand-new, empty local development database only, set:

```env
DB_SYNCHRONIZE=true
```

Start the backend once so TypeORM can create the entity tables. Then stop it and set `DB_SYNCHRONIZE=false` again. Do not enable schema synchronization against a production database or a database with important data; back up data before schema changes. A migration workflow should be added before production use.

## 4. Configure the frontend

**Windows PowerShell:**

```powershell
Copy-Item frontend/.env.example frontend/.env
```

**macOS / Linux:**

```bash
cp frontend/.env.example frontend/.env
```

For local development, set `VITE_STAFF_API_KEY` to the same value as backend `STAFF_API_KEY`. This shared-key arrangement is for local development only; it is not secure user authentication and must not be used for a public deployment.

The default frontend API URL is `http://localhost:3000/api`.

## 5. Install dependencies

Open two terminals from the repository root.

**Terminal 1 — backend:**

```bash
npm install
npm run start:dev
```

**Terminal 2 — frontend:**

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The backend listens on port `3000` by default.

## 6. API check

The API uses the global `/api` prefix. For example:

```text
GET http://localhost:3000/api/tickets
```

The API response is wrapped by the application's response interceptor.

## Useful commands

Backend (run from repository root):

```bash
npm run start:dev
npm run build
npm run start:prod
npm run lint
```

Frontend (run from `frontend/`):

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Environment variables

Backend variables are documented in [`.env.example`](.env.example). Frontend variables are documented in [`frontend/.env.example`](frontend/.env.example).

Never commit `.env`, `frontend/.env`, database passwords, API keys, tokens, or other credentials. The `.env.example` files contain placeholders only.

## Troubleshooting

- **Port 3000 is already in use:** stop the other backend process or change `PORT` in `.env`.
- **PostgreSQL connection refused:** ensure PostgreSQL is running and check `DB_HOST` / `DB_PORT`.
- **Password authentication failed:** check `DB_USERNAME` and `DB_PASSWORD`.
- **CORS error:** set `FRONTEND_ORIGIN` to the exact frontend origin and restart the backend.
- **Staff access required:** for local development only, make `VITE_STAFF_API_KEY` match `STAFF_API_KEY`, then restart Vite.
- **PowerShell blocks `npm.ps1`:** use `npm.cmd` instead of `npm` in PowerShell.

## Contributing

Issues and pull requests are welcome. Please do not include secrets, personal data, production database dumps, or uploaded customer attachments in issues or pull requests.

## License

No open-source license is currently included. Public visibility on GitHub does not automatically grant permission to copy, modify, redistribute, or use this code. Add a license only after choosing the terms you want to grant.
