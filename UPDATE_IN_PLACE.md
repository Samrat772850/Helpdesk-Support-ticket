# Update the existing Helpdesk project in place

1. Stop backend and frontend terminals with Ctrl+C.
2. Make a backup copy of your current project folder and database.
3. Extract this ZIP into the SAME existing project folder, allowing files to be replaced/merged. Do not delete `.env` or `frontend/.env`.
4. In the backend `.env`, temporarily set `DB_SYNCHRONIZE=true`.
5. Run backend from the project root: `npm.cmd install` then `npm.cmd run start:dev`.
6. After the new schema tables appear in pgAdmin and the backend starts successfully, stop it and set `DB_SYNCHRONIZE=false`, then restart.
7. In a second terminal, run `cd frontend`, `npm.cmd install`, `npm.cmd run dev`.

This archive preserves the existing React dashboard and existing ticket workflows. It adds backend endpoints and frontend API helpers for staff directory, ticket assignment, comments/internal notes, and activity timeline. The new frontend screens still need to be wired into the dashboard in the next UI pass.

Do not use `DB_SYNCHRONIZE=true` in production. Use reviewed database migrations. The VITE shared API key is visible to browser users and is not production authentication.
