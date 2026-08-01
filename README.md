# Kelonaleads

Kelonaleads is a CRM and prospecting platform: it centralizes prospects and companies, runs a
drag-and-drop sales pipeline with revenue forecasting, finds new business leads automatically via
Google Maps, and drafts/sends outreach emails — using a free local AI model by default instead of a
paid API.

It's a decoupled application: a Laravel API backend and a separate React single-page app, talking
over HTTP. There is no server-rendered HTML — the frontend is a static build served independently.

## Features

- **Prospects & companies** — contact records, company records, tagging, activity timeline, CSV/XLSX
  import and export with automatic duplicate detection (email/phone exact match, fuzzy name match).
- **Sales pipeline (Kanban)** — drag-and-drop deal board with configurable stages, per-stage win
  probability, and a live revenue forecast bar (expected / best case / worst case / stale deals).
- **Automated prospecting** — searches Google Maps for businesses matching a keyword + location via
  [SerpApi](https://serpapi.com) (100 free searches/month, no card required) and turns results into
  Company + Prospect records.
- **AI-assisted outreach emails** — drafts personalized cold emails using a local [Ollama](https://ollama.com)
  model (free, no API key, runs on your machine) with a deterministic template as a fallback if Ollama
  isn't running. Real sending goes through [Resend](https://resend.com), with working open/click
  tracking on every email.
- **Sequences** — multi-step drip campaigns (templates or AI-drafted steps), enrolled per prospect,
  advanced automatically by a scheduled command.
- **Dashboard** — lead velocity, source breakdown, qualification rate, recent activity.
- **Team & access control** — five roles (Owner, Admin, Manager, Commercial, Viewer), row-level data
  isolation (non-management roles only see their own records), optional TOTP two-factor
  authentication, and self-service API key (personal access token) management.

## Tech stack

| Layer | Stack |
|---|---|
| Backend | Laravel 12, PHP 8.2+, Laravel Sanctum (API tokens) |
| Frontend | React 19, Vite, React Router 7, Tailwind CSS 4 |
| Database | MySQL (or SQLite for a zero-config local trial) |
| Optional integrations | Ollama (local AI), Resend (email), SerpApi (prospecting) |

## Prerequisites

- PHP 8.2 or later, with the extensions Laravel 12 requires (mbstring, pdo, openssl, tokenizer, xml,
  ctype, json, bcmath, fileinfo)
- Composer 2
- Node.js 18+ and npm
- A database: either MySQL 8+ (recommended) or nothing at all if you use SQLite for local trials
- Optional: [Ollama](https://ollama.com) installed locally for free AI email drafting
  (`ollama pull llama3.2` after installing)

## Setting up on a new machine

These steps assume you've copied or cloned the project folder onto the new machine (there is no
public Git remote yet — see [Version control](#version-control-not-yet-set-up) below).

### 1. Backend (Laravel API)

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Open `.env` and configure:

- **Database** — either leave `DB_CONNECTION=sqlite` (simplest: run
  `touch database/database.sqlite` and skip straight to migrating), or switch to MySQL:
  ```
  DB_CONNECTION=mysql
  DB_HOST=127.0.0.1
  DB_PORT=3306
  DB_DATABASE=kl_db
  DB_USERNAME=root
  DB_PASSWORD=
  ```
- **Frontend origin(s)** — `FRONTEND_URLS` must list whatever URL(s) the React app will be served
  from (defaults already cover local dev on port 3000).
- **Optional integrations** — see the [environment variables](#environment-variables) table below.
  The app runs and is fully usable with all of these left blank; each feature just falls back to a
  safe default (template emails instead of AI, no real email sending, prospecting disabled) until
  configured.

Then run migrations and start the API:

```bash
php artisan migrate
php artisan db:seed --class=AdminUserSeeder   # optional: creates one demo account per role
composer run dev
```

`composer run dev` starts the API server, the queue listener, and the log viewer together. The API
is now on `http://localhost:8000`.

The seeder creates five accounts (all password `password`) if you want to try each role:
`owner@example.com`, `admin@example.com`, `manager@example.com`, `commercial@example.com`,
`viewer@example.com`.

### 2. Frontend (React SPA)

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`. If your API isn't on `localhost:8000`, set `VITE_API_URL` in
`frontend/.env` first.

### 3. Register your first account

Visit `/register` — self-registration always creates a **Commercial** account (the standard sales
rep role, restricted to their own data), and the account can't log in yet: every self-registration
starts **pending approval**. Log in as the seeded `owner@example.com` account, go to
**Settings → Team**, and approve (or reject) it from the "Pending approval" list.

The Owner role itself is fixed — it's only ever provisioned by the seeder (or directly in the
database), and can't be created, requested, or promoted to from anywhere in the app, including by
an existing Owner. Owner/Admin can create Admin, Manager, Commercial, or Viewer accounts directly
from **Settings → Team** — those are approved immediately, since a manager is vouching for them.

## Environment variables

All of these live in the backend's `.env`. Everything below is optional — the app degrades
gracefully (with a clear message) if a given integration isn't configured.

| Variable | Purpose | Where to get it |
|---|---|---|
| `OLLAMA_URL`, `OLLAMA_MODEL` | Free local AI for email drafting | Install [ollama.com](https://ollama.com), `ollama pull llama3.2` — defaults already match a default install |
| `ANTHROPIC_API_KEY` | Optional hosted AI model instead of/alongside Ollama | [console.anthropic.com](https://console.anthropic.com) — not currently wired into any code path |
| `RESEND_API_KEY` | Sends real outreach emails (falls back to just logging them if unset) | [resend.com](https://resend.com) — verify a sending domain to email arbitrary recipients |
| `SERPAPI_API_KEY` | Powers the "Find Prospects" Google Maps search | [serpapi.com](https://serpapi.com) — 100 free searches/month, no card |
| `FRONTEND_URLS` | Comma-separated origins allowed to call the API (CORS) | Set to your real frontend URL(s) in production |

## Team, roles & security

Configured from **Settings** in the app (nav sidebar) once logged in:

- **Roles** — Owner and Admin manage the team (invite users, change roles, deactivate accounts) and
  see every user's data. Manager also sees everyone's data but can't manage accounts. Commercial and
  Viewer only see their own records; Viewer is read-only everywhere.
- **Two-factor authentication** — optional, per-account, TOTP-based (any authenticator app). Once
  enabled, login requires the 6-digit code (or a recovery code) as a second step.
- **API keys** — each user can generate/revoke their own named personal access tokens under
  **Settings → API Keys**, for scripting or integrations against the API directly.

## Production deployment notes

This section is a starting checklist, not a full ops runbook:

- Set `APP_ENV=production` and `APP_DEBUG=false` — with debug off, API errors return a generic JSON
  message instead of a stack trace (this is enforced for all `/api/*` routes regardless of the debug
  flag, as a safety net).
- Set real values for `APP_URL` and `FRONTEND_URLS`.
- Run `composer install --no-dev --optimize-autoloader` and `php artisan config:cache route:cache
  view:cache` on deploy.
- Build the frontend once with `npm run build` (inside `frontend/`) and serve the resulting
  `frontend/dist` as static files — it does not need Node running in production.
- The email-sequence scheduler (`app:process-email-sequences`, runs every 5 minutes) only fires if a
  real cron entry calls `php artisan schedule:run` every minute — this doesn't run on its own.
- Rotate the demo seeded accounts' passwords (or don't run the seeder at all) before going live.

### Version control (not yet set up)

This project isn't currently in a Git repository. Before doing any serious ongoing work — and
definitely before deploying — run `git init`, commit, and push to a remote. `.env` is already
covered by `.gitignore` so secrets won't be committed by accident, but that protection only exists
once version control is actually in place.
