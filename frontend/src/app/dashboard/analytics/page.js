"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";

const API_BASE = "";

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [selectedCompetitorId, setSelectedCompetitorId] = useState(null);
  const [storeDropdownOpen, setStoreDropdownOpen] = useState(false);
  const [competitorDropdownOpen, setCompetitorDropdownOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const activeRequestIdRef = useRef(0);

  // Fetch Store & Competitor-Scoped Analytics
  const fetchAnalytics = useCallback(async (storeId = null, competitorId = null) => {
    const currentRequestId = ++activeRequestIdRef.current;
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (storeId) params.append("storeId", storeId);
      if (competitorId) params.append("competitorId", competitorId);

      const url = params.toString()
        ? `${API_BASE}/api/analytics/summary?${params.toString()}`
        : `${API_BASE}/api/analytics/summary`;

      const res = await fetch(url, { credentials: "include" });

      // Discard stale responses from out-of-order asynchronous requests
      if (currentRequestId !== activeRequestIdRef.current) return;

      if (!res.ok) {
        let errorMsg = `Unable to load competitive analytics (${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson && errJson.error) errorMsg = errJson.error;
        } catch {
          // ignore parsing error
        }
        setError(errorMsg);
        setLoading(false);
        return;
      }

      const json = await res.json();
      if (currentRequestId !== activeRequestIdRef.current) return;

      setData(json);
      setError(null);
      if (json.selectedStore && (!selectedStoreId || json.selectedStore.id !== selectedStoreId)) {
        setSelectedStoreId(json.selectedStore.id);
      }
      if (json.selectedCompetitor) {
        setSelectedCompetitorId(json.selectedCompetitor.id);
      } else {
        setSelectedCompetitorId(null);
      }
    } catch (err) {
      if (currentRequestId === activeRequestIdRef.current) {
        console.error("Failed to fetch analytics:", err);
        setError(err.message || "Failed to load store competitive intelligence");
      }
    } finally {
      if (currentRequestId === activeRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [selectedStoreId]);

  useEffect(() => {
    fetchAnalytics();
    return () => {
      activeRequestIdRef.current += 1;
    };
  }, []);

  const handleSelectStore = (storeId) => {
    setStoreDropdownOpen(false);
    setHoveredIndex(null);
    if (storeId === selectedStoreId) return;
    setSelectedStoreId(storeId);
    setSelectedCompetitorId(null);
    if (typeof window !== "undefined" && typeof window.setActiveStoreId === "function") {
      window.setActiveStoreId(storeId);
    }
    fetchAnalytics(storeId, null);
  };

  const handleSelectCompetitor = (compId) => {
    setCompetitorDropdownOpen(false);
    setHoveredIndex(null);
    if (compId === selectedCompetitorId) return;
    setSelectedCompetitorId(compId);
    fetchAnalytics(selectedStoreId, compId);
  };

  const handleUpdateCompetitorCurrency = async (compId, newCurrency) => {
    if (!compId) return;
    try {
      const res = await fetch(`${API_BASE}/api/competitors/${compId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currency: newCurrency || null }),
      });
      if (res.ok) {
        fetchAnalytics(selectedStoreId, compId);
      }
    } catch (err) {
      console.error("Failed to update competitor currency:", err);
    }
  };

  const stores = data?.stores || [];
  const selectedStore = data?.selectedStore || null;
  const matchedCompetitors = data?.matchedCompetitors || [];
  const selectedCompetitor = data?.selectedCompetitor || null;
  const currencySymbol = (selectedStore?.currency && selectedStore.currency !== "UNKNOWN") ? (selectedStore?.currencySymbol || "") : "";

  const marketPosition = data?.marketPosition || { catalogSize: 0, matchedProducts: 0, competitiveCoverage: 0 };
  const pricePosition = data?.pricePosition || {
    merchantCheaperPct: 0,
    competitorCheaperPct: 0,
    equalPricePct: 0,
    medianPriceGap: 0,
    avgPriceGap: 0,
    evaluatedCount: 0,
  };
  const competitiveAdvantage = data?.competitiveAdvantage || {
    priceAdvantageCount: 0,
    competitiveLossCount: 0,
    equalCount: 0,
    netPriceAdvantage: 0,
  };
  const recentActivity = data?.recentActivity || {
    priceShifts30d: 0,
    newlyCheaperCount: 0,
    newlyMoreExpensiveCount: 0,
  };
  const movementHistory = data?.movementHistory || {
    daysAvailable: 30,
    hasEvents: false,
    timeSeries: [],
  };
  const competitorBreakdown = data?.competitorBreakdown || [];
  const variantPosition = data?.variantPosition || [];

  // 30-Day Movement Graph calculations
  const timeSeries = movementHistory?.timeSeries || [];
  const maxEvents = useMemo(() => {
    if (!timeSeries.length) return 10;
    const maxVal = Math.max(
      0,
      ...timeSeries.map((t) =>
        Math.max(
          Number(t?.competitorDrops) || 0,
          Number(t?.competitorIncreases) || 0,
          Number(t?.merchantChanges) || 0,
          Number(t?.totalEvents) || 0
        )
      )
    );
    return Math.max(maxVal, 5);
  }, [timeSeries]);

  const graphPad = { top: 20, right: 30, left: 45, bottom: 40 };
  const graphInnerW = 660 - graphPad.left - graphPad.right;
  const graphInnerH = 180 - graphPad.top - graphPad.bottom;
  const stepX = timeSeries.length > 1 ? graphInnerW / (timeSeries.length - 1) : 0;

  const getPtX = (idx) => graphPad.left + idx * stepX;
  const getPtY = (val) => {
    const num = Number(val) || 0;
    const safeMax = maxEvents > 0 ? maxEvents : 10;
    return graphPad.top + graphInnerH - (num / safeMax) * graphInnerH;
  };

  const dropsPath = timeSeries.map((d, i) => `${i === 0 ? "M" : "L"} ${getPtX(i)} ${getPtY(d?.competitorDrops)}`).join(" ");
  const increasesPath = timeSeries.map((d, i) => `${i === 0 ? "M" : "L"} ${getPtX(i)} ${getPtY(d?.competitorIncreases)}`).join(" ");
  const merchantPath = timeSeries.map((d, i) => `${i === 0 ? "M" : "L"} ${getPtX(i)} ${getPtY(d?.merchantChanges)}`).join(" ");

  return (
    <div className="space-y-8 max-w-6xl animate-fade-up">
      {/* Header & Single-Store Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-800">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Competitive Analytics</h1>
          <p className="text-zinc-400 text-sm mt-1">Real-time store-scoped competitive intelligence</p>
        </div>

        {/* Store Selector Dropdown */}
        {stores.length > 0 && (
          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Store:</span>
              <button
                type="button"
                onClick={() => setStoreDropdownOpen(!storeDropdownOpen)}
                className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-white font-semibold text-sm transition shadow-sm active:scale-[0.98]"
              >
                <span>{selectedStore?.name || "Select Store"}</span>
                <span className="text-zinc-400 text-xs">▼</span>
              </button>
            </div>

            {storeDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 border-b border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Select Store Scope
                </div>
                {stores.map((s) => {
                  const isCurrent = s.id === selectedStore?.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSelectStore(s.id)}
                      className={`w-full text-left px-3.5 py-2.5 text-sm flex items-center justify-between transition ${
                        isCurrent ? "bg-indigo-600/20 text-indigo-300 font-bold" : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                      }`}
                    >
                      <span className="truncate">{s.name}</span>
                      {isCurrent && <span className="text-xs text-indigo-400 font-mono">● Active</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {loading && !data ? (
        <div className="py-24 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-white rounded-full animate-spin mx-auto" />
          <p className="text-sm text-zinc-400">Loading store competitive intelligence...</p>
        </div>
      ) : error ? (
        <div className="bg-zinc-900 border border-red-900/50 rounded-xl p-8 text-center space-y-4 max-w-lg mx-auto my-12 shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Failed to Load Analytics</h3>
            <p className="text-sm text-zinc-400 mt-1">{error}</p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => fetchAnalytics(selectedStoreId, selectedCompetitorId)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-semibold rounded-lg shadow transition"
            >
              Retry
            </button>
          </div>
        </div>
      ) : !selectedStore ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center space-y-3">
          <p className="text-base text-zinc-300 font-medium">Connect a store to view competitive analytics.</p>
          <p className="text-xs text-zinc-500">Add a Shopify store connection to activate catalog matching and price tracking.</p>
        </div>
      ) : (
        <>
          {/* Matched Competitor Selector Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-zinc-900/90 border border-zinc-800 rounded-xl px-5 py-3.5 gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Matched Competitor:</span>
              {matchedCompetitors.length > 0 ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCompetitorDropdownOpen(!competitorDropdownOpen)}
                    className="flex items-center justify-between gap-3 px-3.5 py-1.5 rounded-lg bg-black border border-zinc-700 hover:border-zinc-500 text-white font-medium text-xs transition shadow-sm active:scale-[0.98]"
                  >
                    <span>{selectedCompetitor?.name || "Select Competitor"}</span>
                    {selectedCompetitor && (
                      <span className="text-[11px] text-indigo-400 font-mono font-semibold">({selectedCompetitor.matchedCount} matched)</span>
                    )}
                    <span className="text-zinc-400 text-[10px]">▼</span>
                  </button>

                  {competitorDropdownOpen && (
                    <div className="absolute left-0 mt-2 w-64 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl py-1.5 z-40 animate-in fade-in zoom-in-95">
                      <div className="px-3 py-1.5 border-b border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        Verified Matched Competitors
                      </div>
                      {matchedCompetitors.map((c) => {
                        const isCurrent = c.id === selectedCompetitor?.id;
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleSelectCompetitor(c.id)}
                            className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between transition ${
                              isCurrent ? "bg-indigo-600/20 text-indigo-300 font-bold" : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                            }`}
                          >
                            <span className="truncate">{c.name}</span>
                            <span className="text-[10px] text-zinc-500 font-mono">{c.matchedCount} items</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <span className="text-xs text-zinc-500 italic">No verified matched competitors yet</span>
              )}

              {selectedCompetitor && (
                <div className="flex items-center gap-1.5 pl-2 sm:border-l border-zinc-800">
                  <span className="text-xs text-zinc-400 font-semibold">Currency:</span>
                  <select
                    value={selectedCompetitor.explicitCurrency || ""}
                    onChange={(e) => handleUpdateCompetitorCurrency(selectedCompetitor.id, e.target.value)}
                    className="bg-black border border-zinc-700 hover:border-zinc-500 text-white rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="">Auto (Snapshot: {selectedCompetitor.originalCurrency || "Original"})</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="INR">INR (₹)</option>
                    <option value="CAD">CAD ($)</option>
                    <option value="AUD">AUD ($)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="text-xs text-zinc-500">
              {selectedCompetitor ? (
                <span>
                  Metrics scoped to <strong className="text-zinc-300">{selectedCompetitor.name}</strong> verified catalog matches
                </span>
              ) : (
                <span>No verified matched competitor selected</span>
              )}
            </div>
          </div>

          {/* 1. Market Position KPIs */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Market Position</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-2">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Catalog Size</p>
                <p className="text-3xl font-black text-white">{marketPosition.catalogSize?.toLocaleString()} <span className="text-sm font-normal text-zinc-500">products</span></p>
                <p className="text-xs text-zinc-500">Total active products in {selectedStore.name}</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-2">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Matched Products</p>
                <p className="text-3xl font-black text-white">{marketPosition.matchedProducts?.toLocaleString()} <span className="text-sm font-normal text-zinc-500">matched</span></p>
                <p className="text-xs text-zinc-500">
                  {selectedCompetitor ? `Verified matches vs ${selectedCompetitor.name}` : "Products linked to competitor counterparts"}
                </p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Competitive Coverage</p>
                  <span className="text-xs font-mono font-bold text-indigo-400">{marketPosition.competitiveCoverage}%</span>
                </div>
                <p className="text-3xl font-black text-indigo-400">{marketPosition.competitiveCoverage}%</p>
                <div className="w-full h-1.5 bg-black rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-700" style={{ width: `${Math.min(100, marketPosition.competitiveCoverage)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Price Position & Advantage Breakdown */}
          {pricePosition.isAvailable === false ? (
            <div className="bg-zinc-900 border border-amber-900/40 rounded-xl p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">Price Comparisons Unavailable</h3>
              <p className="text-sm text-zinc-400 max-w-lg mx-auto">
                {pricePosition.currencyMismatchMessage || "Price comparisons are unavailable because the store and competitor currencies do not match. Select a comparison currency to enable them."}
              </p>
              {selectedCompetitor && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateCompetitorCurrency(selectedCompetitor.id, selectedStore.currency)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow transition"
                  >
                    Compare in {selectedStore.currency} ({currencySymbol})
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Price Position */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Price Position</h3>
                  <span className="text-xs text-zinc-500 font-mono">{pricePosition.evaluatedCount} matched items evaluated</span>
                </div>

                {pricePosition.evaluatedCount > 0 ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="text-emerald-400 flex items-center gap-1.5">● You Cheaper ({pricePosition.merchantCheaperPct}%)</span>
                        <span className="text-red-400 flex items-center gap-1.5">● Competitor Cheaper ({pricePosition.competitorCheaperPct}%)</span>
                        <span className="text-zinc-400 flex items-center gap-1.5">● Equal ({pricePosition.equalPricePct}%)</span>
                      </div>
                      <div className="w-full h-3 bg-black rounded-full overflow-hidden flex">
                        <div style={{ width: `${pricePosition.merchantCheaperPct}%` }} className="h-full bg-emerald-500" title="You Cheaper" />
                        <div style={{ width: `${pricePosition.competitorCheaperPct}%` }} className="h-full bg-red-500" title="Competitor Cheaper" />
                        <div style={{ width: `${pricePosition.equalPricePct}%` }} className="h-full bg-zinc-600" title="Equal Price" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-800/80">
                      <div className="space-y-1">
                        <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Median Price Gap</p>
                        <p className={`text-xl font-bold font-mono ${pricePosition.medianPriceGap < 0 ? "text-emerald-400" : pricePosition.medianPriceGap > 0 ? "text-red-400" : "text-white"}`}>
                          {pricePosition.medianPriceGap > 0 ? `+${pricePosition.medianPriceGap}%` : `${pricePosition.medianPriceGap}%`}
                        </p>
                        <p className="text-[11px] text-zinc-500">Vs {selectedCompetitor?.name || "competitor"} price</p>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">Average Price Gap</p>
                        <p className={`text-xl font-bold font-mono ${pricePosition.avgPriceGap < 0 ? "text-emerald-400" : pricePosition.avgPriceGap > 0 ? "text-red-400" : "text-white"}`}>
                          {pricePosition.avgPriceGap > 0 ? `+${pricePosition.avgPriceGap}%` : `${pricePosition.avgPriceGap}%`}
                        </p>
                        <p className="text-[11px] text-zinc-500">Catalog-wide mean differential</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-sm text-zinc-500">
                    {selectedCompetitor
                      ? `No verified matched product prices available for ${selectedCompetitor.name}.`
                      : "No matched competitor selected."}
                  </div>
                )}
              </div>

              {/* Competitive Advantage */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">Competitive Advantage</h3>
                  <span className={`text-xs px-2.5 py-1 rounded-md font-semibold font-mono ${competitiveAdvantage.netPriceAdvantage >= 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"}`}>
                    Net Advantage: {competitiveAdvantage.netPriceAdvantage > 0 ? `+${competitiveAdvantage.netPriceAdvantage}` : competitiveAdvantage.netPriceAdvantage}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 pt-2">
                  <div className="bg-black border border-zinc-800 rounded-lg p-4 space-y-1 text-center">
                    <p className="text-xs text-zinc-500 font-semibold uppercase">Price Advantage</p>
                    <p className="text-2xl font-black text-emerald-400 font-mono">{competitiveAdvantage.priceAdvantageCount}</p>
                    <p className="text-[11px] text-zinc-500">Products cheaper</p>
                  </div>

                  <div className="bg-black border border-zinc-800 rounded-lg p-4 space-y-1 text-center">
                    <p className="text-xs text-zinc-500 font-semibold uppercase">Competitive Loss</p>
                    <p className="text-2xl font-black text-red-400 font-mono">{competitiveAdvantage.competitiveLossCount}</p>
                    <p className="text-[11px] text-zinc-500">Competitor cheaper</p>
                  </div>

                  <div className="bg-black border border-zinc-800 rounded-lg p-4 space-y-1 text-center">
                    <p className="text-xs text-zinc-500 font-semibold uppercase">Equal Price</p>
                    <p className="text-2xl font-black text-zinc-300 font-mono">{competitiveAdvantage.equalCount}</p>
                    <p className="text-[11px] text-zinc-500">Parity items</p>
                  </div>
                </div>

                <div className="pt-2 text-xs text-zinc-400 bg-zinc-950/60 p-3 rounded-lg border border-zinc-800">
                  💡 <span className="font-semibold text-zinc-200">Recommendation:</span>{" "}
                  {competitiveAdvantage.netPriceAdvantage >= 0
                    ? `Your store leads on ${competitiveAdvantage.priceAdvantageCount} products against ${selectedCompetitor?.name || "competitor"}. Monitor margin adjustments.`
                    : `${selectedCompetitor?.name || "Competitor"} holds price advantages on ${competitiveAdvantage.competitiveLossCount} items. Review top margin opportunities.`}
                </div>
              </div>
            </div>
          )}

          {/* 3. 30-Day Competitive Movement Graph */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">30-Day Competitive Movement</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Daily count of verified price-change events across matched products.
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Line height represents event count, not price amount. Scoped to {selectedCompetitor?.name || "competitor"} drops/increases & store-wide changes.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs shrink-0">
                <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> {selectedCompetitor?.name ? `${selectedCompetitor.name} Drops` : "Competitor Drops"}
                </span>
                <span className="flex items-center gap-1.5 text-indigo-400 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" /> {selectedCompetitor?.name ? `${selectedCompetitor.name} Increases` : "Competitor Increases"}
                </span>
                <span className="flex items-center gap-1.5 text-purple-400 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" /> Store Changes
                </span>
              </div>
            </div>

            {movementHistory.hasEvents ? (
              <div
                className="w-full bg-black rounded-xl p-4 relative"
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Floating Interactive Tooltip */}
                {hoveredIndex !== null && timeSeries[hoveredIndex] && (() => {
                  const pt = timeSeries[hoveredIndex];
                  const rawDate = pt.date ? new Date(pt.date + "T00:00:00Z") : null;
                  const dateStr = rawDate && !isNaN(rawDate)
                    ? rawDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
                    : pt.label;
                  const compName = selectedCompetitor?.name || "Competitor";
                  const pctX = (getPtX(hoveredIndex) / 660) * 100;

                  return (
                    <div
                      className="absolute z-20 pointer-events-none transition-all duration-75"
                      style={{
                        top: "16px",
                        left: `${Math.max(15, Math.min(85, pctX))}%`,
                        transform: pctX > 75 ? "translateX(-100%)" : pctX < 25 ? "translateX(0%)" : "translateX(-50%)",
                      }}
                    >
                      <div className="bg-zinc-950/95 border border-zinc-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md min-w-[210px] space-y-2 font-sans">
                        <div className="border-b border-zinc-800 pb-1.5 flex items-center justify-between">
                          <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Date</span>
                          <span className="text-xs font-semibold text-white font-mono">{dateStr}</span>
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-emerald-400 flex items-center gap-1.5 truncate">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                              <span className="truncate">{compName} Drops</span>
                            </span>
                            <span className="font-mono font-bold text-emerald-300 shrink-0">
                              {pt.competitorDrops} {pt.competitorDrops === 1 ? "product" : "products"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <span className="text-indigo-400 flex items-center gap-1.5 truncate">
                              <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                              <span className="truncate">{compName} Increases</span>
                            </span>
                            <span className="font-mono font-bold text-indigo-300 shrink-0">
                              {pt.competitorIncreases} {pt.competitorIncreases === 1 ? "product" : "products"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <span className="text-purple-400 flex items-center gap-1.5 truncate">
                              <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                              <span>Store Changes</span>
                            </span>
                            <span className="font-mono font-bold text-purple-300 shrink-0">
                              {pt.merchantChanges} {pt.merchantChanges === 1 ? "product" : "products"}
                            </span>
                          </div>
                        </div>
                        <div className="pt-1.5 border-t border-zinc-800/80 text-[10px] text-zinc-500 text-center">
                          Daily count of verified price-change events
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <svg viewBox="0 0 660 180" className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
                  {/* Y-Axis Label */}
                  <text x={graphPad.left - 6} y={graphPad.top - 6} textAnchor="end" fill="#A1A1AA" fontSize="9" fontWeight="bold" fontFamily="monospace">
                    Events
                  </text>

                  {/* Grid Lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
                    const y = graphPad.top + graphInnerH - frac * graphInnerH;
                    const val = Math.round(maxEvents * frac);
                    return (
                      <g key={idx}>
                        <line x1={graphPad.left} y1={y} x2={660 - graphPad.right} y2={y} stroke="#27272A" strokeWidth="1" strokeDasharray="4 4" />
                        <text x={graphPad.left - 6} y={y + 3} textAnchor="end" fill="#71717A" fontSize="9" fontFamily="monospace">
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical Hover Guideline */}
                  {hoveredIndex !== null && timeSeries[hoveredIndex] && (
                    <line
                      x1={getPtX(hoveredIndex)}
                      y1={graphPad.top}
                      x2={getPtX(hoveredIndex)}
                      y2={graphPad.top + graphInnerH}
                      stroke="#52525B"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                      pointerEvents="none"
                    />
                  )}

                  {/* Series 1: Competitor Price Drops (Emerald) */}
                  <path d={dropsPath} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  {timeSeries.map((d, i) => d.competitorDrops > 0 && (
                    <circle key={`d_${i}`} cx={getPtX(i)} cy={getPtY(d.competitorDrops)} r="3" fill="#10b981" stroke="#09090B" strokeWidth="1.5" />
                  ))}

                  {/* Series 2: Competitor Price Increases (Indigo) */}
                  <path d={increasesPath} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  {timeSeries.map((d, i) => d.competitorIncreases > 0 && (
                    <circle key={`i_${i}`} cx={getPtX(i)} cy={getPtY(d.competitorIncreases)} r="3" fill="#6366f1" stroke="#09090B" strokeWidth="1.5" />
                  ))}

                  {/* Series 3: Merchant Price Changes (Purple) */}
                  <path d={merchantPath} fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="3 3" />
                  {timeSeries.map((d, i) => d.merchantChanges > 0 && (
                    <circle key={`m_${i}`} cx={getPtX(i)} cy={getPtY(d.merchantChanges)} r="3" fill="#a855f7" stroke="#09090B" strokeWidth="1.5" />
                  ))}

                  {/* Hovered Point Glow/Enlarge Highlight */}
                  {hoveredIndex !== null && timeSeries[hoveredIndex] && (
                    <g pointerEvents="none">
                      <circle cx={getPtX(hoveredIndex)} cy={getPtY(timeSeries[hoveredIndex].competitorDrops)} r="5.5" fill="#10b981" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx={getPtX(hoveredIndex)} cy={getPtY(timeSeries[hoveredIndex].competitorIncreases)} r="5.5" fill="#6366f1" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx={getPtX(hoveredIndex)} cy={getPtY(timeSeries[hoveredIndex].merchantChanges)} r="5.5" fill="#a855f7" stroke="#FFFFFF" strokeWidth="2" />
                    </g>
                  )}

                  {/* Date labels on X Axis */}
                  {timeSeries
                    .filter((_, i) => i % 5 === 0 || i === timeSeries.length - 1)
                    .map((d, i) => {
                      const idx = timeSeries.findIndex((t) => t.date === d.date);
                      return (
                        <text key={d.date} x={getPtX(idx)} y={graphPad.top + graphInnerH + 16} textAnchor="middle" fill="#71717A" fontSize="9" fontFamily="monospace">
                          {d.label}
                        </text>
                      );
                    })}

                  {/* Interactive Hit Area Slices */}
                  {timeSeries.map((d, i) => {
                    const sliceW = timeSeries.length > 1 ? graphInnerW / (timeSeries.length - 1) : graphInnerW;
                    const xStart = Math.max(graphPad.left, getPtX(i) - sliceW / 2);
                    return (
                      <rect
                        key={`hit_${i}`}
                        x={xStart}
                        y={graphPad.top}
                        width={sliceW}
                        height={graphInnerH}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIndex(i)}
                        onTouchStart={() => setHoveredIndex(i)}
                      />
                    );
                  })}
                </svg>

                <div className="flex items-center justify-between text-xs text-zinc-500 pt-2 px-2 border-t border-zinc-800/80 mt-1">
                  <span>Rolling 30-Day Window: {timeSeries[0]?.label} &rarr; {timeSeries[timeSeries.length - 1]?.label}</span>
                  <span className="font-mono text-zinc-400">Total 30d Movements: {recentActivity.priceShifts30d}</span>
                </div>
              </div>
            ) : (
              <div className="w-full bg-black rounded-xl p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-zinc-300">No verified competitive price shifts recorded yet.</p>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  Verified price shifts for {selectedCompetitor?.name || "competitor"} will appear automatically when price changes are detected on matched catalog items.
                </p>
              </div>
            )}
          </div>

          {/* 4. Recent Competitive Activity */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Recent Activity</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Price Shifts (30 Days)</p>
                <p className="text-2xl font-black text-white font-mono">{recentActivity.priceShifts30d} <span className="text-xs font-normal text-zinc-500">events</span></p>
                <p className="text-xs text-zinc-500">Verified price changes vs {selectedCompetitor?.name || "competitor"}</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Newly Cheaper (7 Days)</p>
                <p className="text-2xl font-black text-emerald-400 font-mono">+{recentActivity.newlyCheaperCount} <span className="text-xs font-normal text-zinc-500">items</span></p>
                <p className="text-xs text-zinc-500">Your matched products gaining an advantage vs {selectedCompetitor?.name || "competitor"}</p>
              </div>

              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Newly More Expensive (7 Days)</p>
                <p className="text-2xl font-black text-red-400 font-mono">{recentActivity.newlyMoreExpensiveCount} <span className="text-xs font-normal text-zinc-500">items</span></p>
                <p className="text-xs text-zinc-500">{selectedCompetitor?.name || "Competitor"} undercutting your matched-product prices</p>
              </div>
            </div>
          </div>

          {/* 5. Competitor Breakdown (ALL Verified Matched Competitors Overview) */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Competitor Breakdown</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Store-wide overview across all verified competitors</p>
              </div>
              <span className="text-xs text-zinc-500 font-mono">{competitorBreakdown.length} Active Competitors</span>
            </div>

            {competitorBreakdown.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {competitorBreakdown.map((comp) => (
                  <div key={comp.id} className="bg-black border border-zinc-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-white truncate">{comp.name}</p>
                      <span className="text-xs text-zinc-500 font-mono">{comp.matchedCount} matched items</span>
                    </div>

                    {comp.isCurrencyCompatible ? (
                      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-zinc-900">
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-zinc-500 uppercase font-semibold">You Cheaper</p>
                          <p className="text-sm font-bold text-emerald-400 font-mono">{comp.youCheaperPct != null ? `${comp.youCheaperPct}%` : "—"}</p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-zinc-500 uppercase font-semibold">They Cheaper</p>
                          <p className="text-sm font-bold text-red-400 font-mono">{comp.theyCheaperPct != null ? `${comp.theyCheaperPct}%` : "—"}</p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-zinc-500 uppercase font-semibold">Median Gap</p>
                          <p className={`text-sm font-bold font-mono ${comp.medianGapPct < 0 ? "text-emerald-400" : comp.medianGapPct > 0 ? "text-red-400" : "text-white"}`}>
                            {comp.medianGapPct != null ? (comp.medianGapPct > 0 ? `+${comp.medianGapPct}%` : `${comp.medianGapPct}%`) : "—"}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-lg p-2.5 text-center space-y-1">
                        <span className="inline-block text-[10px] uppercase font-bold text-amber-400 tracking-wider">Currency Mismatch ({comp.originalCurrency} vs {selectedStore?.currency})</span>
                        <p className="text-[11px] text-zinc-400">Price comparisons disabled until comparison currency is selected.</p>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-900">
                      <span>30d Price Shifts: <strong className="text-zinc-300 font-mono">{comp.recentChangesCount}</strong></span>
                      <span>Avg Gap: <strong className="text-zinc-300 font-mono">{comp.isCurrencyCompatible && comp.avgGapPct != null ? (comp.avgGapPct > 0 ? `+${comp.avgGapPct}%` : `${comp.avgGapPct}%`) : "—"}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-zinc-500">
                No active competitors found for this store. Add competitors in the Competitors tab.
              </div>
            )}
          </div>

          {/* 6. Variant Competitive Position */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Variant Competitive Position</h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Variant-level price comparisons against {selectedCompetitor?.name || "selected competitor"}
                </p>
              </div>
              <span className="text-xs text-zinc-500 font-mono">{variantPosition.length} Variant Comparisons</span>
            </div>

            {variantPosition.length > 0 ? (
              <div
                style={{ maxHeight: "420px" }}
                className="max-h-[420px] overflow-y-auto pr-2 space-y-2 rounded-lg scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-zinc-900/40"
              >
                {variantPosition.map((v) => (
                  <div key={v.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-black border border-zinc-800 rounded-lg p-3.5 gap-2 hover:border-zinc-700 transition">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-200 truncate">{v.productTitle}</p>
                      <p className="text-xs text-zinc-500 font-mono mt-0.5">
                        {v.variantTitle} &bull; SKU: {v.sku} &bull; vs <span className="text-zinc-300">{v.competitorName}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right font-mono text-xs">
                        <p className="text-zinc-200 font-semibold">
                          {v.merchantCurrencySymbol || currencySymbol}
                          {v.merchantPrice != null && !isNaN(Number(v.merchantPrice))
                            ? Number(v.merchantPrice).toFixed(2)
                            : "—"}{" "}
                          {v.merchantCurrency && v.merchantCurrency !== "UNKNOWN" ? `(${v.merchantCurrency})` : ""}
                        </p>
                        <p className="text-zinc-500">
                          vs {v.competitorCurrencySymbol || ""}
                          {v.competitorPrice != null && !isNaN(Number(v.competitorPrice))
                            ? Number(v.competitorPrice).toFixed(2)
                            : "—"}{" "}
                          {v.competitorCurrency ? `(${v.competitorCurrency})` : ""}
                        </p>
                      </div>
                      {v.isComparable && v.gapPct != null && !isNaN(Number(v.gapPct)) ? (
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-md font-mono ${Number(v.gapPct) < 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : Number(v.gapPct) > 0 ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-zinc-800 text-zinc-300"}`}>
                          {Number(v.gapPct) > 0 ? `+${Number(v.gapPct)}%` : `${Number(v.gapPct)}%`}
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono">
                          Different Currencies
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-zinc-500">
                {selectedCompetitor
                  ? `No verified variant comparisons available for ${selectedCompetitor.name}.`
                  : "No matched competitor selected."}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

