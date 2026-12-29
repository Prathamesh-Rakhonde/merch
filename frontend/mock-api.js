(function () {
  'use strict';

  if (window.__merchMindzMockApiInitialized) return;
  window.__merchMindzMockApiInitialized = true;

  // ---------------------------------------------------------------------------
  // 1. Auto-seed Demo Session (Zero Login Barrier)
  // ---------------------------------------------------------------------------
  try {
    if (!localStorage.getItem('isLoggedIn')) localStorage.setItem('isLoggedIn', 'true');
    if (!localStorage.getItem('active_store_id')) localStorage.setItem('active_store_id', 'store_apex_01');
    if (!localStorage.getItem('token')) localStorage.setItem('token', 'demo-portfolio-token');
    if (!localStorage.getItem('userEmail')) localStorage.setItem('userEmail', 'demo@merchmindz.app');
    if (!localStorage.getItem('userName')) localStorage.setItem('userName', 'Alex Rivera');
  } catch (e) { }

  // ---------------------------------------------------------------------------
  // 2. Client-Side Toast Notification System
  // ---------------------------------------------------------------------------
  function ensureToastContainer() {
    let container = document.getElementById('merchmindz-demo-toast-container');
    if (!container && document.body) {
      container = document.createElement('div');
      container.id = 'merchmindz-demo-toast-container';
      container.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:99999;display:flex;flex-direction:column;gap:10px;max-width:min(380px,calc(100vw - 32px));pointer-events:none;font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,sans-serif';
      document.body.appendChild(container);
    }
    return container;
  }

  window.showDemoToast = function (message, type) {
    const kind = type || 'info';
    const colors = {
      success: { bg: '#052e16', border: '#16a34a', dot: '#4ade80', label: 'Simulated Action' },
      info: { bg: '#18181b', border: '#6366f1', dot: '#818cf8', label: 'Demo Mode' },
      warning: { bg: '#451a03', border: '#d97706', dot: '#fbbf24', label: 'Demo Notice' },
    }[kind] || { bg: '#18181b', border: '#6366f1', dot: '#818cf8', label: 'Demo Mode' };

    const render = function () {
      const container = ensureToastContainer();
      if (!container) return;

      const toast = document.createElement('div');
      toast.style.cssText = 'pointer-events:auto;background:' + colors.bg + ';border:1px solid ' + colors.border + ';color:#fafafa;padding:12px 16px;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,0.45);display:flex;align-items:flex-start;gap:10px;font-size:13px;line-height:1.45;opacity:0;transform:translateY(8px);transition:opacity 0.2s ease, transform 0.2s ease';

      const dot = document.createElement('span');
      dot.style.cssText = 'width:8px;height:8px;border-radius:9999px;margin-top:5px;flex-shrink:0;background:' + colors.dot;

      const content = document.createElement('div');
      const title = document.createElement('div');
      title.style.cssText = 'font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:' + colors.dot + ';margin-bottom:2px;';
      title.textContent = colors.label;

      const msg = document.createElement('div');
      msg.style.cssText = 'color:#f4f4f5;font-weight:500;';
      msg.textContent = message;

      content.appendChild(title);
      content.appendChild(msg);
      toast.appendChild(dot);
      toast.appendChild(content);
      container.appendChild(toast);

      requestAnimationFrame(function () {
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
      });

      setTimeout(function () {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(8px)';
        setTimeout(function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 220);
      }, 4200);
    };

    if (document.body) render();
    else window.addEventListener('DOMContentLoaded', render, { once: true });
  };

  // ---------------------------------------------------------------------------
  // 3. Currency Converter Engine
  // ---------------------------------------------------------------------------
  const EXCHANGE_RATES_FROM_USD = {
    USD: 1.0,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
    CAD: 1.36,
    AUD: 1.53,
    JPY: 154.2,
  };

  const CURRENCY_SYMBOLS = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    INR: '₹',
    CAD: 'CA$',
    AUD: 'A$',
    JPY: '¥',
  };

  function getCurrencySymbol(code) {
    if (!code || code === 'UNKNOWN') return '';
    return CURRENCY_SYMBOLS[String(code).toUpperCase()] || (String(code).toUpperCase() + ' ');
  }

  function convertPrice(amount, fromCur, toCur) {
    if (amount == null || isNaN(Number(amount))) return null;
    const from = (fromCur || 'USD').toUpperCase();
    const to = (toCur || from).toUpperCase();
    const val = Number(amount);
    if (from === to) return Number(val.toFixed(2));
    const rFrom = EXCHANGE_RATES_FROM_USD[from] || 1.0;
    const rTo = EXCHANGE_RATES_FROM_USD[to] || 1.0;
    return Number(((val / rFrom) * rTo).toFixed(2));
  }

  function daysAgoIso(days, hoursOffset) {
    const ms = (days || 0) * 86400000 + (hoursOffset || 0) * 3600000;
    return new Date(Date.now() - ms).toISOString();
  }

  // ---------------------------------------------------------------------------
  // 4. Multi-Store Demo Dataset
  // ---------------------------------------------------------------------------
  const state = {
    stores: [
      {
        id: 'store_apex_01',
        name: 'Apex Gear Co.',
        shopDomain: 'apex-gear-co.myshopify.com',
        currency: 'USD',
        currencySymbol: '$',
        plan: 'PRO',
        productCount: 8,
        createdAt: daysAgoIso(45, 0),
      },
      {
        id: 'store_lumina_02',
        name: 'Lumina Home Studio',
        shopDomain: 'lumina-home-studio.myshopify.com',
        currency: 'EUR',
        currencySymbol: '€',
        plan: 'PRO',
        productCount: 6,
        createdAt: daysAgoIso(28, 0),
      },
    ],
    competitors: [
      {
        id: 'comp_nordic_01',
        storeId: 'store_apex_01',
        name: 'Nordic Trail Supply',
        baseUrl: 'https://nordictrailsupply.com',
        currency: null,
        detectedCurrency: 'USD',
        status: 'ACTIVE',
        crawlFrequency: '1h',
        productCount: 6,
        monitoredUrlsCount: 4,
        lastCrawledAt: daysAgoIso(0, 1),
        createdAt: daysAgoIso(30, 0),
        updatedAt: daysAgoIso(0, 1),
        _count: { monitoredUrls: 4, changeEvents: 6 },
        store: { shopDomain: 'apex-gear-co.myshopify.com' },
      },
      {
        id: 'comp_summit_02',
        storeId: 'store_apex_01',
        name: 'Summit Peak Outfitters',
        baseUrl: 'https://summitpeakoutfitters.com',
        currency: null,
        detectedCurrency: 'USD',
        status: 'ACTIVE',
        crawlFrequency: '1h',
        productCount: 5,
        monitoredUrlsCount: 3,
        lastCrawledAt: daysAgoIso(0, 2),
        createdAt: daysAgoIso(24, 0),
        updatedAt: daysAgoIso(0, 2),
        _count: { monitoredUrls: 3, changeEvents: 4 },
        store: { shopDomain: 'apex-gear-co.myshopify.com' },
      },
      {
        id: 'comp_urban_03',
        storeId: 'store_apex_01',
        name: 'Urban Carry Lab',
        baseUrl: 'https://urbancarrylab.com',
        currency: null,
        detectedCurrency: 'USD',
        status: 'ACTIVE',
        crawlFrequency: '2h',
        productCount: 4,
        monitoredUrlsCount: 2,
        lastCrawledAt: daysAgoIso(0, 3),
        createdAt: daysAgoIso(18, 0),
        updatedAt: daysAgoIso(0, 3),
        _count: { monitoredUrls: 2, changeEvents: 3 },
        store: { shopDomain: 'apex-gear-co.myshopify.com' },
      },
      {
        id: 'comp_nordik_04',
        storeId: 'store_lumina_02',
        name: 'Nordik Living Studio',
        baseUrl: 'https://nordiklivingstudio.eu',
        currency: null,
        detectedCurrency: 'EUR',
        status: 'ACTIVE',
        crawlFrequency: '1h',
        productCount: 5,
        monitoredUrlsCount: 3,
        lastCrawledAt: daysAgoIso(0, 1),
        createdAt: daysAgoIso(22, 0),
        updatedAt: daysAgoIso(0, 1),
        _count: { monitoredUrls: 3, changeEvents: 4 },
        store: { shopDomain: 'lumina-home-studio.myshopify.com' },
      },
      {
        id: 'comp_atelier_05',
        storeId: 'store_lumina_02',
        name: 'Atelier Minimal',
        baseUrl: 'https://atelierminimal.co.uk',
        currency: null,
        detectedCurrency: 'GBP',
        status: 'ACTIVE',
        crawlFrequency: '2h',
        productCount: 4,
        monitoredUrlsCount: 2,
        lastCrawledAt: daysAgoIso(0, 2),
        createdAt: daysAgoIso(15, 0),
        updatedAt: daysAgoIso(0, 2),
        _count: { monitoredUrls: 2, changeEvents: 2 },
        store: { shopDomain: 'lumina-home-studio.myshopify.com' },
      },
    ],
    merchantProducts: [
      // --- Store 1: Apex Gear Co. (USD) ---
      {
        id: 'prod_01',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'Alpine Carbon Trekking Poles (Pair)',
        handle: 'alpine-carbon-trekking-poles',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Hiking Equipment',
        currency: 'USD',
        variants: [{ id: 'var_01a', title: 'Matte Black / 110-135cm', sku: 'APX-CTP-BLK', price: 129.0, compareAtPrice: 149.0, inventoryQty: 7, available: true }],
        matchedProducts: [{ id: 'match_01', competitorId: 'comp_nordic_01', competitorName: 'Nordic Trail Supply', url: 'https://nordictrailsupply.com/products/ultralight-carbon-poles', title: 'Ultralight Carbon Trekking Poles', rawPrice: 114.0, rawCurrency: 'USD', score: 0.94, method: 'SEMANTIC_SKU' }],
        createdAt: daysAgoIso(40, 0),
      },
      {
        id: 'prod_02',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'All-Weather 35L Commuter Backpack',
        handle: 'all-weather-35l-commuter-backpack',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Packs & Bags',
        currency: 'USD',
        variants: [{ id: 'var_02a', title: 'Slate Grey / 35L', sku: 'APX-BP35-GRY', price: 165.0, compareAtPrice: 185.0, inventoryQty: 42, available: true }],
        matchedProducts: [{ id: 'match_02', competitorId: 'comp_urban_03', competitorName: 'Urban Carry Lab', url: 'https://urbancarrylab.com/products/weatherproof-transit-pack-35l', title: 'Weatherproof Transit Pack 35L', rawPrice: 179.0, rawCurrency: 'USD', score: 0.91, method: 'VECTOR_TITLE' }],
        createdAt: daysAgoIso(38, 0),
      },
      {
        id: 'prod_03',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'Titanium Insulated Trail Flask 32oz',
        handle: 'titanium-insulated-trail-flask-32oz',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Hydration',
        currency: 'USD',
        variants: [{ id: 'var_03a', title: 'Brushed Titanium / 32oz', sku: 'APX-TIF-32', price: 48.0, compareAtPrice: 55.0, inventoryQty: 14, available: true }],
        matchedProducts: [{ id: 'match_03', competitorId: 'comp_summit_02', competitorName: 'Summit Peak Outfitters', url: 'https://summitpeakoutfitters.com/products/summit-vacuum-flask-32oz', title: 'Summit Vacuum Flask 32oz', rawPrice: 42.0, rawCurrency: 'USD', score: 0.89, method: 'VECTOR_TITLE' }],
        createdAt: daysAgoIso(35, 0),
      },
      {
        id: 'prod_04',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'Merino Wool Ridge Base Layer Crew',
        handle: 'merino-wool-ridge-base-layer-crew',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Apparel',
        currency: 'USD',
        variants: [{ id: 'var_04a', title: 'Forest Pine / M', sku: 'APX-MRN-M', price: 88.0, compareAtPrice: null, inventoryQty: 64, available: true }],
        matchedProducts: [{ id: 'match_04', competitorId: 'comp_nordic_01', competitorName: 'Nordic Trail Supply', url: 'https://nordictrailsupply.com/products/nordic-merino-240-crew', title: 'Nordic Merino 240g Crew', rawPrice: 95.0, rawCurrency: 'USD', score: 0.92, method: 'SEMANTIC_SKU' }],
        createdAt: daysAgoIso(30, 0),
      },
      {
        id: 'prod_05',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'Ultralight 2-Person Storm Tent',
        handle: 'ultralight-2-person-storm-tent',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Shelters',
        currency: 'USD',
        variants: [{ id: 'var_05a', title: 'Burnt Amber / 2P', sku: 'APX-TNT-2P', price: 319.0, compareAtPrice: 359.0, inventoryQty: 5, available: true }],
        matchedProducts: [{ id: 'match_05', competitorId: 'comp_summit_02', competitorName: 'Summit Peak Outfitters', url: 'https://summitpeakoutfitters.com/products/alpine-dome-2p-tent', title: 'Alpine Dome 2P Ultralight Tent', rawPrice: 339.0, rawCurrency: 'USD', score: 0.90, method: 'VECTOR_TITLE' }],
        createdAt: daysAgoIso(28, 0),
      },
      {
        id: 'prod_06',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'Magnetic Quick-Release Tech Pouch',
        handle: 'magnetic-quick-release-tech-pouch',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Accessories',
        currency: 'USD',
        variants: [{ id: 'var_06a', title: 'Obsidian Cordura', sku: 'APX-TCH-OBS', price: 54.0, compareAtPrice: null, inventoryQty: 22, available: true }],
        matchedProducts: [{ id: 'match_06', competitorId: 'comp_urban_03', competitorName: 'Urban Carry Lab', url: 'https://urbancarrylab.com/products/mod-tech-organizer', title: 'Mod Tech Organizer Pouch', rawPrice: 49.0, rawCurrency: 'USD', score: 0.88, method: 'VECTOR_TITLE' }],
        createdAt: daysAgoIso(21, 0),
      },
      {
        id: 'prod_07',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'TrailBlaze Waterproof Shell Jacket',
        handle: 'trailblaze-waterproof-shell-jacket',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Apparel',
        currency: 'USD',
        variants: [{ id: 'var_07a', title: 'Summit Navy / L', sku: 'APX-SHL-NVY', price: 215.0, compareAtPrice: 245.0, inventoryQty: 19, available: true }],
        matchedProducts: [],
        createdAt: daysAgoIso(14, 0),
      },
      {
        id: 'prod_08',
        storeId: 'store_apex_01',
        storeName: 'Apex Gear Co.',
        title: 'Down-Fill Expedition Sleeping Bag 15°F',
        handle: 'down-fill-expedition-sleeping-bag',
        brand: 'Apex Gear Co.',
        vendor: 'Apex Gear Co.',
        productType: 'Shelters',
        currency: 'USD',
        variants: [{ id: 'var_08a', title: 'Regular / Cobalt', sku: 'APX-SLB-15F', price: 279.0, compareAtPrice: null, inventoryQty: 0, available: false }],
        matchedProducts: [],
        createdAt: daysAgoIso(10, 0),
      },

      // --- Store 2: Lumina Home Studio (EUR) ---
      {
        id: 'prod_09',
        storeId: 'store_lumina_02',
        storeName: 'Lumina Home Studio',
        title: 'Scandi Matte Ceramic Pour-Over Set',
        handle: 'scandi-matte-ceramic-pour-over',
        brand: 'Lumina Home Studio',
        vendor: 'Lumina Home Studio',
        productType: 'Kitchenware',
        currency: 'EUR',
        variants: [{ id: 'var_09a', title: 'Sandstone / 600ml', sku: 'LUM-CPO-SND', price: 68.0, compareAtPrice: 78.0, inventoryQty: 28, available: true }],
        matchedProducts: [{ id: 'match_09', competitorId: 'comp_nordik_04', competitorName: 'Nordik Living Studio', url: 'https://nordiklivingstudio.eu/products/matte-ceramic-dripper', title: 'Matte Ceramic Coffee Dripper Set', rawPrice: 64.0, rawCurrency: 'EUR', score: 0.93, method: 'VECTOR_TITLE' }],
        createdAt: daysAgoIso(25, 0),
      },
      {
        id: 'prod_10',
        storeId: 'store_lumina_02',
        storeName: 'Lumina Home Studio',
        title: 'Cordless Brass Architectural Table Lamp',
        handle: 'cordless-brass-architectural-lamp',
        brand: 'Lumina Home Studio',
        vendor: 'Lumina Home Studio',
        productType: 'Lighting',
        currency: 'EUR',
        variants: [{ id: 'var_10a', title: 'Brushed Brass', sku: 'LUM-LMP-BRS', price: 145.0, compareAtPrice: 165.0, inventoryQty: 8, available: true }],
        matchedProducts: [{ id: 'match_10', competitorId: 'comp_atelier_05', competitorName: 'Atelier Minimal', url: 'https://atelierminimal.co.uk/products/portable-brass-desk-lamp', title: 'Portable Brass Desk Lamp', rawPrice: 132.0, rawCurrency: 'GBP', score: 0.91, method: 'SEMANTIC_SKU' }],
        createdAt: daysAgoIso(22, 0),
      },
      {
        id: 'prod_11',
        storeId: 'store_lumina_02',
        storeName: 'Lumina Home Studio',
        title: 'Belgian Washed Linen Duvet Cover',
        handle: 'belgian-washed-linen-duvet-cover',
        brand: 'Lumina Home Studio',
        vendor: 'Lumina Home Studio',
        productType: 'Bedding',
        currency: 'EUR',
        variants: [{ id: 'var_11a', title: 'Oatmeal / Queen', sku: 'LUM-LND-OAT', price: 189.0, compareAtPrice: null, inventoryQty: 34, available: true }],
        matchedProducts: [{ id: 'match_11', competitorId: 'comp_nordik_04', competitorName: 'Nordik Living Studio', url: 'https://nordiklivingstudio.eu/products/pure-linen-duvet-queen', title: 'Pure Linen Duvet Set Queen', rawPrice: 205.0, rawCurrency: 'EUR', score: 0.90, method: 'VECTOR_TITLE' }],
        createdAt: daysAgoIso(19, 0),
      },
      {
        id: 'prod_12',
        storeId: 'store_lumina_02',
        storeName: 'Lumina Home Studio',
        title: 'Solid Oak Floating Wall Shelf (90cm)',
        handle: 'solid-oak-floating-wall-shelf',
        brand: 'Lumina Home Studio',
        vendor: 'Lumina Home Studio',
        productType: 'Storage',
        currency: 'EUR',
        variants: [{ id: 'var_12a', title: 'Natural Oak / 90cm', sku: 'LUM-SHF-090', price: 92.0, compareAtPrice: 105.0, inventoryQty: 12, available: true }],
        matchedProducts: [{ id: 'match_12', competitorId: 'comp_atelier_05', competitorName: 'Atelier Minimal', url: 'https://atelierminimal.co.uk/products/minimal-oak-ledge-90', title: 'Minimal Oak Wall Ledge 90cm', rawPrice: 74.0, rawCurrency: 'GBP', score: 0.87, method: 'VECTOR_TITLE' }],
        createdAt: daysAgoIso(16, 0),
      },
      {
        id: 'prod_13',
        storeId: 'store_lumina_02',
        storeName: 'Lumina Home Studio',
        title: 'Hand-Poured Cedar & Vetiver Diffuser',
        handle: 'cedar-vetiver-reed-diffuser',
        brand: 'Lumina Home Studio',
        vendor: 'Lumina Home Studio',
        productType: 'Home Fragrance',
        currency: 'EUR',
        variants: [{ id: 'var_13a', title: 'Amber Glass / 200ml', sku: 'LUM-DFR-200', price: 44.0, compareAtPrice: null, inventoryQty: 51, available: true }],
        matchedProducts: [],
        createdAt: daysAgoIso(12, 0),
      },
      {
        id: 'prod_14',
        storeId: 'store_lumina_02',
        storeName: 'Lumina Home Studio',
        title: 'Fluted Smoked Glass Carafe & Tumblers',
        handle: 'fluted-smoked-glass-carafe-set',
        brand: 'Lumina Home Studio',
        vendor: 'Lumina Home Studio',
        productType: 'Glassware',
        currency: 'EUR',
        variants: [{ id: 'var_14a', title: 'Smoked Charcoal / 5pc', sku: 'LUM-GLS-SMK', price: 58.0, compareAtPrice: 68.0, inventoryQty: 23, available: true }],
        matchedProducts: [],
        createdAt: daysAgoIso(7, 0),
      },
    ],
    competitorProducts: [
      // Nordic Trail Supply (USD)
      { id: 'cprod_01', storeId: 'store_apex_01', competitorId: 'comp_nordic_01', competitorName: 'Nordic Trail Supply', title: 'Ultralight Carbon Trekking Poles', handle: 'ultralight-carbon-poles', vendor: 'Nordic Trail', productType: 'Hiking Equipment', price: 114.0, compareAtPrice: 139.0, currency: 'USD', available: true, url: 'https://nordictrailsupply.com/products/ultralight-carbon-poles', options: [{ name: 'Color', values: ['Carbon Black', 'Glacier Blue'] }], lastSeenAt: daysAgoIso(0, 1) },
      { id: 'cprod_02', storeId: 'store_apex_01', competitorId: 'comp_nordic_01', competitorName: 'Nordic Trail Supply', title: 'Nordic Merino 240g Crew', handle: 'nordic-merino-240-crew', vendor: 'Nordic Trail', productType: 'Apparel', price: 95.0, compareAtPrice: 110.0, currency: 'USD', available: true, url: 'https://nordictrailsupply.com/products/nordic-merino-240-crew', options: [{ name: 'Color', values: ['Charcoal', 'Pine'] }], lastSeenAt: daysAgoIso(0, 1) },
      { id: 'cprod_07', storeId: 'store_apex_01', competitorId: 'comp_nordic_01', competitorName: 'Nordic Trail Supply', title: 'Glacier Ridge Gaiters', handle: 'glacier-ridge-gaiters', vendor: 'Nordic Trail', productType: 'Hiking Equipment', price: 38.0, compareAtPrice: 45.0, currency: 'USD', available: true, url: 'https://nordictrailsupply.com/products/glacier-ridge-gaiters', options: [{ name: 'Size', values: ['S/M', 'L/XL'] }], lastSeenAt: daysAgoIso(0, 1) },
      { id: 'cprod_08', storeId: 'store_apex_01', competitorId: 'comp_nordic_01', competitorName: 'Nordic Trail Supply', title: 'Fjord Insulated Camp Mug 14oz', handle: 'fjord-insulated-mug', vendor: 'Nordic Trail', productType: 'Hydration', price: 28.0, compareAtPrice: null, currency: 'USD', available: true, url: 'https://nordictrailsupply.com/products/fjord-insulated-mug', options: [{ name: 'Color', values: ['Slate', 'Forest'] }], lastSeenAt: daysAgoIso(0, 2) },
      // Summit Peak Outfitters (USD)
      { id: 'cprod_03', storeId: 'store_apex_01', competitorId: 'comp_summit_02', competitorName: 'Summit Peak Outfitters', title: 'Summit Vacuum Flask 32oz', handle: 'summit-vacuum-flask-32oz', vendor: 'Summit Peak', productType: 'Hydration', price: 42.0, compareAtPrice: 49.0, currency: 'USD', available: true, url: 'https://summitpeakoutfitters.com/products/summit-vacuum-flask-32oz', options: [{ name: 'Color', values: ['Brushed Steel', 'Matte Olive'] }], lastSeenAt: daysAgoIso(0, 2) },
      { id: 'cprod_04', storeId: 'store_apex_01', competitorId: 'comp_summit_02', competitorName: 'Summit Peak Outfitters', title: 'Alpine Dome 2P Ultralight Tent', handle: 'alpine-dome-2p-tent', vendor: 'Summit Peak', productType: 'Shelters', price: 339.0, compareAtPrice: 379.0, currency: 'USD', available: false, url: 'https://summitpeakoutfitters.com/products/alpine-dome-2p-tent', options: [{ name: 'Color', values: ['Sandstone'] }], lastSeenAt: daysAgoIso(0, 2) },
      { id: 'cprod_09', storeId: 'store_apex_01', competitorId: 'comp_summit_02', competitorName: 'Summit Peak Outfitters', title: 'Basecamp Titanium Stove', handle: 'basecamp-titanium-stove', vendor: 'Summit Peak', productType: 'Camp Kitchen', price: 64.0, compareAtPrice: 74.0, currency: 'USD', available: true, url: 'https://summitpeakoutfitters.com/products/basecamp-titanium-stove', options: [], lastSeenAt: daysAgoIso(0, 3) },
      // Urban Carry Lab (USD)
      { id: 'cprod_05', storeId: 'store_apex_01', competitorId: 'comp_urban_03', competitorName: 'Urban Carry Lab', title: 'Weatherproof Transit Pack 35L', handle: 'weatherproof-transit-pack-35l', vendor: 'Urban Carry', productType: 'Packs & Bags', price: 179.0, compareAtPrice: 199.0, currency: 'USD', available: true, url: 'https://urbancarrylab.com/products/weatherproof-transit-pack-35l', options: [{ name: 'Color', values: ['Stealth Black', 'Ash'] }], lastSeenAt: daysAgoIso(0, 3) },
      { id: 'cprod_06', storeId: 'store_apex_01', competitorId: 'comp_urban_03', competitorName: 'Urban Carry Lab', title: 'Mod Tech Organizer Pouch', handle: 'mod-tech-organizer', vendor: 'Urban Carry', productType: 'Accessories', price: 49.0, compareAtPrice: 58.0, currency: 'USD', available: true, url: 'https://urbancarrylab.com/products/mod-tech-organizer', options: [{ name: 'Color', values: ['Black'] }], lastSeenAt: daysAgoIso(0, 3) },
      { id: 'cprod_10', storeId: 'store_apex_01', competitorId: 'comp_urban_03', competitorName: 'Urban Carry Lab', title: 'Dyneema Day Sling 6L', handle: 'dyneema-day-sling-6l', vendor: 'Urban Carry', productType: 'Packs & Bags', price: 98.0, compareAtPrice: 115.0, currency: 'USD', available: true, url: 'https://urbancarrylab.com/products/dyneema-day-sling-6l', options: [{ name: 'Color', values: ['Charcoal'] }], lastSeenAt: daysAgoIso(0, 4) },
      // Nordik Living Studio (EUR)
      { id: 'cprod_11', storeId: 'store_lumina_02', competitorId: 'comp_nordik_04', competitorName: 'Nordik Living Studio', title: 'Matte Ceramic Coffee Dripper Set', handle: 'matte-ceramic-dripper', vendor: 'Nordik Living', productType: 'Kitchenware', price: 64.0, compareAtPrice: 72.0, currency: 'EUR', available: true, url: 'https://nordiklivingstudio.eu/products/matte-ceramic-dripper', options: [{ name: 'Color', values: ['Chalk', 'Sand'] }], lastSeenAt: daysAgoIso(0, 1) },
      { id: 'cprod_12', storeId: 'store_lumina_02', competitorId: 'comp_nordik_04', competitorName: 'Nordik Living Studio', title: 'Pure Linen Duvet Set Queen', handle: 'pure-linen-duvet-queen', vendor: 'Nordik Living', productType: 'Bedding', price: 205.0, compareAtPrice: 230.0, currency: 'EUR', available: true, url: 'https://nordiklivingstudio.eu/products/pure-linen-duvet-queen', options: [{ name: 'Color', values: ['Oat', 'Sage'] }], lastSeenAt: daysAgoIso(0, 1) },
      { id: 'cprod_13', storeId: 'store_lumina_02', competitorId: 'comp_nordik_04', competitorName: 'Nordik Living Studio', title: 'Stoneware Serving Platter 34cm', handle: 'stoneware-serving-platter', vendor: 'Nordik Living', productType: 'Kitchenware', price: 48.0, compareAtPrice: null, currency: 'EUR', available: true, url: 'https://nordiklivingstudio.eu/products/stoneware-serving-platter', options: [], lastSeenAt: daysAgoIso(0, 2) },
      // Atelier Minimal (GBP)
      { id: 'cprod_14', storeId: 'store_lumina_02', competitorId: 'comp_atelier_05', competitorName: 'Atelier Minimal', title: 'Portable Brass Desk Lamp', handle: 'portable-brass-desk-lamp', vendor: 'Atelier Minimal', productType: 'Lighting', price: 132.0, compareAtPrice: 149.0, currency: 'GBP', available: true, url: 'https://atelierminimal.co.uk/products/portable-brass-desk-lamp', options: [{ name: 'Finish', values: ['Brushed Brass'] }], lastSeenAt: daysAgoIso(0, 2) },
      { id: 'cprod_15', storeId: 'store_lumina_02', competitorId: 'comp_atelier_05', competitorName: 'Atelier Minimal', title: 'Minimal Oak Wall Ledge 90cm', handle: 'minimal-oak-ledge-90', vendor: 'Atelier Minimal', productType: 'Storage', price: 74.0, compareAtPrice: 85.0, currency: 'GBP', available: true, url: 'https://atelierminimal.co.uk/products/minimal-oak-ledge-90', options: [{ name: 'Length', values: ['90cm', '120cm'] }], lastSeenAt: daysAgoIso(0, 2) },
    ],
    changes: [
      {
        id: 'chg_01',
        storeId: 'store_apex_01',
        competitorId: 'comp_nordic_01',
        competitor: { id: 'comp_nordic_01', name: 'Nordic Trail Supply', baseUrl: 'https://nordictrailsupply.com', currency: 'USD' },
        type: 'PRICE_DROP',
        severity: 'HIGH',
        beforeValue: '$134.00',
        afterValue: '$114.00',
        currency: 'USD',
        currencySymbol: '$',
        beforeCurrency: 'USD',
        afterCurrency: 'USD',
        beforeCurrencySymbol: '$',
        afterCurrencySymbol: '$',
        isComparisonAvailable: true,
        isCurrencyAvailable: true,
        detectedAt: daysAgoIso(0, 4),
        evidence: { currency: 'USD', productTitle: 'Ultralight Carbon Trekking Poles', productUrl: 'https://nordictrailsupply.com/products/ultralight-carbon-poles', deltas: [{ title: 'Ultralight Carbon Trekking Poles', before: '$134.00', after: '$114.00', change: '-14.9%', currency: 'USD' }] },
      },
      {
        id: 'chg_02',
        storeId: 'store_apex_01',
        competitorId: 'comp_summit_02',
        competitor: { id: 'comp_summit_02', name: 'Summit Peak Outfitters', baseUrl: 'https://summitpeakoutfitters.com', currency: 'USD' },
        type: 'OUT_OF_STOCK',
        severity: 'MEDIUM',
        beforeValue: 'In Stock',
        afterValue: 'Sold Out',
        currency: 'USD',
        currencySymbol: '$',
        beforeCurrency: 'USD',
        afterCurrency: 'USD',
        beforeCurrencySymbol: '$',
        afterCurrencySymbol: '$',
        isComparisonAvailable: true,
        isCurrencyAvailable: true,
        detectedAt: daysAgoIso(1, 2),
        evidence: { currency: 'USD', productTitle: 'Alpine Dome 2P Ultralight Tent', productUrl: 'https://summitpeakoutfitters.com/products/alpine-dome-2p-tent', deltas: [{ title: 'Alpine Dome 2P Ultralight Tent', before: 'In Stock', after: 'Sold Out', change: 'Stockout', currency: 'USD' }] },
      },
      {
        id: 'chg_03',
        storeId: 'store_apex_01',
        competitorId: 'comp_urban_03',
        competitor: { id: 'comp_urban_03', name: 'Urban Carry Lab', baseUrl: 'https://urbancarrylab.com', currency: 'USD' },
        type: 'PRICE_DROP',
        severity: 'MEDIUM',
        beforeValue: '$58.00',
        afterValue: '$49.00',
        currency: 'USD',
        currencySymbol: '$',
        beforeCurrency: 'USD',
        afterCurrency: 'USD',
        beforeCurrencySymbol: '$',
        afterCurrencySymbol: '$',
        isComparisonAvailable: true,
        isCurrencyAvailable: true,
        detectedAt: daysAgoIso(2, 6),
        evidence: { currency: 'USD', productTitle: 'Mod Tech Organizer Pouch', productUrl: 'https://urbancarrylab.com/products/mod-tech-organizer', deltas: [{ title: 'Mod Tech Organizer Pouch', before: '$58.00', after: '$49.00', change: '-15.5%', currency: 'USD' }] },
      },
      {
        id: 'chg_04',
        storeId: 'store_apex_01',
        competitorId: 'comp_nordic_01',
        competitor: { id: 'comp_nordic_01', name: 'Nordic Trail Supply', baseUrl: 'https://nordictrailsupply.com', currency: 'USD' },
        type: 'PRICE_INCREASE',
        severity: 'LOW',
        beforeValue: '$89.00',
        afterValue: '$95.00',
        currency: 'USD',
        currencySymbol: '$',
        beforeCurrency: 'USD',
        afterCurrency: 'USD',
        beforeCurrencySymbol: '$',
        afterCurrencySymbol: '$',
        isComparisonAvailable: true,
        isCurrencyAvailable: true,
        detectedAt: daysAgoIso(4, 1),
        evidence: { currency: 'USD', productTitle: 'Nordic Merino 240g Crew', productUrl: 'https://nordictrailsupply.com/products/nordic-merino-240-crew', deltas: [{ title: 'Nordic Merino 240g Crew', before: '$89.00', after: '$95.00', change: '+6.7%', currency: 'USD' }] },
      },
      {
        id: 'chg_05',
        storeId: 'store_lumina_02',
        competitorId: 'comp_nordik_04',
        competitor: { id: 'comp_nordik_04', name: 'Nordik Living Studio', baseUrl: 'https://nordiklivingstudio.eu', currency: 'EUR' },
        type: 'PRICE_DROP',
        severity: 'MEDIUM',
        beforeValue: '€72.00',
        afterValue: '€64.00',
        currency: 'EUR',
        currencySymbol: '€',
        beforeCurrency: 'EUR',
        afterCurrency: 'EUR',
        beforeCurrencySymbol: '€',
        afterCurrencySymbol: '€',
        isComparisonAvailable: true,
        isCurrencyAvailable: true,
        detectedAt: daysAgoIso(1, 5),
        evidence: { currency: 'EUR', productTitle: 'Matte Ceramic Coffee Dripper Set', productUrl: 'https://nordiklivingstudio.eu/products/matte-ceramic-dripper', deltas: [{ title: 'Matte Ceramic Coffee Dripper Set', before: '€72.00', after: '€64.00', change: '-11.1%', currency: 'EUR' }] },
      },
      {
        id: 'chg_06',
        storeId: 'store_lumina_02',
        competitorId: 'comp_atelier_05',
        competitor: { id: 'comp_atelier_05', name: 'Atelier Minimal', baseUrl: 'https://atelierminimal.co.uk', currency: 'GBP' },
        type: 'PRICE_INCREASE',
        severity: 'LOW',
        beforeValue: '£122.00',
        afterValue: '£132.00',
        currency: 'GBP',
        currencySymbol: '£',
        beforeCurrency: 'GBP',
        afterCurrency: 'GBP',
        beforeCurrencySymbol: '£',
        afterCurrencySymbol: '£',
        isComparisonAvailable: true,
        isCurrencyAvailable: true,
        detectedAt: daysAgoIso(3, 2),
        evidence: { currency: 'GBP', productTitle: 'Portable Brass Desk Lamp', productUrl: 'https://atelierminimal.co.uk/products/portable-brass-desk-lamp', deltas: [{ title: 'Portable Brass Desk Lamp', before: '£122.00', after: '£132.00', change: '+8.2%', currency: 'GBP' }] },
      },
    ],
    storeChanges: [
      {
        id: 'schg_01',
        storeId: 'store_apex_01',
        type: 'PRICE_DROP',
        severity: 'LOW',
        beforeValue: '175.00',
        afterValue: '165.00',
        currency: 'USD',
        currencySymbol: '$',
        detectedAt: daysAgoIso(0, 6),
        evidence: { currency: 'USD', deltas: [{ title: 'All-Weather 35L Commuter Backpack', before: '175.00', after: '165.00', change: '-5.7%' }] },
        store: { id: 'store_apex_01', name: 'Apex Gear Co.', shopDomain: 'apex-gear-co.myshopify.com', currency: 'USD', currencySymbol: '$' },
      },
      {
        id: 'schg_02',
        storeId: 'store_apex_01',
        type: 'OUT_OF_STOCK',
        severity: 'HIGH',
        beforeValue: '6 units',
        afterValue: '0 units',
        currency: 'USD',
        currencySymbol: '$',
        detectedAt: daysAgoIso(1, 3),
        evidence: { currency: 'USD', deltas: [{ title: 'Down-Fill Expedition Sleeping Bag 15°F', before: '6', after: '0', change: 'Out of Stock' }] },
        store: { id: 'store_apex_01', name: 'Apex Gear Co.', shopDomain: 'apex-gear-co.myshopify.com', currency: 'USD', currencySymbol: '$' },
      },
      {
        id: 'schg_03',
        storeId: 'store_apex_01',
        type: 'NEW_PRODUCT',
        severity: 'LOW',
        beforeValue: '—',
        afterValue: '$215.00',
        currency: 'USD',
        currencySymbol: '$',
        detectedAt: daysAgoIso(2, 8),
        evidence: { currency: 'USD', deltas: [{ title: 'TrailBlaze Waterproof Shell Jacket', before: 'New', after: '215.00', change: 'Added to Catalog' }] },
        store: { id: 'store_apex_01', name: 'Apex Gear Co.', shopDomain: 'apex-gear-co.myshopify.com', currency: 'USD', currencySymbol: '$' },
      },
      {
        id: 'schg_04',
        storeId: 'store_lumina_02',
        type: 'PRICE_INCREASE',
        severity: 'MEDIUM',
        beforeValue: '175.00',
        afterValue: '189.00',
        currency: 'EUR',
        currencySymbol: '€',
        detectedAt: daysAgoIso(0, 10),
        evidence: { currency: 'EUR', deltas: [{ title: 'Belgian Washed Linen Duvet Cover', before: '175.00', after: '189.00', change: '+8.0%' }] },
        store: { id: 'store_lumina_02', name: 'Lumina Home Studio', shopDomain: 'lumina-home-studio.myshopify.com', currency: 'EUR', currencySymbol: '€' },
      },
      {
        id: 'schg_05',
        storeId: 'store_lumina_02',
        type: 'BACK_IN_STOCK',
        severity: 'LOW',
        beforeValue: '0 units',
        afterValue: '23 units',
        currency: 'EUR',
        currencySymbol: '€',
        detectedAt: daysAgoIso(1, 12),
        evidence: { currency: 'EUR', deltas: [{ title: 'Fluted Smoked Glass Carafe & Tumblers', before: '0', after: '23', change: 'Restocked (+23)' }] },
        store: { id: 'store_lumina_02', name: 'Lumina Home Studio', shopDomain: 'lumina-home-studio.myshopify.com', currency: 'EUR', currencySymbol: '€' },
      },
      {
        id: 'schg_06',
        storeId: 'store_lumina_02',
        type: 'PRICE_DROP',
        severity: 'LOW',
        beforeValue: '78.00',
        afterValue: '68.00',
        currency: 'EUR',
        currencySymbol: '€',
        detectedAt: daysAgoIso(3, 4),
        evidence: { currency: 'EUR', deltas: [{ title: 'Scandi Matte Ceramic Pour-Over Set', before: '78.00', after: '68.00', change: '-12.8%' }] },
        store: { id: 'store_lumina_02', name: 'Lumina Home Studio', shopDomain: 'lumina-home-studio.myshopify.com', currency: 'EUR', currencySymbol: '€' },
      },
    ],
    alerts: [
      { id: 'alert_01', storeId: 'store_apex_01', type: 'PRICE_UNDERCUT', severity: 'HIGH', title: 'Nordic Trail Supply undercut Alpine Carbon Trekking Poles by 11.6%', message: 'Nordic Trail Supply dropped Ultralight Carbon Trekking Poles to $114.00 vs your $129.00.', competitorName: 'Nordic Trail Supply', productTitle: 'Alpine Carbon Trekking Poles (Pair)', priceDeltaPct: -11.6, isRead: false, createdAt: daysAgoIso(0, 4) },
      { id: 'alert_02', storeId: 'store_apex_01', type: 'COMPETITOR_STOCKOUT', severity: 'MEDIUM', title: 'Summit Peak Outfitters went out of stock on Alpine Dome 2P Tent', message: 'Opportunity to capture demand on Ultralight 2-Person Storm Tent ($319.00). Note: your stock is low (5 units).', competitorName: 'Summit Peak Outfitters', productTitle: 'Ultralight 2-Person Storm Tent', priceDeltaPct: 5.9, isRead: false, createdAt: daysAgoIso(1, 2) },
      { id: 'alert_03', storeId: 'store_apex_01', type: 'PRICE_UNDERCUT', severity: 'MEDIUM', title: 'Urban Carry Lab discounted Mod Tech Organizer Pouch (-15.5%)', message: 'Competitor price moved from $58.00 to $49.00, now $5.00 below your Magnetic Quick-Release Tech Pouch.', competitorName: 'Urban Carry Lab', productTitle: 'Magnetic Quick-Release Tech Pouch', priceDeltaPct: -9.3, isRead: true, createdAt: daysAgoIso(2, 6) },
      { id: 'alert_04', storeId: 'store_lumina_02', type: 'PRICE_UNDERCUT', severity: 'HIGH', title: 'Nordik Living Studio cut Matte Ceramic Dripper to €64.00', message: 'Nordik Living Studio is now €4.00 below your Scandi Matte Ceramic Pour-Over Set (€68.00).', competitorName: 'Nordik Living Studio', productTitle: 'Scandi Matte Ceramic Pour-Over Set', priceDeltaPct: -5.9, isRead: false, createdAt: daysAgoIso(1, 5) },
    ],
    schedulerLogs: [
      { id: 'log_01', jobName: 'cron-crawl', status: 'SUCCESS', storesRun: 2, targetsRun: 14, runtimeMs: 2840, message: 'snapshots: 14, user changes: 2, changes: 3', createdAt: daysAgoIso(0, 1) },
      { id: 'log_02', jobName: 'daily-brief', status: 'SUCCESS', storesRun: 2, targetsRun: 2, runtimeMs: 1320, message: 'Generated AI Daily Growth Briefs for Apex Gear Co. & Lumina Home Studio', createdAt: daysAgoIso(0, 6) },
      { id: 'log_03', jobName: 'cron-crawl', status: 'SUCCESS', storesRun: 2, targetsRun: 14, runtimeMs: 2490, message: 'snapshots: 14, user changes: 1, changes: 2', createdAt: daysAgoIso(1, 1) },
    ],
    settingsByStore: {
      store_apex_01: { storeName: 'Apex Gear Co.', userName: 'Alex Rivera', userEmail: 'demo@merchmindz.app', currency: 'USD', crawlFrequency: '1h', emailAlertsEnabled: true, dailyBriefEnabled: true, alertThresholdPct: 5, plan: 'PRO', planName: 'Pro Plan', isLifetime: false, status: 'ACTIVE', isActive: true, isExpired: false, isReadOnly: false, daysRemaining: 28 },
      store_lumina_02: { storeName: 'Lumina Home Studio', userName: 'Alex Rivera', userEmail: 'demo@merchmindz.app', currency: 'EUR', crawlFrequency: '1h', emailAlertsEnabled: true, dailyBriefEnabled: true, alertThresholdPct: 5, plan: 'PRO', planName: 'Pro Plan', isLifetime: false, status: 'ACTIVE', isActive: true, isExpired: false, isReadOnly: false, daysRemaining: 28 },
    },
  };

  // ---------------------------------------------------------------------------
  // 5. Dynamic Product & Currency Formatters
  // ---------------------------------------------------------------------------
  function resolveActiveStoreId(params, headers) {
    const paramStore = params && params.get('storeId');
    if (paramStore) return paramStore;
    if (headers) {
      const h = (headers instanceof Headers) ? headers.get('x-store-id') : (headers['x-store-id'] || headers['X-Store-Id']);
      if (h) return h;
    }
    try {
      return localStorage.getItem('active_store_id') || 'store_apex_01';
    } catch (e) {
      return 'store_apex_01';
    }
  }

  function getStoreObj(storeId) {
    return state.stores.find((s) => s.id === storeId) || state.stores[0];
  }

  function formatMerchantProduct(p) {
    const storeObj = getStoreObj(p.storeId);
    const storeCur = (storeObj && storeObj.currency) || p.currency || 'USD';
    const storeSym = getCurrencySymbol(storeCur);
    const baseVariant = p.variants[0] || { price: 0, compareAtPrice: null, inventoryQty: 0, sku: '' };

    const convertedPrice = convertPrice(baseVariant.price, p.currency, storeCur);
    const convertedOldPrice = baseVariant.compareAtPrice != null ? convertPrice(baseVariant.compareAtPrice, p.currency, storeCur) : null;

    const mappedVariants = p.variants.map((v) => ({
      ...v,
      price: convertPrice(v.price, p.currency, storeCur),
      compareAtPrice: v.compareAtPrice != null ? convertPrice(v.compareAtPrice, p.currency, storeCur) : null,
    }));

    const mappedMatches = (p.matchedProducts || []).map((m) => {
      const comp = state.competitors.find((c) => c.id === m.competitorId);
      const explicitCur = comp && comp.currency ? comp.currency : null;
      const effectiveCur = explicitCur || m.rawCurrency;
      const isConverted = Boolean(explicitCur && explicitCur !== m.rawCurrency);
      const effectivePrice = isConverted ? convertPrice(m.rawPrice, m.rawCurrency, effectiveCur) : m.rawPrice;
      return {
        ...m,
        price: effectivePrice,
        rawPrice: m.rawPrice,
        currency: effectiveCur,
        currencySymbol: getCurrencySymbol(effectiveCur),
        rawCurrency: m.rawCurrency,
        rawCurrencySymbol: getCurrencySymbol(m.rawCurrency),
        isConverted: isConverted,
        conversionAvailable: true,
        matchStatus: 'MATCH',
      };
    });

    const uniqueBrands = Array.from(new Set(mappedMatches.map((m) => m.competitorName)));

    return {
      ...p,
      storeName: storeObj ? storeObj.name : p.storeName,
      currency: storeCur,
      currencySymbol: storeSym,
      price: convertedPrice,
      oldPrice: convertedOldPrice,
      sku: baseVariant.sku || '',
      status: baseVariant.inventoryQty > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
      url: 'https://' + (storeObj ? storeObj.shopDomain : 'apex-gear-co.myshopify.com') + '/products/' + p.handle,
      variants: mappedVariants,
      matchedBrands: uniqueBrands,
      matchedProducts: mappedMatches,
      competitiveStatus: mappedMatches.length > 0
        ? mappedMatches.length + ' competitor match' + (mappedMatches.length > 1 ? 'es' : '')
        : 'No competitor match found',
    };
  }

  function formatCompetitorProduct(cp) {
    const comp = state.competitors.find((c) => c.id === cp.competitorId);
    const explicitCur = comp && comp.currency ? comp.currency : null;
    const effectiveCur = explicitCur || cp.currency;
    const isConverted = Boolean(explicitCur && explicitCur !== cp.currency);
    const effectivePrice = isConverted ? convertPrice(cp.price, cp.currency, effectiveCur) : cp.price;
    const effectiveCompare = cp.compareAtPrice != null
      ? (isConverted ? convertPrice(cp.compareAtPrice, cp.currency, effectiveCur) : cp.compareAtPrice)
      : null;

    return {
      ...cp,
      price: effectivePrice,
      compareAtPrice: effectiveCompare,
      rawPrice: cp.price,
      currency: effectiveCur,
      currencySymbol: getCurrencySymbol(effectiveCur),
      rawCurrency: cp.currency,
      rawCurrencySymbol: getCurrencySymbol(cp.currency),
      isConverted: isConverted,
      conversionAvailable: true,
      imageUrl: '',
      colorSwatches: {},
    };
  }

  function buildAnalyticsSummary(storeId, competitorId) {
    const store = getStoreObj(storeId === 'all' ? 'store_apex_01' : storeId);
    const storeComps = state.competitors.filter((c) => c.storeId === store.id);
    const selectedComp = storeComps.find((c) => c.id === competitorId) || storeComps[0];
    const storeProducts = state.merchantProducts.filter((p) => p.storeId === store.id).map(formatMerchantProduct);
    const matchedProds = storeProducts.filter((p) => p.matchedProducts.length > 0);

    let cheaperCount = 0;
    let expensiveCount = 0;
    let equalCount = 0;
    const diffs = [];

    const variantPosition = matchedProds.map((p) => {
      const m = p.matchedProducts[0];
      const compPriceInStoreCur = convertPrice(m.price, m.currency, store.currency);
      const diff = Number((p.price - compPriceInStoreCur).toFixed(2));
      diffs.push(diff);
      if (diff < -0.01) cheaperCount++;
      else if (diff > 0.01) expensiveCount++;
      else equalCount++;
      return {
        productId: p.id,
        title: p.title,
        sku: p.sku,
        merchantPrice: p.price,
        competitorName: m.competitorName,
        competitorTitle: m.title,
        competitorPrice: compPriceInStoreCur,
        priceDiff: diff,
        priceDiffPct: compPriceInStoreCur ? Number(((diff / compPriceInStoreCur) * 100).toFixed(1)) : 0,
        status: diff < -0.01 ? 'CHEAPER' : diff > 0.01 ? 'MORE_EXPENSIVE' : 'EQUAL',
      };
    });

    const evalCount = matchedProds.length || 1;
    const avgGap = diffs.length ? Number((diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(2)) : 0;
    const sortedDiffs = diffs.slice().sort((a, b) => a - b);
    const medianGap = sortedDiffs.length ? sortedDiffs[Math.floor(sortedDiffs.length / 2)] : 0;

    const timeSeries = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      timeSeries.push({
        date: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        priceDrops: (i % 3 === 0) ? 2 : (i % 2),
        priceIncreases: (i % 4 === 0) ? 1 : 0,
        stockouts: (i === 1) ? 1 : 0,
        totalChanges: ((i % 3 === 0) ? 2 : (i % 2)) + ((i % 4 === 0) ? 1 : 0) + (i === 1 ? 1 : 0),
      });
    }

    return {
      stores: state.stores,
      selectedStore: store,
      matchedCompetitors: storeComps.map((c) => ({ id: c.id, name: c.name, matchedCount: 2 })),
      selectedCompetitor: selectedComp ? {
        id: selectedComp.id,
        name: selectedComp.name,
        matchedCount: 2,
        currency: selectedComp.currency || selectedComp.detectedCurrency,
        currencySymbol: getCurrencySymbol(selectedComp.currency || selectedComp.detectedCurrency),
        originalCurrency: selectedComp.detectedCurrency,
        originalCurrencySymbol: getCurrencySymbol(selectedComp.detectedCurrency),
        explicitCurrency: selectedComp.currency,
        isCurrencyCompatible: true,
        currencyMismatchMessage: null,
      } : null,
      marketPosition: {
        catalogSize: storeProducts.length,
        matchedProducts: matchedProds.length,
        competitiveCoverage: Math.round((matchedProds.length / (storeProducts.length || 1)) * 100),
      },
      pricePosition: {
        isAvailable: true,
        currencyMismatchMessage: null,
        merchantCheaperPct: Math.round((cheaperCount / evalCount) * 100),
        competitorCheaperPct: Math.round((expensiveCount / evalCount) * 100),
        equalPricePct: Math.round((equalCount / evalCount) * 100),
        medianPriceGap: medianGap,
        avgPriceGap: avgGap,
        evaluatedCount: matchedProds.length,
      },
      competitiveAdvantage: {
        isAvailable: true,
        currencyMismatchMessage: null,
        priceAdvantageCount: cheaperCount,
        competitiveLossCount: expensiveCount,
        equalCount: equalCount,
        netPriceAdvantage: cheaperCount - expensiveCount,
      },
      recentActivity: {
        priceShifts30d: state.changes.filter((c) => c.storeId === store.id).length,
        newlyCheaperCount: cheaperCount,
        newlyMoreExpensiveCount: expensiveCount,
      },
      movementHistory: { daysAvailable: 14, hasEvents: true, timeSeries },
      competitorBreakdown: storeComps.map((c) => ({
        id: c.id,
        name: c.name,
        matchedCount: 2,
        cheaperCount: 1,
        moreExpensiveCount: 1,
        avgPriceDiffPct: c.id === 'comp_nordic_01' ? 2.1 : -4.2,
      })),
      variantPosition,
    };
  }

  function buildBriefForStore(storeId) {
    const store = getStoreObj(storeId === 'all' ? 'store_apex_01' : storeId);
    if (store.id === 'store_lumina_02') {
      return [
        '### Executive Summary — Lumina Home Studio (€)',
        'Monitoring **2 European competitors** across **9 tracked home-goods SKUs**. You lead on **Belgian Washed Linen Duvet Cover** (`€189 vs €205`), while **Nordik Living Studio** dropped ceramic pour-over pricing by **11.1%**.',
        '',
        '### Top Priority Actions',
        '- **Hold Margin on Lighting:** *Atelier Minimal* raised its brass lamp to `£132` (`~€153.60`), making your **Cordless Brass Architectural Table Lamp** (`€145.00`) €8.60 cheaper — reorder soon (**8 units** left).',
        '- **Match Kitchenware Promo:** Counter *Nordik Living Studio* (`€64.00`) with a free filter pack bundle on **Scandi Matte Ceramic Pour-Over Set** (`€68.00`).',
      ].join('\n');
    }
    return [
      '### Executive Summary — Apex Gear Co. ($)',
      'Over the last 24 hours, **3 competitor price & stock shifts** were detected across **15 tracked competitor SKUs**. Your catalog remains price-competitive on **50% of matched items**, with immediate margin opportunities on shelters and backpacks.',
      '',
      '### Top Priority Actions',
      '- **Defend Hiking Category:** **Nordic Trail Supply** cut *Ultralight Carbon Trekking Poles* by **14.9%** (`$134.00 → $114.00`). Consider a **$119.00** trail-basket bundle.',
      '- **Capitalize on Competitor Stockout:** **Summit Peak Outfitters** is **Sold Out** on *Alpine Dome 2P Ultralight Tent* (`$339.00`). Your *Ultralight 2-Person Storm Tent* (`$319.00`) can capture demand — reorder immediately (**5 units** remaining).',
    ].join('\n');
  }

  function buildRevenueLogs() {
    const logs = [];
    const baseRev = [4120, 4480, 3950, 4890, 5210, 5640, 4980, 5340, 5890, 6120, 5740, 6450, 6810, 7140];
    for (let i = 0; i < baseRev.length; i++) {
      const d = new Date(Date.now() - (baseRev.length - 1 - i) * 86400000);
      const rev = baseRev[i];
      const orders = Math.round(rev / 118);
      logs.push({ id: 'rev_' + i, date: d.toISOString().slice(0, 10), revenue: rev, ordersCount: orders, avgOrderValue: Number((rev / orders).toFixed(2)) });
    }
    return logs;
  }

  function jsonResponse(data, status) {
    return Promise.resolve(
      new Response(JSON.stringify(data), {
        status: status || 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
  }

  // ---------------------------------------------------------------------------
  // 6. Intercept window.fetch for all /api/* Calls
  // ---------------------------------------------------------------------------
  const originalFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;

  window.fetch = function (resource, init) {
    const rawUrl = typeof resource === 'string' ? resource : (resource && resource.url) || '';
    const method = ((init && init.method) || 'GET').toUpperCase();

    if (typeof rawUrl === 'string' && rawUrl.includes('/api/')) {
      let parsed;
      try {
        parsed = new URL(rawUrl, window.location.origin);
      } catch (e) {
        parsed = { pathname: rawUrl, searchParams: new URLSearchParams() };
      }

      const path = parsed.pathname;
      const params = parsed.searchParams;
      const activeStoreId = resolveActiveStoreId(params, init && init.headers);

      let body = {};
      if (init && typeof init.body === 'string') {
        try { body = JSON.parse(init.body); } catch (e) { body = {}; }
      }

      // Auth
      if (path === '/api/auth/login' || path === '/api/auth/signup') {
        try {
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('token', 'demo-portfolio-token');
        } catch (e) { }
        window.showDemoToast('Signed into MerchMindz Demo Workspace', 'success');
        return jsonResponse({ success: true, token: 'demo-portfolio-token', user: { email: body.email || 'demo@merchmindz.app', name: 'Alex Rivera' } });
      }
      if (path === '/api/auth/logout') {
        window.showDemoToast('Returning to showcase landing page.', 'info');
        return jsonResponse({ success: true });
      }
      if (path === '/api/auth/forgot-password' || path === '/api/auth/resend-otp' || path === '/api/auth/reset-password' || path === '/api/auth/verify-otp') {
        window.showDemoToast('Email verification simulated (Resend disabled in demo mode).', 'success');
        return jsonResponse({ success: true, simulated: true });
      }

      // Dashboard
      if (path === '/api/dashboard') {
        const storeComps = activeStoreId === 'all' ? state.competitors : state.competitors.filter((c) => c.storeId === activeStoreId);
        const storeProds = activeStoreId === 'all' ? state.merchantProducts : state.merchantProducts.filter((p) => p.storeId === activeStoreId);
        return jsonResponse({
          summary: {
            totalStores: state.stores.length,
            totalCompetitors: storeComps.length,
            totalSnapshots: 42,
            totalVariants: storeProds.length,
          },
          stores: state.stores,
          competitors: storeComps,
          latestBrief: { id: 'brief_today_01', summary: buildBriefForStore(activeStoreId), createdAt: daysAgoIso(0, 2), recommendations: [] },
        });
      }

      // Briefs
      if (path === '/api/briefs/today') {
        return jsonResponse({
          brief: buildBriefForStore(activeStoreId),
          id: 'brief_today_01',
          createdAt: daysAgoIso(0, 2),
          source: 'demo-cache',
          isReadOnly: false,
          dailyBriefRefreshesRemaining: 5,
          dailyBriefRefreshesLimit: 5,
          dailyBriefRefreshesUsed: 1,
          dailyAutoBriefRemaining: 1,
          dailyAutoBriefLimit: 1,
          dailyAutoBriefUsed: 1,
          plan: 'PRO',
        });
      }
      if (path === '/api/briefs/history') {
        return jsonResponse({
          briefs: [
            { id: 'brief_today_01', summary: buildBriefForStore(activeStoreId), createdAt: daysAgoIso(0, 2) },
            { id: 'brief_yday_02', summary: '### Yesterday Brief\n- **Nordic Trail Supply** added 3 seasonal trail accessories.\n- **Nordik Living Studio** held steady pricing across tableware.', createdAt: daysAgoIso(1, 6) },
          ],
        });
      }
      if (path === '/api/briefs/send') {
        window.showDemoToast('Daily Growth Brief email simulated to demo@merchmindz.app', 'success');
        return jsonResponse({ success: true, simulated: true });
      }
      if (path === '/api/ai-brief') {
        const b = buildBriefForStore(activeStoreId);
        return jsonResponse({ brief: b, strategyBrief: b, createdAt: daysAgoIso(0, 3), isReadOnly: false, plan: 'PRO' });
      }

      // Alerts & Changes
      if (path === '/api/alerts') {
        const alerts = activeStoreId === 'all' ? state.alerts : state.alerts.filter((a) => a.storeId === activeStoreId);
        return jsonResponse({ alerts });
      }
      if (path === '/api/changes') {
        let filtered = state.changes.slice();
        if (activeStoreId && activeStoreId !== 'all') {
          filtered = filtered.filter((c) => c.storeId === activeStoreId);
        }
        const typeFilter = params.get('type');
        const compFilter = params.get('competitorId');
        const q = (params.get('search') || '').trim().toLowerCase();
        if (typeFilter && typeFilter !== 'all' && typeFilter !== 'ALL') filtered = filtered.filter((c) => c.type === typeFilter);
        if (compFilter && compFilter !== 'all' && compFilter !== 'ALL') filtered = filtered.filter((c) => c.competitorId === compFilter);
        if (q) {
          filtered = filtered.filter((c) =>
            c.competitor.name.toLowerCase().includes(q) ||
            (c.evidence.productTitle || '').toLowerCase().includes(q)
          );
        }
        return jsonResponse(filtered);
      }
      if (path === '/api/store-changes') {
        let filtered = state.storeChanges.slice();
        const reqStore = params.get('storeId');
        const reqType = params.get('type');
        const q = (params.get('search') || '').trim().toLowerCase();
        if (reqStore && reqStore !== 'all') {
          filtered = filtered.filter((e) => e.storeId === reqStore);
        }
        if (reqType && reqType !== 'all' && reqType !== 'ALL') {
          filtered = filtered.filter((e) => e.type === reqType);
        }
        if (q) {
          filtered = filtered.filter((e) =>
            (e.store.name || '').toLowerCase().includes(q) ||
            e.type.toLowerCase().includes(q) ||
            (e.evidence.deltas || []).some((d) => (d.title || '').toLowerCase().includes(q))
          );
        }
        return jsonResponse({ events: filtered, stores: state.stores });
      }

      // Analytics
      if (path === '/api/analytics/summary') {
        return jsonResponse(buildAnalyticsSummary(activeStoreId, params.get('competitorId')));
      }
      if (path === '/api/analytics/actions') {
        return jsonResponse({ totalAccepted: 14, totalDismissed: 3, actionRate: 82 });
      }

      // Competitors (List, Create, Update Currency, Delete)
      if (path === '/api/competitors') {
        if (method === 'POST') {
          const targetStore = activeStoreId === 'all' ? 'store_apex_01' : activeStoreId;
          const storeObj = getStoreObj(targetStore);
          const name = body.name || 'New Demo Competitor';
          const created = {
            id: 'comp_' + Date.now(),
            storeId: targetStore,
            name: name,
            baseUrl: body.baseUrl || body.url || 'https://example-store.myshopify.com',
            currency: null,
            detectedCurrency: storeObj.currency,
            status: 'ACTIVE',
            crawlFrequency: body.crawlFrequency || '1h',
            productCount: 12,
            monitoredUrlsCount: 1,
            lastCrawledAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            _count: { monitoredUrls: 1, changeEvents: 0 },
            store: { shopDomain: storeObj.shopDomain },
          };
          state.competitors.unshift(created);
          window.showDemoToast('Added demo competitor: ' + name, 'success');
          return jsonResponse(created, 201);
        }
        const comps = activeStoreId === 'all' ? state.competitors : state.competitors.filter((c) => c.storeId === activeStoreId);
        return jsonResponse(comps);
      }
      if (path.startsWith('/api/competitors/products')) {
        const compFilter = params.get('competitor');
        const q = (params.get('search') || '').trim().toLowerCase();
        const page = Math.max(1, parseInt(params.get('page') || '1', 10));
        const limit = Math.max(1, parseInt(params.get('limit') || '50', 10));

        const scopedComps = activeStoreId === 'all' ? state.competitors : state.competitors.filter((c) => c.storeId === activeStoreId);
        let filtered = state.competitorProducts
          .filter((p) => activeStoreId === 'all' || p.storeId === activeStoreId)
          .map(formatCompetitorProduct);

        if (compFilter && compFilter !== 'All Competitors' && compFilter !== 'all') {
          filtered = filtered.filter((p) => p.competitorId === compFilter || p.competitorName.toLowerCase() === compFilter.toLowerCase());
        }
        if (q) {
          filtered = filtered.filter((p) =>
            p.title.toLowerCase().includes(q) ||
            p.competitorName.toLowerCase().includes(q) ||
            (p.productType || '').toLowerCase().includes(q)
          );
        }
        const totalProducts = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalProducts / limit));
        const paginated = filtered.slice((page - 1) * limit, page * limit);
        const totalAllStore = state.competitorProducts.filter((p) => activeStoreId === 'all' || p.storeId === activeStoreId).length;

        return jsonResponse({
          products: paginated,
          pagination: { page, limit, totalProducts, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 },
          competitors: scopedComps.map((c) => ({
            id: c.id,
            name: c.name,
            count: state.competitorProducts.filter((p) => p.competitorId === c.id).length,
          })),
          totalCatalogCount: totalAllStore,
        });
      }
      if (path.startsWith('/api/competitors/')) {
        const compId = path.split('/').pop();
        const found = state.competitors.find((c) => c.id === compId);
        if (method === 'PATCH' || method === 'PUT') {
          if (found) {
            found.currency = body.currency ? String(body.currency).toUpperCase() : null;
            window.showDemoToast(
              found.currency
                ? 'Currency converter active: ' + found.name + ' → ' + found.currency
                : 'Reset ' + found.name + ' to Auto (Snapshot: ' + found.detectedCurrency + ')',
              'success'
            );
          }
          return jsonResponse({ success: true, competitor: found });
        }
        if (method === 'DELETE') {
          state.competitors = state.competitors.filter((c) => c.id !== compId);
          window.showDemoToast('Removed competitor from demo workspace', 'info');
          return jsonResponse({ success: true });
        }
        return jsonResponse(found || state.competitors[0]);
      }

      // Product Analysis (/api/products)
      if (path === '/api/products') {
        const pageParam = params.get('page');
        const matchFilter = (params.get('matchFilter') || 'all').toLowerCase();
        const q = (params.get('search') || '').trim().toLowerCase();

        let scoped = state.merchantProducts
          .filter((p) => !activeStoreId || activeStoreId === 'all' || p.storeId === activeStoreId)
          .map(formatMerchantProduct);

        if (q) {
          scoped = scoped.filter((p) =>
            p.title.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.storeName.toLowerCase().includes(q) ||
            (p.productType || '').toLowerCase().includes(q) ||
            p.matchedBrands.some((b) => b.toLowerCase().includes(q))
          );
        }

        const totalProducts = scoped.length;
        const totalMatchedProducts = scoped.filter((p) => p.matchedProducts.length > 0).length;
        const totalUnmatchedProducts = totalProducts - totalMatchedProducts;

        let filtered = scoped;
        if (matchFilter === 'matched') filtered = scoped.filter((p) => p.matchedProducts.length > 0);
        else if (matchFilter === 'unmatched') filtered = scoped.filter((p) => p.matchedProducts.length === 0);

        if (!pageParam) return jsonResponse(filtered);
        const page = Math.max(1, parseInt(pageParam, 10));
        const limit = Math.max(1, parseInt(params.get('limit') || '50', 10));
        const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
        return jsonResponse({
          products: filtered.slice((page - 1) * limit, page * limit),
          pagination: {
            page,
            limit,
            totalProducts,
            totalMatchedProducts,
            totalUnmatchedProducts,
            activeTotal: filtered.length,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
          },
        });
      }

      // Store & Store Products
      if (path === '/api/store') {
        if (method === 'POST') {
          const cur = (body.currency || 'USD').toUpperCase();
          const newStore = {
            id: 'store_' + Date.now(),
            name: body.name || 'Demo Store',
            shopDomain: body.shopDomain || 'demo-store.myshopify.com',
            currency: cur,
            currencySymbol: getCurrencySymbol(cur),
            plan: 'PRO',
            productCount: 0,
            createdAt: new Date().toISOString(),
          };
          state.stores.push(newStore);
          window.showDemoToast('Connected demo store: ' + newStore.name, 'success');
          return jsonResponse(newStore, 201);
        }
        return jsonResponse(state.stores);
      }
      if (path === '/api/store/products') {
        const page = Math.max(1, parseInt(params.get('page') || '1', 10));
        const limit = Math.max(1, parseInt(params.get('limit') || '50', 10));
        const q = (params.get('search') || '').trim().toLowerCase();

        let filtered = state.merchantProducts
          .filter((p) => !activeStoreId || activeStoreId === 'all' || p.storeId === activeStoreId)
          .map(formatMerchantProduct);

        if (q) {
          filtered = filtered.filter((p) =>
            p.title.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            (p.productType || '').toLowerCase().includes(q)
          );
        }
        const totalPages = Math.max(1, Math.ceil(filtered.length / limit));
        return jsonResponse({
          products: filtered.slice((page - 1) * limit, page * limit),
          pagination: { page, limit, totalProducts: filtered.length, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 },
        });
      }
      if (path === '/api/store/inventory-safety') {
        const recs = [];
        state.merchantProducts
          .filter((p) => !activeStoreId || activeStoreId === 'all' || p.storeId === activeStoreId)
          .forEach((p) => {
            p.variants.forEach((v) => {
              if (v.inventoryQty <= 25) {
                recs.push({
                  variantTitle: p.title + ' — ' + v.sku,
                  currentStock: v.inventoryQty,
                  status: v.inventoryQty < 10 ? 'CRITICAL' : 'WARNING',
                  sku: v.sku,
                  productId: p.id,
                  productTitle: p.title,
                  productHandle: p.handle,
                  hasActiveCompetitorMatch: p.matchedProducts.length > 0,
                  matchCount: p.matchedProducts.length,
                  suggestedReorderQty: Math.max(50 - v.inventoryQty, 25),
                });
              }
            });
          });
        return jsonResponse({ recommendations: recs, total: recs.length });
      }
      if (path === '/api/store/revenue') {
        return jsonResponse(buildRevenueLogs());
      }
      if (path === '/api/store/match') {
        window.showDemoToast('Catalog matching simulated across all stores.', 'success');
        return jsonResponse({ success: true, matchedCount: 10 });
      }
      if (path === '/api/store/settings') {
        const targetStore = getStoreObj(activeStoreId === 'all' ? 'store_apex_01' : activeStoreId);
        const settings = state.settingsByStore[targetStore.id] || state.settingsByStore.store_apex_01;
        if (method === 'POST') {
          Object.assign(settings, body);
          if (body.currency) {
            const newCur = String(body.currency).toUpperCase();
            targetStore.currency = newCur;
            targetStore.currencySymbol = getCurrencySymbol(newCur);
            settings.currency = newCur;
          }
          window.showDemoToast('Saved settings for ' + targetStore.name + ' (' + targetStore.currency + ')', 'success');
        }
        return jsonResponse({ success: true, settings });
      }

      // Scheduler / Cron
      if (path === '/api/cron/logs') return jsonResponse(state.schedulerLogs);
      if (path === '/api/cron/crawl') {
        state.schedulerLogs.unshift({
          id: 'log_' + Date.now(),
          jobName: 'cron-crawl',
          status: 'SUCCESS',
          storesRun: state.stores.length,
          targetsRun: 14,
          runtimeMs: 1420,
          message: 'snapshots: 14, user changes: 1, changes: 2 (simulated demo run)',
          createdAt: new Date().toISOString(),
        });
        window.showDemoToast('Simulated competitor crawl finished (14 URLs scanned).', 'success');
        return jsonResponse({ success: true, snapshotsCreated: 14, changesDetected: 2 });
      }

      // Store Brain Chat
      if (path === '/api/chat') {
        const store = getStoreObj(activeStoreId === 'all' ? 'store_apex_01' : activeStoreId);
        const prompt = (body.prompt || (body.messages && body.messages[body.messages.length - 1] && body.messages[body.messages.length - 1].content) || '').toLowerCase();
        let reply = 'Live summary for **' + store.name + '** (' + store.currency + '):\n\n- **Apex Gear Co.:** *Nordic Trail Supply* undercut **Alpine Carbon Trekking Poles** (`$114` vs `$129`). *Summit Peak Outfitters* is sold out of **Alpine Dome 2P Tent**.\n- **Lumina Home Studio:** *Nordik Living Studio* cut **Matte Ceramic Dripper** to `€64` (`-11.1%`), while you lead on **Belgian Washed Linen Duvet Cover** (`€189` vs `€205`).';
        if (prompt.includes('stock') || prompt.includes('inventory')) {
          reply = '**Inventory Risk Alert:**\n- **Ultralight 2-Person Storm Tent:** `5 units` (CRITICAL)\n- **Alpine Carbon Trekking Poles:** `7 units` (CRITICAL)\n- **Cordless Brass Architectural Table Lamp:** `8 units` (CRITICAL)\n- **Solid Oak Floating Wall Shelf (90cm):** `12 units` (WARNING)';
        }
        return jsonResponse({ reply, source: 'demo-brain' });
      }

      // Subscription & Payments
      if (path === '/api/subscription/status') {
        const store = getStoreObj(activeStoreId === 'all' ? 'store_apex_01' : activeStoreId);
        return jsonResponse({
          storeId: store.id,
          shopDomain: store.shopDomain,
          plan: 'PRO',
          planName: 'Pro Plan (Demo)',
          status: 'ACTIVE',
          isActive: true,
          isExpired: false,
          isReadOnly: false,
          isLifetime: false,
          expiresAt: daysAgoIso(-28, 0),
          daysRemaining: 28,
          launchOfferActive: true,
          launchDaysRemaining: 14,
          limits: { maxStores: 5, maxCompetitors: 15, dailyAutoBrief: 3, dailyBriefRefreshes: 10, weeklyStrategyBriefs: 7, dailyChatMessages: 50 },
          usage: { storeCount: state.stores.length, competitorCount: state.competitors.length, dateKey: new Date().toISOString().slice(0, 10), weekKey: '2026-W52', dailyBriefAutoCount: 1, dailyBriefRefreshCount: 1, strategyBriefCount: 1, chatMessageCount: 2 },
          remaining: { stores: 3, competitors: 10, dailyAutoBrief: 2, dailyBriefRefreshes: 9, weeklyStrategyBriefs: 6, dailyChatMessages: 48 },
        });
      }
      if (path === '/api/plans/launch-status') return jsonResponse({ active: true, daysRemaining: 14 });
      if (path.startsWith('/api/payment/')) {
        window.showDemoToast('Checkout simulated in portfolio demo mode.', 'success');
        return jsonResponse({ success: true, simulated: true });
      }

      return jsonResponse({ success: true, demo: true });
    }

    if (originalFetch) return originalFetch(resource, init);
    return Promise.reject(new Error('Fetch unavailable'));
  };
})();
