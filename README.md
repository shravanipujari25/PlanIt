# PlanIt — Personal Productivity Application

PlanIt is a playful, modern personal productivity application built with **React.js + Vite + Tailwind CSS v4** on the frontend and **Node.js + Express 5 + MongoDB Atlas (Mongoose)** on the backend, running on a **single HTTP server and single origin (`http://localhost:5173`)**.

---

## 1. Architecture & Single-Server Setup

- **Single Origin & Port (`5173`)**:
  - **Development (`npm run dev`)**: Express owns the HTTP server on port `5173` and mounts Vite in `middlewareMode` with HMR WebSocket attached to the same HTTP server. All `/api/*` routes are registered before Vite middleware so unknown API routes return JSON errors instead of React HTML.
  - **Production (`npm run build` + `npm start`)**: React builds into `frontend/dist`. Express serves hashed static assets with long-term caching (`maxAge: 1y, immutable`) and serves `index.html` with `Cache-Control: no-store` for SPA route fallback (excluding `/api`).

## 2. Backend Folder Structure

```text
backend/
├── .env.example
├── package.json
└── src/
    ├── app.js                     # Express config, security headers, API routes, Vite/static SPA
    ├── server.js                  # HTTP server, DB startup gate, graceful shutdown
    ├── config/
    │   ├── db.js                  # Mongoose connection pooling, events, graceful close
    │   ├── env.js                 # Dotenv + Zod environment validation
    │   ├── logger.js              # Pino + pino-http with X-Request-ID & redaction
    │   └── mailer.js              # Nodemailer TLS transporter
    ├── controllers/
    │   └── auth.controller.js     # Thin HTTP handlers + HttpOnly cookie management
    ├── middlewares/
    │   ├── auth.middleware.js     # Bearer JWT verification + active DB session check
    │   ├── csrf.middleware.js     # Same-origin + X-Requested-With check
    │   ├── error.middleware.js    # Centralized Zod/Mongoose/JWT/JSON error handler
    │   ├── notFound.middleware.js # JSON 404 for unknown /api routes
    │   ├── rateLimiter.middleware.js
    │   └── validate.middleware.js # Zod validation + NoSQL operator guard
    ├── models/
    │   ├── user.model.js
    │   ├── refreshSession.model.js
    │   └── passwordResetToken.model.js
    ├── routes/
    │   ├── auth.routes.js
    │   └── health.routes.js
    ├── scripts/
    │   └── syncIndexes.js         # Controlled production index sync
    ├── services/
    │   ├── auth.service.js
    │   ├── email.service.js
    │   ├── password.service.js
    │   └── token.service.js
    ├── utils/
    │   ├── ApiError.js
    │   ├── ApiResponse.js
    │   └── asyncHandler.js
    └── validators/
        └── auth.validator.js
```

## 3. Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure:

- `PORT=5173`
- `NODE_ENV=development`
- `APP_URL=http://localhost:5173`
- `MONGODB_URI` (MongoDB Atlas connection string)
- `ACCESS_TOKEN_SECRET` (64+ char random hex, required in production)
- `ACCESS_TOKEN_EXPIRY=15m`
- `REFRESH_TOKEN_SECRET` (distinct 64+ char random hex, required in production)
- `REFRESH_TOKEN_EXPIRY=7d`
- `BCRYPT_SALT_ROUNDS=12`
- `PASSWORD_RESET_EXPIRY_MINUTES=15`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` (optional; if omitted, password reset reports email delivery is unconfigured)
- `LOG_LEVEL=info`

Frontend (`frontend/.env.example`):
- `VITE_API_BASE_URL=/api`

## 4. Startup Commands (Root)

From `d:\PlanIt`:

```bash
# Development (Express + Vite HMR on http://localhost:5173)
npm run dev

# Build React frontend into frontend/dist
npm run build

# Run production server on http://localhost:5173
npm start

# Sync MongoDB indexes (recommended for production)
npm run indexes:sync

