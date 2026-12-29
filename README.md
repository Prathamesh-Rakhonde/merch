# MerchMindz Intelligence — Portfolio Showcase Demo

> A self-contained, static competitive intelligence dashboard for Shopify merchants. Built as a standalone portfolio showcase with zero backend, database, or environment variable requirements.

## Demo Highlights

- **Zero-Auth Entry:** Visitors can click **Enter Demo** on the landing page or navigate directly to `/dashboard` with no login barrier.
- **Multi-Store Intelligence:** Pre-populated with two demo Shopify stores:
  - **Apex Gear Co.** (`apex-gear-co.myshopify.com`, `USD` `$`) — 8 products, 3 tracked competitors
  - **Lumina Home Studio** (`lumina-home-studio.myshopify.com`, `EUR` `€`) — 6 products, 2 tracked competitors
- **In-Browser Mock API & Currency Converter:** [frontend/mock-api.js](./frontend/mock-api.js) (aligned with [src/data/mockData.ts](./src/data/mockData.ts)) intercepts all `/api/*` requests locally, supporting live currency conversion (`USD`, `EUR`, `GBP`, `INR`, `CAD`, `AUD`, `JPY`), search, store/match/type filtering, and interactive CRUD mutations.
- **Simulated Actions via Toast Notifications:** Email triggers (daily brief delivery, password reset/OTP), competitor additions/removals, settings updates, and simulated crawls display client-side toast notifications instead of calling Resend or a live backend.

---

## Run Locally

Requires only **Node.js 18+** (no `npm install`, database, or `.env` needed):

```bash
npm start
# or
node serve-frontend.mjs
```

Then open [http://localhost:3000](http://localhost:3000) (or [http://localhost:3000/dashboard](http://localhost:3000/dashboard)).

---

## Deploy to Vercel

The repository includes [vercel.json](./vercel.json) pre-configured for static deployment:

- **Output Directory:** `frontend`
- **Build Command:** *(none)*
- **Install Command:** *(none)*
- **Environment Variables:** *(none required)*

Push to GitHub and import the repository in Vercel, or run `vercel --prod` from the project root.

---

## Project Structure

```text
├── frontend/                  # Pre-built static Next.js frontend + demo assets
│   ├── index.html             # Landing page with "Enter Demo" CTA
│   ├── mock-api.js            # In-browser fetch interceptor, mock data & toast system
│   ├── sidebar-nav.js         # Shared navigation & active store context
│   └── dashboard/             # Dashboard views (analytics, products, competitors, changes, chat, etc.)
├── src/data/mockData.ts       # Typed TypeScript reference for the demo dataset
├── serve-frontend.mjs         # Zero-dependency Node.js static file server
├── vercel.json                # Vercel static deployment configuration
└── package.json               # Project scripts (start, frontend, build)
```
