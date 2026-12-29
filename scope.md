# MerchMindz Intelligence — Product Scope & Use Case

## Why It Was Built

Shopify merchants—especially growing D2C brands—struggle to keep track of how competitors price, bundle, and stock overlapping products. Manually checking competitor storefronts or spreadsheets is slow, error-prone, and reactive: by the time a merchant notices a competitor undercut a hero SKU or ran out of stock on a seasonal bestseller, margin or demand has already been lost.

**MerchMindz Intelligence** was built as an **AI-powered competitive intelligence and growth analyst** for Shopify merchants. Instead of dumping raw scrape logs, it connects a merchant's store catalog to tracked competitor storefronts, detects meaningful price and availability shifts, and turns those signals into daily strategic recommendations.

---

## Core Use Case

1. **Multi-Store Catalog Surveillance**
   - Merchants connect one or more Shopify storefronts (e.g., **Apex Gear Co.** in `USD` and **Lumina Home Studio** in `EUR`) and register competitor URLs.
   - The system tracks both the merchant's own catalog/inventory changes and competitor catalogs on a recurring schedule.

2. **SKU & Product Matching**
   - Merchant products are matched against equivalent competitor products (using SKU, title, and semantic matching) with match confidence scores.
   - Merchants can inspect side-by-side price gaps, compare-at pricing, and competitive coverage in **Product Analytics**.

3. **Multi-Currency Normalization**
   - Cross-border merchants and competitors often sell in different currencies (`USD`, `EUR`, `GBP`, `INR`, `CAD`, `AUD`, `JPY`).
   - Built-in currency conversion lets merchants view competitor catalogs and price comparisons in their target currency.

4. **Change Detection & Alerts**
   - Tracks meaningful market events—**Price Drops**, **Price Increases**, **New Products**, **Out of Stock**, and **Back in Stock**—across both competitor storefronts (**Changes**) and the merchant's own stores (**Store Changes**).
   - Flags high-priority threats (e.g., competitor undercuts on key SKUs) and opportunities (e.g., competitor stockouts while the merchant has inventory).

5. **AI Daily Growth Briefs & Store Brain**
   - Synthesizes pricing position, recent competitor moves, and inventory runway risks into an actionable **Daily Growth Brief** and **AI Strategy Brief**.
   - Provides **Store Brain**, an interactive Q&A assistant grounded in the store's live pricing, alerts, and stock levels.

---

## Portfolio Demo Scope

This repository is a **self-contained static showcase** of MerchMindz Intelligence:
- All API routes are served locally in the browser by [frontend/mock-api.js](./frontend/mock-api.js) (mirrored in [src/data/mockData.ts](./src/data/mockData.ts)).
- Email notifications (daily brief delivery, verification flows) and background crawl/sync actions are simulated client-side with toast notifications.
- Designed to run with zero external databases, API keys, or environment variables—both locally (`npm start`) and on static hosts like Vercel.
