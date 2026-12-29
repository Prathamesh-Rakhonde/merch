/**
 * MerchMindz Intelligence — Self-Contained Portfolio Demo Mock Data
 * Multi-store Shopify merchant catalog (Apex Gear Co. in USD + Lumina Home Studio in EUR),
 * competitor catalogs, price-change history, store-change events, and competitive alerts.
 */

export interface DemoStore {
  id: string;
  name: string;
  shopDomain: string;
  currency: string;
  currencySymbol: string;
  plan: "PRO" | "BASE" | "LIFETIME";
  productCount: number;
  createdAt: string;
}

export interface Competitor {
  id: string;
  storeId: string;
  name: string;
  baseUrl: string;
  currency: string | null;
  detectedCurrency: string;
  status: "ACTIVE" | "PAUSED";
  crawlFrequency: string;
  productCount: number;
  monitoredUrlsCount: number;
  lastCrawledAt: string;
  createdAt: string;
  updatedAt: string;
  _count: {
    monitoredUrls: number;
    changeEvents: number;
  };
  store: { shopDomain: string };
}

export interface ProductVariant {
  id: string;
  title: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  inventoryQty: number;
  available: boolean;
}

export interface MatchedCompetitorOffer {
  id: string;
  competitorId: string;
  competitorName: string;
  competitorUrl: string;
  url: string;
  title: string;
  price: number;
  rawPrice: number;
  compareAtPrice: number | null;
  currency: string;
  currencySymbol: string;
  rawCurrency: string;
  rawCurrencySymbol: string;
  isConverted: boolean;
  conversionAvailable: boolean;
  score: number;
  matchStatus: string;
  method: string;
  inStock: boolean;
}

export interface MerchantProduct {
  id: string;
  storeId: string;
  storeName: string;
  title: string;
  handle: string;
  url: string;
  brand: string;
  vendor: string;
  productType: string;
  status: "IN_STOCK" | "OUT_OF_STOCK";
  sku: string;
  price: number;
  oldPrice: number | null;
  currency: string;
  currencySymbol: string;
  imageUrl: string | null;
  variants: ProductVariant[];
  matchedBrands: string[];
  matchedProducts: MatchedCompetitorOffer[];
  competitiveStatus: string;
  createdAt: string;
}

export const EXCHANGE_RATES_FROM_USD: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83.5,
  CAD: 1.36,
  AUD: 1.53,
  JPY: 154.2,
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
  CAD: "CA$",
  AUD: "A$",
  JPY: "¥",
};

export function convertCurrency(amount: number, fromCurrency: string, toCurrency: string): number {
  const from = (fromCurrency || "USD").toUpperCase();
  const to = (toCurrency || "USD").toUpperCase();
  if (from === to) return Number(amount.toFixed(2));
  const fromRate = EXCHANGE_RATES_FROM_USD[from] || 1.0;
  const toRate = EXCHANGE_RATES_FROM_USD[to] || 1.0;
  const usdAmount = amount / fromRate;
  return Number((usdAmount * toRate).toFixed(2));
}

const daysAgo = (days: number, hoursOffset = 0): string => {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000 - hoursOffset * 60 * 60 * 1000);
  return d.toISOString();
};

export const DEMO_STORES: DemoStore[] = [
  {
    id: "store_apex_01",
    name: "Apex Gear Co.",
    shopDomain: "apex-gear-co.myshopify.com",
    currency: "USD",
    currencySymbol: "$",
    plan: "PRO",
    productCount: 8,
    createdAt: daysAgo(45),
  },
  {
    id: "store_lumina_02",
    name: "Lumina Home Studio",
    shopDomain: "lumina-home-studio.myshopify.com",
    currency: "EUR",
    currencySymbol: "€",
    plan: "PRO",
    productCount: 6,
    createdAt: daysAgo(28),
  },
];

export const DEMO_COMPETITORS: Competitor[] = [
  {
    id: "comp_nordic_01",
    storeId: "store_apex_01",
    name: "Nordic Trail Supply",
    baseUrl: "https://nordictrailsupply.com",
    currency: "USD",
    detectedCurrency: "USD",
    status: "ACTIVE",
    crawlFrequency: "1h",
    productCount: 6,
    monitoredUrlsCount: 4,
    lastCrawledAt: daysAgo(0, 1),
    createdAt: daysAgo(30),
    updatedAt: daysAgo(0, 1),
    _count: { monitoredUrls: 4, changeEvents: 6 },
    store: { shopDomain: "apex-gear-co.myshopify.com" },
  },
  {
    id: "comp_summit_02",
    storeId: "store_apex_01",
    name: "Summit Peak Outfitters",
    baseUrl: "https://summitpeakoutfitters.com",
    currency: "USD",
    detectedCurrency: "USD",
    status: "ACTIVE",
    crawlFrequency: "1h",
    productCount: 5,
    monitoredUrlsCount: 3,
    lastCrawledAt: daysAgo(0, 2),
    createdAt: daysAgo(24),
    updatedAt: daysAgo(0, 2),
    _count: { monitoredUrls: 3, changeEvents: 4 },
    store: { shopDomain: "apex-gear-co.myshopify.com" },
  },
  {
    id: "comp_urban_03",
    storeId: "store_apex_01",
    name: "Urban Carry Lab",
    baseUrl: "https://urbancarrylab.com",
    currency: "USD",
    detectedCurrency: "USD",
    status: "ACTIVE",
    crawlFrequency: "2h",
    productCount: 4,
    monitoredUrlsCount: 2,
    lastCrawledAt: daysAgo(0, 3),
    createdAt: daysAgo(18),
    updatedAt: daysAgo(0, 3),
    _count: { monitoredUrls: 2, changeEvents: 3 },
    store: { shopDomain: "apex-gear-co.myshopify.com" },
  },
  {
    id: "comp_nordik_04",
    storeId: "store_lumina_02",
    name: "Nordik Living Studio",
    baseUrl: "https://nordiklivingstudio.eu",
    currency: "EUR",
    detectedCurrency: "EUR",
    status: "ACTIVE",
    crawlFrequency: "1h",
    productCount: 5,
    monitoredUrlsCount: 3,
    lastCrawledAt: daysAgo(0, 1),
    createdAt: daysAgo(22),
    updatedAt: daysAgo(0, 1),
    _count: { monitoredUrls: 3, changeEvents: 4 },
    store: { shopDomain: "lumina-home-studio.myshopify.com" },
  },
  {
    id: "comp_atelier_05",
    storeId: "store_lumina_02",
    name: "Atelier Minimal",
    baseUrl: "https://atelierminimal.co.uk",
    currency: "GBP",
    detectedCurrency: "GBP",
    status: "ACTIVE",
    crawlFrequency: "2h",
    productCount: 4,
    monitoredUrlsCount: 2,
    lastCrawledAt: daysAgo(0, 2),
    createdAt: daysAgo(15),
    updatedAt: daysAgo(0, 2),
    _count: { monitoredUrls: 2, changeEvents: 2 },
    store: { shopDomain: "lumina-home-studio.myshopify.com" },
  },
];
