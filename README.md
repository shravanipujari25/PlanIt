<p align="center">
  <img src="frontend/src/assets/images/planit-logo.png" alt="PlanIt Logo" width="84" />
</p>

<h1 align="center">PlanIt — Personal Productivity &amp; Task Management</h1>

<p align="center">
  A playful, neo-brutalist personal productivity web application built on a single-server <strong>React + Express + MongoDB Atlas</strong> architecture.
</p>

---

## 1. Project Introduction

**PlanIt** is a modern personal productivity and task management application designed to turn daily planning from a chore into an engaging, calm, and rewarding habit. Combining clean task workflows with an illustrated open-diary calendar, a coffee-brewing Focus Room, and an interactive Productivity Garden, PlanIt helps users organize their day, protect their focus, and track meaningful progress—while keeping all personal data strictly private per user account.


## Live Demo

**Live Application:** [Launch PlanIt](https://planit-c0yl.onrender.com)

**GitHub Repository:** [Source Code](https://github.com/shravanipujari25/PlanIt)

**Hosting Platform:** Render
---

## 2. Key Features

### Personal Productivity (Core Application)
- **Authentication & Account Recovery**: User registration, sign-in, sign-out, silent session restoration, forgot-password emails, password reset, and authenticated password changes with Nodemailer and Brevo email integration.
- **Personal Task Management**: Create, edit, delete, complete, reopen, pin, archive, search, filter (status/priority/workspace/overdue/today), and sort personal tasks across List, Table, Kanban, and Timeline views.
- **Personal Dashboard**: Real-time summary metrics (`$facet` aggregation), completion percentage, weekly activity chart, and Today's Tasks checklist.
- **Open-Diary Calendar & Seasonal Themes**: 12 unique monthly diary themes, monthly/weekly/daily planning, personal calendar events, mood tracking (`amazing | good | okay | tired | low`), stickers, and private daily journal entries.
- **Focus Room**: Editorial café Pomodoro timer (`15m Espresso`, `25m Cappuccino`, `50m Latte`) with animated barista SVG, server-authoritative elapsed timing, pause/resume/cancel, session history, and coffee collection loyalty card.
- **Analytics & Productivity Garden**: Task, focus, and streak analytics across selectable date ranges paired with an interactive virtual garden and botanical achievement milestones.
- **Character Avatars & Profile**: 12 collectible PlanIt character avatars (`owl` default), editable display name, and read-only account email.
- **Notifications & Reminders**: Persistent in-app notifications, live Server-Sent Events (SSE) updates, header dropdown + sidebar unread badge (`99+` cap), category filters, preferences, and a 60-second background reminder scheduler.
- **Responsive Design**: Mobile-first neo-brutalist UI tested for mobile (`320px`–`430px`), tablet (`768px`), and desktop (`1024px`–`1920px`) viewports.

### Team Collaboration (Portfolio Feature — `feature/team-collaboration` Branch)
- **Isolated Team Workspaces**: Separate `TeamProject`, `TeamMember`, `TeamInvitation`, `TeamTask`, and `TeamActivity` collections—never exposing personal tasks, diaries, focus sessions, or personal analytics to teammates.
-- **Email Invitations**: Cryptographically random 32-byte tokens (stored as SHA-256 hashes with 48-hour expiry), branded email invitations via Nodemailer or Brevo, resend/revoke controls, and explicit authenticated acceptance.
- **Role-Based Project Board**: Shared Kanban board (`todo`, `in_progress`, `completed`), member assignment, project statistics, and activity feed with strict owner/creator/assignee permissions.

---

## 3. Technology Stack

| Layer | Technologies (Verified from `package.json`) |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion`), Lucide React, React Router DOM 7, Recharts 3, `@dnd-kit/*`, `date-fns`, `canvas-confetti`, Plus Jakarta Sans |
| **Backend** | Node.js (ESM), Express 5, Mongoose 9, MongoDB Atlas, `jsonwebtoken`, `bcrypt`, Zod 4, Nodemailer 10, Brevo Transactional Email REST API, Pino + `pino-http`, Helmet 9, `express-rate-limit` 8, `cookie-parser` |
| **Deployment** | Render, MongoDB Atlas, GitHub |

---

## 4. System Architecture

PlanIt runs on a **single HTTP server and single origin**:

- **Development:** http://localhost:5173
- **Production:** https://planit-c0yl.onrender.com
- **Authentication Lifecycle:** Login issues a short-lived HS256 JWT access token (held in frontend memory only) and a rotating 7-day `HttpOnly; SameSite=Strict; path=/api/auth` refresh cookie. Its token is stored as a SHA-256 hash in `RefreshSession`. Refresh rotation executes inside a MongoDB transaction.

```mermaid
flowchart LR
  Browser["React SPA (Memory JWT + HttpOnly Cookie)"] -->|"HTTPS / HTTP :5173 (/api/*)"| Express["Express 5 Single Server"]
  Express -->|"Auth, Validation, Rate Limit, Ownership"| Services["Modular MVC Services"]
  Services -->|"Mongoose ODM & Transactions"| Atlas["MongoDB Atlas"]
  Services -->|"SMTP TLS (Development)"| Mailer["Nodemailer"]
  Services -->|"HTTPS REST API (Production)"| Brevo["Brevo Transactional Email"]
  Services -->|"SSE /api/notifications/stream"| Browser
  Express -->|"Vite Middleware (Dev) / frontend/dist (Prod)"| Browser
```

---

## 5. Project Folder Structure

```text
PlanIt/
├── package.json                     # Root workspace scripts (dev, build, start, test, indexes:sync)
├── .gitignore
├── backend/
│   ├── .env.example                 # Environment template (no secrets)
│   ├── package.json
│   ├── tests/                       # Node test runner suites (ownership, rotation, password policy, notifications)
│   └── src/
│       ├── app.js                   # Express middleware, API routes, Vite / static SPA serving
│       ├── server.js                # HTTP server, DB gate, reminder scheduler, graceful shutdown
│       ├── config/                  # env.js, db.js, logger.js, mailer.js, realtime.js (SSE)
│       ├── constants/               # Avatars, tasks, focus presets, achievements, notifications
│       ├── controllers/             # Thin HTTP handlers
│       ├── jobs/                    # reminder.job.js (60s task/calendar/team reminder cycle)
│       ├── middlewares/             # auth, teamAuth, csrf, validate, rateLimiter, error, notFound
│       ├── models/                  # Mongoose schemas & indexes
│       ├── routes/                  # Express routers (/api/*)
│       ├── scripts/                 # syncIndexes.js, removeCustomProfilePictures.js
│       ├── services/                # Business logic & MongoDB aggregations
│       ├── templates/               # Nodemailer HTML/text email templates
│       ├── utils/                   # ApiError, ApiResponse, asyncHandler, date.util
│       └── validators/              # Strict Zod schemas
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── assets/                  # PlanIt logo, 12 character SVGs, illustrations
│       ├── components/              # Auth, calendar, dashboard, focus, landing, profile, tasks, teams, ui
│       ├── config/                  # Coffee types, calendar themes, garden milestones, achievements
│       ├── constants/               # Character avatar definitions
│       ├── context/                 # AuthContext, NotificationContext, PlanItContext, TimerContext, ToastContext
│       ├── hooks/                   # useFocusTimer
│       ├── layouts/                 # AppLayout, AuthLayout
│       ├── pages/                   # Route pages (Landing, Auth, Dashboard, MyTasks, Calendar, Focus, Analytics, Projects, Notifications, Profile)
│       ├── services/                # apiClient + modular /api/* clients
│       └── utils/                   # passwordPolicy.js
├── bruno/                           # Bruno API collections (Team Collaboration, Notifications)
├── postman/                         # Postman Complete API collection
└── docs/screenshots/                # Application screenshots directory
```

---

## 6. Installation and Setup

### Prerequisites
- Node.js `v22.12+` and `npm`
- A MongoDB Atlas cluster (with your current IP added to **Network Access → IP Access List**)

### Steps
1. **Clone the repository**:
   ```bash
   git clone https://github.com/shravanipujari25/PlanIt.git
   cd PlanIt
   ```
2. **Install dependencies**:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```
3. **Configure environment variables**:
   - Copy `backend/.env.example` to `backend/.env` and configure MongoDB Atlas, JWT secrets, and email credentials (Gmail SMTP for development or Brevo API for production).
4. **Synchronize MongoDB indexes** (recommended):
   ```bash
   npm run indexes:sync
   ```
5. **Run in development** (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
6. **Build & run in production** (`http://localhost:5173`):
   ```bash
   npm run build
   npm start
   ```

---

## 7. Environment Variables

Configure these in `backend/.env` (never commit `.env` to Git):

| Variable | Required | Default / Example | Purpose |
|---|---|---|---|
| `PORT` | No | `5173` | Single HTTP server port |
| `NODE_ENV` | No | `development` | `development \| test \| production` |
| `APP_URL` | No | `http://localhost:5173` | Base URL for email links & same-origin checks |
| `MONGODB_URI` | **Yes** | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/planit` | MongoDB Atlas connection string |
| `ACCESS_TOKEN_SECRET` | Prod | `<64-char-random-hex>` | HS256 JWT access token signing secret |
| `ACCESS_TOKEN_EXPIRY` | No | `15m` | Access token lifetime |
| `REFRESH_TOKEN_SECRET` | Prod | `<distinct-64-char-hex>` | HS256 JWT refresh token signing secret |
| `REFRESH_TOKEN_EXPIRY` | No | `7d` | Refresh token lifetime |
| `BCRYPT_SALT_ROUNDS` | No | `12` | bcrypt work factor |
| `PASSWORD_RESET_EXPIRY_MINUTES` | No | `15` | Password reset token TTL |
| `EMAIL_PROVIDER` | No | `smtp` (dev) / `brevo` (prod) | Email transport (`smtp` for local Nodemailer, `brevo` for Render HTTPS API) |
| `BREVO_API_KEY` | Prod (`brevo`) | `<brevo-api-key>` | Brevo Transactional Email REST API key |
| `BREVO_SENDER_EMAIL` | Prod (`brevo`) | `no-reply@yourdomain.com` | Verified sender email in Brevo |
| `BREVO_SENDER_NAME` | No | `PlanIt` | Sender display name for Brevo emails |
| `SMTP_HOST` / `SMTP_PORT` | Local (`smtp`) | `smtp.gmail.com` / `587` | Nodemailer SMTP host & port (local dev) |
| `SMTP_USER` / `SMTP_PASS` | Local (`smtp`) | `<email>` / `<app-password>` | SMTP credentials for local development |
| `EMAIL_FROM` | No | `"PlanIt <no-reply@planit.local>"` | Sender header for SMTP |
| `LOG_LEVEL` | No | `info` / `debug` | Pino logging level |
| `TRUST_PROXY` | No | `false` | Set `true` behind a single reverse proxy hop |

Frontend (`frontend/.env.example`): `VITE_API_BASE_URL=/api`.

### Gmail SMTP Configuration

PlanIt uses Nodemailer with Gmail SMTP to send password reset emails, password change notifications, and team invitation emails.

To enable email functionality:

1. Sign in to your Google account.
2. Enable 2-Step Verification under Google Account → Security.
3. Visit https://myaccount.google.com/apppasswords.
4. Create an app password named `PlanIt`.
5. Copy the generated 16-character app password.
6. Configure the following variables in `backend/.env`:

```env
EMAIL_PROVIDER=smtp , SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-generated-app-password
EMAIL_FROM="PlanIt <your-email@gmail.com>"
```

7. Restart the backend server.

**Note:** Use a Google App Password, not your regular Gmail password. Never commit actual SMTP credentials to GitHub.

Email-based features require either Gmail SMTP for local development or Brevo Transactional Email API for production.

### Brevo Email API Configuration (Production)

PlanIt uses Brevo's HTTPS REST API for transactional email delivery on Render.

1. Create a Brevo account at https://www.brevo.com/.
2. Add and verify a sender email.
3. Generate an API key with Transactional Email permissions set to All.
4. Configure the following environment variables:

```env
EMAIL_PROVIDER=brevo
BREVO_API_KEY=your-brevo-api-key
BREVO_SENDER_EMAIL=your-verified-email
BREVO_SENDER_NAME=PlanIt
APP_URL=https://planit-c0yl.onrender.com
```

5. Save the environment variables and redeploy.

Never commit actual API keys or credentials to GitHub.
---

## 8. Authentication and User Data Privacy

- **Password Policy & Hashing**: New passwords require a minimum of **8 characters** and maximum **72 UTF-8 bytes**, validated by Zod before hashing with `bcrypt` (12 salt rounds). Plaintext passwords are never stored or returned.
- **Session & Refresh Security**: Access tokens live only in frontend memory (`apiClient.js`). Refresh tokens use `HttpOnly`, `SameSite=Strict`, `path=/api/auth` cookies hashed with SHA-256 in `RefreshSession`, rotated atomically inside MongoDB transactions with token-family reuse detection.
- **Route & Header Protection**: Helmet CSP/security headers, strict Zod `.strict()` schemas (blocking mass assignment), NoSQL operator stripping, `X-Requested-With` / Origin CSRF checks, and IPv6-safe `express-rate-limit` (`ipKeyGenerator`).
- **Strict Ownership Isolation**: Every personal query (`Task`, `CalendarEvent`, `DiaryEntry`, `FocusSession`, `Activity`, `UserAchievement`, `Notification`, `NotificationPreference`) scopes to `req.user.id`. Outsiders receive `404` for non-owned resources. Team collaboration uses completely separate `TeamProject`/`TeamMember`/`TeamTask` collections and never exposes personal data.

---

## 9. Database Design

| Collection | Ownership / Scope | Key Indexes |
|---|---|---|
| `User` | Self (`_id`) | Unique `{ email: 1 }` |
| `RefreshSession` | `userId`, `sessionId`, `tokenFamilyId` | Unique `{ tokenHash: 1 }`, TTL `{ expiresAt: 1 }`, `{ userId: 1, sessionId: 1, revokedAt: 1 }`, `{ tokenFamilyId: 1, revokedAt: 1 }` |
| `PasswordResetToken` | `userId` | Unique `{ tokenHash: 1 }`, TTL `{ expiresAt: 1 }` |
| `Task` | `userId` (immutable) | `{ userId: 1, status: 1, dueDate: 1 }`, `{ userId: 1, completedAt: 1 }` |
| `Activity` | `userId` (immutable) | Unique `{ userId: 1, uniqueEventKey: 1 }`, `{ userId: 1, localDate: 1 }` |
| `CalendarEvent` | `userId` (immutable) | `{ userId: 1, date: 1 }` |
| `DiaryEntry` | `userId` (immutable) | Unique `{ userId: 1, entryDate: 1 }` |
| `FocusSession` | `userId` (immutable) | Unique partial `{ userId: 1 }` (`running\|paused`), `{ userId: 1, completedAt: -1 }` |
| `UserAchievement` | `userId` (immutable) | Unique `{ userId: 1, achievementId: 1 }` |
| `Notification` | `userId` (immutable) | `{ userId: 1, createdAt: -1 }`, `{ userId: 1, isRead: 1, createdAt: -1 }`, unique partial `{ userId: 1, uniqueEventKey: 1 }` |
| `NotificationPreference` | `userId` (unique, immutable) | Unique `{ userId: 1 }` |
| `TeamProject` / `TeamMember` / `TeamInvitation` / `TeamTask` / `TeamActivity` | `projectId` + `TeamMember` | Unique `{ projectId: 1, userId: 1 }`, unique `{ tokenHash: 1 }`, unique partial pending invite `{ projectId: 1, invitedEmail: 1, status: 1 }` |

---

## 10. API Documentation

### Health & Authentication (`/api`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & MongoDB health check |
| `POST` | `/api/auth/register` | Public (Rate-limited) | Register account |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Sign in, issue access token & refresh cookie |
| `POST` | `/api/auth/refresh` | Cookie + CSRF | Atomic refresh token rotation |
| `POST` | `/api/auth/logout` | Cookie + CSRF | Revoke session family & clear cookie |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `POST` | `/api/auth/forgot-password` | Public (Rate-limited) | Send password reset email |
| `POST` | `/api/auth/reset-password` | Public (Rate-limited) | Consume reset token & update password |

### Profile (`/api/users`)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/users/me` | Bearer JWT | View own profile |
| `PATCH` | `/api/users/me` | Bearer JWT | Update `fullName` |
| `PATCH` | `/api/users/me/avatar` | Bearer JWT | Select one of 12 PlanIt character avatars |
| `PATCH` | `/api/users/me/password` | Bearer JWT + CSRF | Change password & revoke all sessions |

### Personal Tasks, Dashboard, Calendar & Diary
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` / `POST` | `/api/tasks` | Bearer JWT | List (search/filter/sort/paginate) or create personal task |
| `GET` / `PATCH` / `DELETE` | `/api/tasks/:taskId` | Bearer JWT | View, update, or delete own task |
| `PATCH` | `/api/tasks/:taskId/complete` \| `/reopen` | Bearer JWT | Complete or reopen own task |
| `GET` | `/api/dashboard` | Bearer JWT | Personal dashboard summary & today's tasks |
| `GET` | `/api/calendar` | Bearer JWT | Fetch personal calendar events & task deadlines |
| `POST` / `PATCH` / `DELETE` | `/api/calendar/events` (`/:eventId`) | Bearer JWT | Manage personal calendar events |
| `GET` / `PUT` / `DELETE` | `/api/diary` (`/:date`) | Bearer JWT | Fetch, upsert, or delete private diary/mood/stickers |

### Focus Room, Analytics, Garden & Notifications
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/focus/sessions` | Bearer JWT | Start 15/25/50m focus session |
| `GET` | `/api/focus/sessions/active` \| `/sessions` \| `/collection` | Bearer JWT | Active timer, history, & coffee collection |
| `PATCH` | `/api/focus/sessions/:sessionId/pause\|resume\|complete\|cancel` | Bearer JWT | Control active focus session |
| `GET` | `/api/analytics` | Bearer JWT | Personal task, focus & streak analytics |
| `GET` | `/api/garden` \| `/api/achievements` | Bearer JWT | Productivity Garden & unlocked milestones |
| `GET` | `/api/notifications` \| `/unread-count` \| `/stream` | Bearer JWT | List notifications, unread count, or SSE stream |
| `PATCH` | `/api/notifications/read-all` \| `/:id/read` \| `/:id/unread` | Bearer JWT | Mark notifications read/unread |
| `DELETE` | `/api/notifications` \| `/:notificationId` | Bearer JWT | Clear or delete owned notifications |
| `GET` / `PATCH` | `/api/notifications/preferences` | Bearer JWT | Manage notification preferences |

### Team Collaboration (`/api/teams`, portfolio branch)
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` / `POST` | `/api/teams/projects` | Bearer JWT | List joined/owned projects or create project |
| `GET` / `PATCH` / `DELETE` | `/api/teams/projects/:projectId` | Member / Owner | View, update, or delete project |
| `GET` / `DELETE` / `POST` / `PATCH` | `.../members`, `.../members/:memberId`, `.../leave`, `.../transfer-ownership` | Member / Owner | Membership & ownership management |
| `POST` / `GET` / `DELETE` | `.../invitations`, `.../resend`, `/:invitationId` | Owner | Send, list, resend, or revoke email invites |
| `POST` | `/api/teams/invitations/validate\|accept\|decline` | Public / Bearer JWT | Validate, accept, or decline invitation |
| `GET` / `POST` / `PATCH` / `DELETE` | `.../tasks`, `.../tasks/:taskId(/assign\|/status)`, `.../activity`, `.../stats` | Member / Creator / Owner | Shared Kanban tasks, activity, & progress |

---

## 11. Application Screenshots

Place captured screenshots inside [`docs/screenshots/`](docs/screenshots/) for reviewer reference:
- Landing Page, Sign In & Sign Up, Dashboard, My Tasks, Calendar & Diary, Focus Room, Analytics & Productivity Garden, Notifications, Profile Passport, Team Projects (collaboration branch), and Mobile Responsive views.

---

## 12. Testing

- **Automated Unit & Isolation Tests**:
  ```bash
  npm test
  ```
  Covers `backend/tests/phases4to9.test.js`, `backend/tests/teamCollaboration.test.js`, `backend/tests/notifications.test.js`, `backend/tests/passwordPolicy.test.js`, and `backend/tests/tokenRotation.test.js` (plus `node --test frontend/tests/apiClientRefresh.test.js`).
- **API Collections (Bruno & Postman)**:
  - Bruno: `bruno/PlanIt-Team-Collaboration.json`, `bruno/PlanIt-Notifications.json`
  - Postman: `postman/PlanIt-Complete-API.postman_collection.json`
  *(Populate collection environment variables locally; no real tokens or credentials are stored in the repository.)*
- **Frontend Production Build & Lint**:
  ```bash
  npm run build
  npm run lint
  ```
- *Note*: Scheduled reminders (`reminder.job.js`) require a running backend server process and are not delivered while the backend is offline.

---

## 13. Author

**Shravani Pujari**  
Designed and developed PlanIt..
