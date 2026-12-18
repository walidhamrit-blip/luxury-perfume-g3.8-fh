# LA DOLCE MAISON — Haute Parfumerie, Royal Musk & Couture Beauty

Full-stack luxury e-commerce boutique for **LA DOLCE MAISON** featuring the 12 Imperial **IBRAQ** Musks, Aged Oud Attars, Haute Couture Makeup, and 24K Cellular Skincare.

Preserves **LA DOLCE MAISON** in Latin characters across all three display modes (**Bilingual Prestige**, **English**, and **Full Arabic RTL**).

---

## Architecture Overview

- **Frontend**: React 19 + TypeScript + Tailwind CSS v4 + Vite 7 (code-split lazy chunk for `/admin`, WebP optimized imagery `< 2.2 MB`, `prefers-reduced-motion`, WCAG modal/keyboard accessibility).
- **Database**: **Neon Serverless PostgreSQL** (`@neondatabase/serverless`) with parameterized SQL queries (`db/schema.sql`, `db/seed.ts`).
- **Backend API**: **Vercel Serverless Functions** (`/api/*`) validated with `zod`:
  - `GET /api/catalog` — Public categories, products (12 IBRAQ Musks + Beauty Collections), and store settings (`s-maxage=60, stale-while-revalidate=300`).
  - `POST /api/orders` — Server-side price & stock verification, atomic stock decrement, and order persistence **before** opening WhatsApp or confirming bag checkout.
  - `POST /api/leads` — VIP Salon private consultation bookings.
  - `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/session` — Constant-time password verification (`crypto.timingSafeEqual`), 5-attempts / 15-min rate limiting, and HMAC-SHA256 signed `httpOnly; Secure; SameSite=Strict` cookies.
  - `POST | PATCH | DELETE /api/admin/products` — Authenticated catalog CRUD.
  - `GET | PATCH /api/admin/orders` — Authenticated order & lead management.
  - `PATCH /api/admin/settings` — Authenticated WhatsApp number, currency, and exchange-rate updates.
  - `POST /api/admin/upload` — Authenticated image upload via **Vercel Blob** (`@vercel/blob`).

---

## 1. Prerequisites & Installation

```bash
npm install
```

Copy `.env.example` to `.env.local` (ignored by Git) and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:

| Variable | Scope | Description |
|---|---|---|
| `VITE_SITE_URL` | Build / Public | Canonical site URL without trailing slash (used to generate absolute `og:image` & `twitter:image` URLs). |
| `VITE_PUBLIC_WHATSAPP_NUMBER` | Build / Public | Optional fallback WhatsApp number (digits only). Leave empty if configured via Admin settings. |
| `DATABASE_URL` | **Server-only** | Neon PostgreSQL connection string (`?sslmode=require`). |
| `ADMIN_PASSWORD` | **Server-only** | Strong password for `/admin` login. |
| `SESSION_SECRET` | **Server-only** | Random secret (`≥ 32` chars, e.g. `openssl rand -hex 32`) for signing `httpOnly` session cookies. |
| `BLOB_READ_WRITE_TOKEN` | **Server-only** | Vercel Blob read/write token for product image uploads in `/admin`. |

---

## 2. Create Neon Database & Seed Catalog

1. Create a new project on [Neon](https://neon.tech) (PostgreSQL 16+).
2. Copy the pooled connection string into `DATABASE_URL` in `.env.local`.
3. Run the idempotent schema + catalog seed script (inserts all 9 categories, 12 IBRAQ Musks, Collector Coffret, Extended Beauty Collections, and singleton `store_settings` with **zero fake orders**):

```bash
DATABASE_URL="postgresql://..." npm run db:seed
```

---

## Static deployment on GitHub Pages

The repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`. After this branch is merged into `main`, enable Pages in the GitHub repository under **Settings → Pages → Build and deployment → Source: GitHub Actions**. The workflow builds to `/luxury-perfume-g3.8-fh/` and deploys the static site on pushes to `main` that modify the catalog, app, or build files. Its public address will be `https://<owner>.github.io/luxury-perfume-g3.8-fh/`.

To update catalog prices without a database, edit `data/catalog.json` on GitHub and commit the change to `main`; Actions automatically rebuilds and republishes. Keep product IDs matched with IDs in `src/data/perfumes.ts`. Optionally define a repository variable named `CATALOG_SOURCE_URL` under **Settings → Secrets and variables → Actions → Variables** to fetch an HTTPS JSON source during each build instead. GitHub Pages only hosts static files: `/api/*`, the admin login, server-side order/lead persistence, uploads, and `/api/rebuild` do not run there. The storefront can still link orders to WhatsApp, but there is no server-side checkout/database.

## Catalog JSON source & automatic rebuilds (no catalog database required)

`data/catalog.json` is the build-time source of truth for editable catalog fields. The generator validates unique product IDs, prices and stock, then emits `src/data/generated/catalog-overrides.json`; the React app overlays those values on its rich bundled product descriptions. This keeps the storefront static while making prices and stock easy to maintain outside the code. The JSON shape is `{ "products": [{ "id": "grenade", "price": 135, "stock": 24 }] }`. Product IDs must match IDs in `src/data/perfumes.ts`. Set server-side `CATALOG_SOURCE_URL` to an HTTPS JSON endpoint to fetch the file during each build, or edit `data/catalog.json` and commit the change.

Every production build runs `npm run catalog:generate` before TypeScript/Vite. To trigger a fresh Vercel build when the upstream catalog changes, create a Vercel Deploy Hook and configure `VERCEL_DEPLOY_HOOK_URL`, plus a strong random `CATALOG_WEBHOOK_SECRET`. The catalog provider should POST to `/api/rebuild` with `x-catalog-secret: <secret>`. The endpoint validates the secret using a timing-safe comparison and triggers the deploy hook; it does not accept catalog data or expose the hook URL. The next build fetches `CATALOG_SOURCE_URL` and updates the generated static bundle. Keep both secrets server-side and never use `VITE_` prefixes.

## 3. Local Development

- **Frontend UI preview**:
  ```bash
  npm run dev
  ```
- **Full-stack local dev (Frontend + `/api` Serverless Functions)**:
  ```bash
  npx vercel dev
  ```
- **Type-check & Production Build**:
  ```bash
  npx tsc --noEmit
  npm run build
  ```

---

## 4. Deploy to Vercel

1. Import the GitHub repository into [Vercel](https://vercel.com/new).
2. In **Project Settings → Environment Variables**, add:
   - `VITE_SITE_URL` = `https://your-production-domain.com`
   - `DATABASE_URL` = your Neon connection string
   - `ADMIN_PASSWORD` = strong admin password
   - `SESSION_SECRET` = output of `openssl rand -hex 32`
   - `BLOB_READ_WRITE_TOKEN` = connected Vercel Blob store token
3. Deploy. `vercel.json` automatically routes `/api/*` to serverless functions, `/admin` & SPA routes to `index.html`, and applies immutable caching (`max-age=31536000, immutable`) on `/images/*` and `/assets/*` plus security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
4. Access the private administration console at `https://your-production-domain.com/admin` (no link is exposed in the public boutique UI).
