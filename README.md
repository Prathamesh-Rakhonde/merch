<<<<<<< HEAD
# merch
=======
# Shopify Growth Intelligence Agent

> An AI growth analyst for Shopify merchants that monitors competitors, understands store performance, and recommends daily actions.

**MVP Wedge:** Merchant adds competitor URLs → system detects meaningful changes → AI generates a daily brief → recommends actions against the merchant's own catalog.

See [`scope.md`](./scope.md) for full MVP scope and [`architecture.md`](./architecture.md) for system design details.

---

## Prerequisites

Before you begin, ensure the following are installed on your machine:

| Tool | Version (minimum) | Purpose |
|---|---|---|
| [Node.js](https://nodejs.org/) | 18.x or later | JavaScript runtime for Next.js, API routes, and workers |
| [PostgreSQL](https://www.postgresql.org/download/) | 14.x or later | Relational database with pgvector support |
| [Redis](https://redis.io/download/) | 6.x or later | BullMQ queue backend for background jobs |
| [npm](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm) | 9.x or later | Package manager (ships with Node.js) |
| [Git](https://git-scm.com/downloads) | Any recent | Version control (clone the repository) |

---

## Step-by-Step Local Setup

### 1. Clone the Repository

```bash
git clone <repo-url>
cd shopify-intelligence-agent
```

### 2. Install Dependencies

```bash
npm install
```

This installs Next.js, React, Prisma, Playwright, BullMQ, and all other required packages.

### 3. Create the PostgreSQL Database

Open your PostgreSQL client (psql, pgAdmin, or any GUI) and create a new database:

```sql
CREATE DATABASE shopify_intelligence;
```

If you want to use pgvector for product-matching features, enable the extension:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Make note of the database connection string:
```
postgresql://<username>:<password>@localhost:5432/shopify_intelligence
```

### 4. Configure Environment Variables

Copy the example environment file (create one if it does not exist):

```bash
# Create .env in the project root
```

Add the following variables to `.env`:

```env
# PostgreSQL connection
DATABASE_URL="postgresql://<username>:<password>@localhost:5432/shopify_intelligence"

# Redis connection (for BullMQ queue)
REDIS_URL="redis://localhost:6379"

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Shopify App credentials (required for OAuth)
SHOPIFY_API_KEY="your-shopify-api-key"
SHOPIFY_API_SECRET="your-shopify-api-secret"

# AI Provider (OpenAI / Anthropic / etc.)
AI_API_KEY="your-ai-api-key"
AI_PROVIDER="openai"

# Object Storage (S3-compatible) — optional for MVP
S3_ENDPOINT=""
S3_ACCESS_KEY=""
S3_SECRET_KEY=""
S3_BUCKET=""

# Email provider (Resend / Postmark / SendGrid)
EMAIL_API_KEY=""
EMAIL_FROM=""
```

### 5. Run Prisma Migrations

Push the Prisma schema to your PostgreSQL database:

```bash
npx prisma db push
```

This creates all 10 tables (MerchantStore, Competitor, MonitoredUrl, PageSnapshot, ChangeEvent, ShopifyProduct, ShopifyVariant, ProductMatch, InsightBrief, Recommendation) and their relationships.

To verify the schema was applied correctly:

```bash
npx prisma db push --accept-data-loss   # safe for first-time setup
npx prisma generate                      # generates the Prisma client
```

### 6. Install Playwright Browsers

The crawler workers require a Chromium browser installed by Playwright:

```bash
npx playwright install chromium
```

### 7. Start the Background Scheduler

The scheduler triggers the crawler engine on a recurring interval to monitor competitor pages and persist snapshots:

```bash
node src/workers/scheduler.js
```

To run a quick verification (3 cycles at 15-second intervals):

```bash
node src/workers/test-automation.js
```

### 8. Start the Next.js Development Server

In a separate terminal window, start the frontend and API layer:

```bash
npm run dev
```

The application will be available at **http://localhost:3000**.

- Dashboard: `http://localhost:3000/dashboard`
- Dashboard API: `http://localhost:3000/api/dashboard`

---

## Quick Start (tl;dr)

```bash
git clone <repo-url>
cd shopify-intelligence-agent
npm install
npx prisma db push
npx playwright install chromium
# Configure .env first, then:
npm run dev                    # terminal 1 — Next.js frontend + API
node src/workers/scheduler.js  # terminal 2 — background crawler
```

---

## Project Structure

```
shopify-intelligence-agent/
├── prisma/
│   └── schema.prisma          # Database schema (10 models)
├── public/                    # Static assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── dashboard/
│   │   │       └── route.js   # Dashboard API endpoint
│   │   ├── dashboard/
│   │   │   ├── layout.js      # Dashboard layout with sidebar
│   │   │   └── page.js        # Main dashboard page
│   │   └── layout.js          # Root layout (Tailwind dark theme)
│   ├── db/
│   │   ├── test-connection.js # Database connectivity test
│   │   └── test-sprint2.js    # Sprint 2 integration test
│   ├── services/
│   │   ├── store-service.js   # Store onboarding logic
│   │   └── monitor-service.js # Competitor monitoring logic
│   └── workers/
│       ├── crawler-spike.js   # Spike proof-of-concept crawler
│       ├── crawler-engine.js  # Database-driven crawler coordinator
│       ├── run-engine.js      # Single-run crawler harness
│       ├── generate-brief.js  # AI brief generation worker
│       ├── scheduler.js       # Configurable background scheduler
│       └── test-automation.js # Automation test harness
├── .env                       # Environment variables (create this)
├── architecture.md            # System architecture document
├── history.md                 # Sprint-by-sprint progress log
├── package.json               # Project metadata and scripts
├── scope.md                   # MVP scope and user journeys
└── README.md                  # This file
```

---

## Key Commands

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js dev server on port 3000 |
| `node src/workers/scheduler.js` | Start background crawler scheduler |
| `node src/workers/test-automation.js` | Run 3-cycle automation test |
| `node src/workers/run-engine.js` | Single crawler engine run |
| `node src/db/test-connection.js` | Verify database connectivity |
| `npx prisma studio` | Open Prisma Studio (GUI database browser) |
| `npx prisma db push` | Apply Prisma schema to database |
| `npx prisma generate` | Regenerate Prisma client |

---

## Documentation

- [`scope.md`](./scope.md) — MVP feature priorities, user journeys, and target personas
- [`architecture.md`](./architecture.md) — System design, data flow, API endpoints, and tech stack rationale
- [`history.md`](./history.md) — Sprint-by-sprint development log and status

---

## License

Proprietary — all rights reserved.
>>>>>>> master
