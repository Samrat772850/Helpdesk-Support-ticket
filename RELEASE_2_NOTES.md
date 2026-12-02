# Helpdesk Lite — Release 2

Adds a staff directory, ticket assignment, public comments, internal notes, and per-ticket activity history while preserving the existing ticket list/create/close API.

## Important local database step
Back up `helpdesk_db` first. This release adds tables and columns. In the backend `.env`, temporarily set `DB_SYNCHRONIZE=true` for local development so TypeORM can create/update the schema on startup. Start the backend once, confirm the new tables exist, then set it back to `false` and restart. For production, use reviewed TypeORM migrations instead of synchronize.

## Run
Backend root:
```powershell
npm.cmd install
npm.cmd run start:dev
```
Frontend:
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

## New endpoints
- `GET /api/staff`
- `POST /api/staff`
- `PATCH /api/staff/:id/active`
- `PATCH /api/tickets/:id/assign`
- `POST /api/tickets/:id/comments`
- `GET /api/tickets/:id` now includes assignee, comments, and activities

Staff and ticket-management endpoints require `x-staff-key`. Public ticket creation and listing remain compatible with Release 1.

## Security note
The shared `VITE_STAFF_API_KEY` is visible in browser code and is only a local-development bridge. Do not expose this API publicly with this mechanism. Before production, implement real authentication (hashed passwords, JWT/session cookies, authorization roles, rate limiting, and migrations). Internal-note visibility must also be enforced by authenticated server-side roles before exposing the API to untrusted users.