# Run backend test suite
npm test
```

## 5. Authentication Endpoints (`/api`)

| Method | Endpoint | Protection | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns app status, DB connection state, uptime, timestamp (HTTP 503 if DB down) |
| `POST` | `/api/auth/register` | Rate-limited (5/hr) | Validates `fullName`, `email`, `password` (8 chars – 72 UTF-8 bytes), hashes with bcrypt |
| `POST` | `/api/auth/login` | IP + account brute-force limit | Verifies password, creates `RefreshSession`, sets `HttpOnly` cookie, returns `accessToken` |
| `POST` | `/api/auth/refresh` | CSRF + Rate-limited (30/15m) | Atomically rotates refresh token, detects reuse, issues new `accessToken` |
| `POST` | `/api/auth/logout` | CSRF | Revokes session family in MongoDB and clears refresh cookie |
| `GET` | `/api/auth/me` | `Bearer` JWT + active DB session | Returns safe authenticated user profile |
| `POST` | `/api/auth/forgot-password` | Rate-limited + cooldown | Generates 32-byte SHA-256 hashed reset token (15m TTL) and emails link via SMTP |
| `POST` | `/api/auth/reset-password` | Rate-limited (5/15m) | Atomically consumes reset token, updates password, revokes all sessions |
| `GET` | `/api/users/me` | `Bearer` JWT + DB session | Returns safe authenticated user profile (`id`, `fullName`, `email`, `avatarId`, `memberSince`) |
| `PATCH` | `/api/users/me` | `Bearer` JWT + DB session | Updates `fullName` only (strict Zod allowlist; email is read-only) |
| `PATCH` | `/api/users/me/avatar` | `Bearer` JWT + DB session | Selects one of the 12 allowed PlanIt character `avatarId`s |
| `PATCH` | `/api/users/me/password` | `Bearer` JWT + CSRF + 5/15m limit | Verifies `currentPassword`, updates password, revokes all sessions, sends security email |

## 6. Personal Productivity Endpoints (Phases 4–9)

Every resource below is **strictly private and owned by `req.user.id`** (`userId` is immutable and never accepted from client payloads; cross-user lookups return `404`).

| Feature | Endpoints | Notes |
|---|---|---|
| **Tasks** | `GET /api/tasks`, `POST /api/tasks`, `GET /api/tasks/:id`, `PATCH /api/tasks/:id`, `PATCH /api/tasks/:id/complete`, `PATCH /api/tasks/:id/reopen`, `DELETE /api/tasks/:id` | Search, status/priority/workspace filtering, pagination, atomic complete/reopen, activity & achievement hooks |
| **Dashboard** | `GET /api/dashboard?timezone=...` | MongoDB `$facet` summary: totals, completion %, overdue/upcoming counts, today's tasks |
| **Calendar** | `GET /api/calendar?start=...&end=...`, `POST /api/calendar/events`, `PATCH /api/calendar/events/:id`, `DELETE /api/calendar/events/:id` | Combines personal calendar events & task deadlines in a date range |
| **Diary** | `GET /api/diary?date=...` / `?month=...`, `PUT /api/diary/:date`, `DELETE /api/diary/:date` | Private daily notes, mood (`amazing\|good\|okay\|tired\|low`), and stickers (content never logged) |
| **Focus Room** | `POST /api/focus/sessions`, `GET /api/focus/sessions/active`, `PATCH /api/focus/sessions/:id/pause\|resume\|complete\|cancel`, `GET /api/focus/sessions`, `GET /api/focus/collection` | Server-timestamped 15/25/50m coffee timers, premature-completion guard, auto-reconciliation |
| **Analytics & Garden** | `GET /api/analytics?range=...`, `GET /api/garden`, `GET /api/achievements` | Task/focus aggregations, streak calculation, botanical milestones & unlocked achievements |
| **Notifications** | `GET /api/notifications`, `GET /api/notifications/unread-count`, `GET /api/notifications/stream`, `PATCH /api/notifications/:id/read\|unread`, `PATCH /api/notifications/read-all`, `DELETE /api/notifications/:id`, `DELETE /api/notifications`, `GET/PATCH /api/notifications/preferences` | Ownership-scoped notifications, SSE live stream, deduplicated `uniqueEventKey`, and 60s reminder scheduler (requires running backend process) |

Postman collection: `postman/PlanIt-Complete-API.postman_collection.json`.
Bruno collections: `bruno/PlanIt-Team-Collaboration.json`, `bruno/PlanIt-Notifications.json`.

## 7. Security & Indexing Summary

- **JWT & Session Lifecycle**: Short-lived access tokens (`15m`, HS256, stored in frontend memory only) + rotating 7-day refresh tokens (SHA-256 hashed in `RefreshSession`, `HttpOnly`, `SameSite=Strict`, `path=/api/auth`) with 30-day absolute lifetime and reuse detection that revokes the entire token family.
- **Database Indexes**:
  - `users`: unique index on normalized `email`.
  - `refreshsessions`: unique `tokenHash`, `userId`, `sessionId`, TTL on `expiresAt` (`expireAfterSeconds: 0`), compound `{ userId: 1, revokedAt: 1 }` and `{ tokenFamilyId: 1, revokedAt: 1 }`.
  - `passwordresettokens`: unique `tokenHash`, `userId`, TTL on `expiresAt` (`expireAfterSeconds: 0`).
- **Logging & Redaction**: Pino redacts `authorization`, `cookie`, `set-cookie`, passwords, tokens, reset URLs, SMTP credentials, and MongoDB URIs, while attaching `X-Request-ID` to every API request and error response.
