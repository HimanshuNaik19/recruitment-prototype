# Recruitment Platform Prototype (Node.js + Express + MySQL + React)

A minimal full-stack prototype implementing registration, login (JWT), and a profile page.

- Backend: `server/` — Node.js, Express, MySQL, JWT, validation, centralized error handling
- Frontend: `client/` — React (Vite), minimal UI with a single Profile page that includes inline Login/Register

## Quick Start

### 1) Requirements
- Node.js 18+
- MySQL 8+ running locally (or a connection string to a server)

Optional: Docker Desktop if you want to run MySQL via Docker.

### 2) Database setup
- Create a `.env` file in `server/` based on `server/.env.example`.
- Make sure the MySQL user/password has privileges to create a database and tables.
- The app will auto-create the database and tables on first start.
- For reference, see `server/schema.sql`.

#### Option A: Use local MySQL you already have
Configure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` in `server/.env`.

#### Option B: Use Docker for MySQL (recommended for quick start)
Run a local MySQL + Adminer using Docker Compose:

```bash
docker compose up -d
```

Then set these in `server/.env` to match the Compose defaults:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=rootpassword
DB_NAME=recruitmentapp
```
You can open Adminer at http://localhost:8080 to inspect the database.

### 3) Install dependencies
From the project root, install frontend and backend packages:

```bash
# Backend
npm install --prefix server

# Frontend
npm install --prefix client
```

### 4) Run the servers
Start the backend first, then the frontend in another terminal:

```bash
# Backend (port 4000)
npm run dev --prefix server

# Frontend (port 5173)
npm run dev --prefix client
```

Open http://localhost:5173/profile in the browser. The client expects API at `http://localhost:4000` by default (configurable via `VITE_API_BASE`).

### 5) Stop the servers
- Frontend: stop the Vite process (Ctrl+C in the terminal that runs `npm run dev --prefix client`).
- Backend: stop the nodemon process (Ctrl+C in the terminal that runs `npm run dev --prefix server`).

### 6) Stop Docker services (optional)
If you started MySQL via Docker Compose:

```bash
docker compose down
```

-
## Environment Variables

Create `server/.env` (based on `server/.env.example`):

- `PORT` — Express server port (default `4000`).
- `LOG_LEVEL` — pino log level (`info`, `debug`, etc.).
- `CLIENT_ORIGIN` — Comma-separated list of allowed web origins for CORS (e.g., `http://localhost:5173`). If omitted, CORS allows all origins without credentials.
- `DB_HOST` — MySQL host (e.g., `localhost`).
- `DB_PORT` — MySQL port (default `3306`).
- `DB_USER` — MySQL user (e.g., `root`).
- `DB_PASSWORD` — MySQL password.
- `DB_NAME` — Database name (default `recruitment`).
- `JWT_SECRET` — Strong secret used to sign JWTs.
- `JWT_EXPIRES_IN` — JWT expiration (e.g., `1h`).

Create `client/.env` (based on `client/.env.example`):

- `VITE_API_BASE` — API base URL (default `http://localhost:4000`).

## API Overview
Base URL: `http://localhost:4000`

- POST `/api/auth/register`
  - Body: `{ email, password, first_name?, last_name? }`
  - 201: `{ token, user }`
  - 409: `EMAIL_EXISTS`
  - 400: `VALIDATION_ERROR`

- POST `/api/auth/login`
  - Body: `{ email, password }`
  - 200: `{ token, user }`
  - 401: `INVALID_CREDENTIALS`
  - 400: `VALIDATION_ERROR`

- GET `/api/profile`
  - Headers: `Authorization: Bearer <JWT>`
  - 200: `{ user, profile }`
  - 401: `UNAUTHORIZED`

- PUT `/api/profile`
  - Headers: `Authorization: Bearer <JWT>`
  - Body: `{ first_name?, last_name?, headline?, bio?, location? }`
  - 200: `{ message: 'Profile updated' }`
  - 401: `UNAUTHORIZED`

Backward compatibility: `/api/profile/me` redirects to `/api/profile` with 307.

### Error format
Errors return JSON:
```json
{ "error": "CODE", "message": "Human readable message" }
```

---

## Database Schema
Tables are created automatically by `server/src/config/db.js`. A reference SQL script is also included at `server/schema.sql`.

- `users`
  - `id` PK, `email` UNIQUE, `password_hash`, `first_name`, `last_name`
  - timestamps: `created_at`, `updated_at`
