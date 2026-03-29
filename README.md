# E-COMETS - Multi-Tenant E-Commerce Platform

## Project info

**E-COMETS** is a modern, multi-tenant e-commerce platform that enables merchants to create and manage their online stores with beautiful themes and powerful features.

## How can I edit this code?

There are several ways of editing your application.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Laravel API + Vite (canonical product direction)

The **merchant/admin/storefront product** is the **Vite + React** app in the repo root (`src/`). The **Laravel 12** JSON API lives in `api/` (`/api/v1/*`, Sanctum). Enable Laravel auth and API calls from Vite with env vars (see [`.env.example`](.env.example) in the repo root):

- `VITE_API_URL` — e.g. `http://127.0.0.1:8000` (no trailing slash).
- `VITE_USE_LARAVEL_AUTH=true` — use Sanctum login/register/logout instead of Supabase Auth for the Vite app (Google OAuth on merchant auth is disabled in this mode until wired to Laravel).

With `VITE_USE_LARAVEL_AUTH=false` (default), the Vite app keeps using Supabase for auth while you migrate data features slice by slice.

**All platform documentation:** **[docs/E-COMETS.md](docs/E-COMETS.md)** — Laravel APIs, Supabase Edge parity, Vite integration, admin/merchant, routes, jobs.

### Optional: Next.js app (`web/`)

A **Next.js 15** reference client exists under `web/` (API smoke tests / alternate UI). It is **not** required for the Vite + Laravel path.

### Smoke path — Vite + Laravel API

1. **API** — `cd api && cp .env.example .env && php artisan key:generate && php artisan migrate && php artisan serve` (optional: `php artisan queue:work` when `QUEUE_CONNECTION=database`).
2. **Vite** — copy [`.env.example`](.env.example) to `.env`, set `VITE_API_URL` and `VITE_USE_LARAVEL_AUTH=true`, then `npm install && npm run dev` (Vite dev server defaults to port **8080**; ensure `api/config/cors.php` allows that origin if you tighten CORS).
3. **Merchant** — `/merchant/auth`: sign up (creates user + first store via API) or sign in. **`useStore`** loads stores from `GET /api/v1/merchant/stores` when `VITE_USE_LARAVEL_AUTH` is on; other dashboard pages still call Supabase until migrated.
4. **Platform admin** — Create an admin with `POST /api/v1/auth/register` including `"role": "admin"`, then sign in at `/admin/auth` with Laravel auth enabled.

### Smoke path — Next.js + Laravel (optional)

1. **API** — same as above.
2. **Web** — `cd web`, configure `NEXT_PUBLIC_API_URL`, `npm install && npm run dev`.
3. Follow merchant/storefront/admin flows under `/merchant/*`, `/store/*`, `/admin/*` in the Next app.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

**Additional:** Laravel API (`api/`), optional Next.js (`web/`) — see above.

## How can I deploy this project?

You can deploy this project using any modern hosting platform that supports Vite/React applications, such as Vercel, Netlify, or your own server.

## Copyright

© 2024 E-COMETS. All rights reserved.
