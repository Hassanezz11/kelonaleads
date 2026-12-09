# 📈 Kelonaleads — CRM & Prospecting Platform

> A CRM that finds new business leads on Google Maps, tracks them through a drag-and-drop sales pipeline, and drafts outreach emails with a **free local AI model**.

![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?logo=php&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white)

<!-- Add screenshots here: pipeline board, dashboard, prospect page.
![Pipeline](docs/pipeline.png) -->

Kelonaleads is a decoupled application: a **Laravel API** backend and a separate **React single-page app**, talking over HTTP. There is no server-rendered HTML. The frontend is a static build served independently.

## ✨ Features

- **Prospects & companies**: contact and company records, tags, activity timeline, CSV/XLSX import and export with automatic duplicate detection (exact email/phone match, fuzzy name match).
- **Sales pipeline (Kanban)**: drag-and-drop deal board with configurable stages, per-stage win probability and a live revenue forecast (expected, best case, worst case, stale deals).
- **Automated prospecting**: searches Google Maps for businesses by keyword and location through [SerpApi](https://serpapi.com) (100 free searches a month, no card) and turns the results into Company and Prospect records.
- **AI-assisted outreach**: drafts personalised cold emails with a local [Ollama](https://ollama.com) model (free, no API key), with a deterministic template as fallback. Sending goes through [Resend](https://resend.com), with open and click tracking on every email.
- **Sequences**: multi-step drip campaigns (templates or AI-drafted steps), enrolled per prospect and advanced automatically by a scheduled command.
- **Dashboard**: lead velocity, source breakdown, qualification rate and recent activity.
- **Team & access control**: five roles (Owner, Admin, Manager, Commercial, Viewer), row-level data isolation, optional TOTP two-factor authentication and personal API keys.

## 🧱 Tech stack

| Layer | Stack |
|---|---|
| Backend | Laravel 12, PHP 8.2+, Laravel Sanctum (API tokens) |
| Frontend | React 19, Vite, React Router 7, Tailwind CSS 4 |
| Database | MySQL (or SQLite for a zero-config local trial) |
| Optional integrations | Ollama (local AI), Resend (email), SerpApi (prospecting) |

## 🏗 Architecture

```mermaid
flowchart LR
    U[User] --> FE[React SPA]
    FE -- REST + Sanctum token --> API[Laravel API]
    API --> DB[(MySQL / SQLite)]
    API --> OL[Ollama<br/>email drafting]
    API --> RS[Resend<br/>email sending]
    API --> SP[SerpApi<br/>Google Maps leads]
    SCH[Scheduler] --> API
```

## 🚀 Quick start

### Prerequisites

- PHP 8.2+ with the extensions Laravel 12 requires (mbstring, pdo, openssl, tokenizer, xml, ctype, json, bcmath, fileinfo)
- Composer 2
- Node.js 18+ and npm
- MySQL 8+ (recommended), or nothing at all if you use SQLite
- Optional: [Ollama](https://ollama.com) with `ollama pull llama3.2`

### 1. Backend

```bash
git clone https://github.com/Hassanezz11/kelonaleads.git
cd kelonaleads
composer install
cp .env.example .env
php artisan key:generate
```

Edit `.env`:

- **Database**: keep `DB_CONNECTION=sqlite` (then run `touch database/database.sqlite`), or use MySQL:
  ```
  DB_CONNECTION=mysql
  DB_HOST=127.0.0.1
  DB_PORT=3306
  DB_DATABASE=kl_db
  DB_USERNAME=root
  DB_PASSWORD=
  ```
- **`FRONTEND_URLS`**: the origin(s) the React app is served from (local dev on port 3000 is already covered).

Then:

```bash
php artisan migrate
php artisan db:seed --class=AdminUserSeeder   # optional: one demo account per role
composer run dev                              # API + queue + logs on http://localhost:8000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env     # set VITE_API_URL if your API is not on localhost:8000
npm run dev              # http://localhost:3000
```

### 3. First login

The seeder creates five demo accounts (`owner@`, `admin@`, `manager@`, `commercial@`, `viewer@example.com`) with the password `password`.
⚠️ Demo only. Change these passwords or skip the seeder before going live.

New sign-ups are created as **Commercial** accounts and wait for approval. Log in as the owner and approve them in **Settings → Team**. The Owner role is fixed and can only be provisioned by the seeder or directly in the database.

## ⚙️ Environment variables

Everything here is optional. The app falls back to a safe default when an integration is not configured.

| Variable | Purpose | Where to get it |
|---|---|---|
| `OLLAMA_URL`, `OLLAMA_MODEL` | Free local AI for email drafting | [ollama.com](https://ollama.com) |
| `RESEND_API_KEY` | Sends real emails (otherwise they are only logged) | [resend.com](https://resend.com) |
| `SERPAPI_API_KEY` | Powers "Find Prospects" (Google Maps) | [serpapi.com](https://serpapi.com) |
| `FRONTEND_URLS` | Allowed origins for CORS | Your frontend URL(s) |

## 🔐 Roles & security

- **Owner / Admin**: manage the team and see all data.
- **Manager**: sees all data, cannot manage accounts.
- **Commercial / Viewer**: see only their own records. Viewer is read-only.
- **2FA**: optional TOTP per account, with recovery codes.
- **API keys**: each user can create and revoke personal access tokens in **Settings → API Keys**.

## 🏭 Production checklist

- `APP_ENV=production`, `APP_DEBUG=false`, and real values for `APP_URL` and `FRONTEND_URLS`
- `composer install --no-dev --optimize-autoloader`, then `php artisan config:cache route:cache view:cache`
- `npm run build` inside `frontend/`, and serve `frontend/dist` as static files
- Add a cron entry that runs `php artisan schedule:run` every minute. The email-sequence command (`app:process-email-sequences`) depends on it.
- Rotate or remove the demo accounts

## 🗺 Roadmap

- [ ] Optional hosted AI provider alongside Ollama
- [ ] Screenshots and a public demo
- [ ] Docker setup

## 👤 Author

**Hassan Ezzouhir** — [GitHub](https://github.com/Hassanezz11) · [Portfolio](https://ezrhassan.vercel.app)