- `profiles`
  - `id` PK, `user_id` FK -> users(id)
  - `headline`, `bio`, `location`
  - timestamps: `created_at`, `updated_at`

---

## Architectural Choices
- __Separation of concerns__: `routes/`, `controllers/`, `middleware/`, `config/`, `utils/` for the backend; simple routing and pages for the frontend.
- __MySQL with `mysql2/promise`__: lightweight, promise-based pool; simple init for schema.
- __Validation__: `express-validator` for request body validations.
- __Logging__: `pino` for efficient structured logs.
- __Security__: `helmet` for basic headers; CORS configured via `CLIENT_ORIGIN`.

---

## Authentication & Security
- __JWT__: Access token includes `sub` (user id) and `email`, signed with `JWT_SECRET`. Default expiry `JWT_EXPIRES_IN=1h`.
- __Password hashing__: `bcryptjs` with 10 salt rounds.
- __Auth middleware__: `Authorization: Bearer <token>` is verified; sets `req.user`.
- __CORS__: `CLIENT_ORIGIN` controls allowed origins (comma-separated for multiple).
- __.env__: Never commit real secrets. The `.env.example` demonstrates required variables.

Additional recommendations for production:
- Use HTTPS and secure cookies (HttpOnly, Secure, SameSite=Lax/Strict) if moving to cookie-based auth.
- Rotate JWT secrets, consider short-lived access tokens + refresh tokens.
- Rate limit auth endpoints and add account lockout/backoff on repeated failures.

---

## Error Handling Approach
- Centralized error middleware returns consistent JSON error responses.
- Distinguishes 4xx (client) vs 5xx (server) and logs accordingly.
- Validations surface `VALIDATION_ERROR` with a user-friendly message.

---

## Frontend
- React + Vite with a simplified UX:
  - The app starts at `/profile` (also `/` redirects there).
  - If not authenticated, the Profile page shows an inline Login/Register toggle.
  - On successful login/registration, it displays minimal user details (email and name).
- Auth token is stored in `localStorage` (for prototype simplicity). In production, prefer secure cookies or a more robust token strategy.
- API helper (`client/src/api.js`) attaches `Authorization` header when a token is available.

### Config
- Create `client/.env` from `client/.env.example` to override API base:
```env
VITE_API_BASE=http://localhost:4000
```

---

## Scaling & Improvements
- __DB growth__: Add proper indexing, migrations, and normalization as features grow. Consider ORM (Prisma/TypeORM) for complex schemas.
- __Service decomposition__: Extract auth to its own service; introduce gateway/API composition.
- __Caching__: Use Redis for session blacklists, profile caching, and rate limiting.
- __Observability__: Add request logging, metrics (Prometheus), tracing (OpenTelemetry), and structured app-level events.
- __CI/CD__: Linting, tests, and automated deploys (Docker + container orchestration).
- __Security__: WAF, secret management (Vault), scanning (SAST/DAST), and periodic pen testing.

---

## Project Structure
```
server/
  src/
    config/db.js
    controllers/
    middleware/
    routes/
    utils/
    index.js
  .env.example
client/
  src/
    pages/Profile.jsx
    api.js
    App.jsx
    main.jsx
    styles.css
  index.html
README.md
```

---

## Quick testing guide
1. Start MySQL (local or via Docker Compose) and configure `server/.env`.
2. Start backend: `npm run dev --prefix server`.
3. Start frontend: `npm run dev --prefix client`.
4. Visit `http://localhost:5173/profile`.
5. Use the inline Register tab to create an account (email + password + optional name). You will be logged in automatically.
6. The page will show your email and name fetched from `/api/profile`.

---

## Troubleshooting

- __DB connection refused (ECONNREFUSED)__
  - Ensure MySQL is running and credentials in `server/.env` are correct.
  - If using Docker: run `docker compose up -d` and verify port `3306` is open.

- __Port already in use__
  - Backend (4000) or Frontend (5173) may already be running.
  - On Windows, find and kill the process:
    - `netstat -ano | findstr :4000` then `taskkill /PID <pid> /F`
    - `netstat -ano | findstr :5173` then `taskkill /PID <pid> /F`

- __CORS issues__
  - Set `CLIENT_ORIGIN=http://localhost:5173` in `server/.env` to enable credentials.
  - If `CLIENT_ORIGIN` is empty, wildcard CORS is used without credentials.

- __Invalid or expired JWT__
  - Log in again to obtain a new token. Default token expiry is `JWT_EXPIRES_IN`.
  - Clear `localStorage` if needed and retry.
