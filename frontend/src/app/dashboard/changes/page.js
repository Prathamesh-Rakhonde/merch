"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Tag, Sparkles, Trash2, Package, Ban, Bell, Search } from "lucide-react";

const API_BASE = "";

const TYPE_OPTIONS = [
  "ALL",
  "PRICE_DROP",
  "PRICE_INCREASE",
  "NEW_PRODUCT",
  "PRODUCT_REMOVED",
  "BACK_IN_STOCK",
  "OUT_OF_STOCK",
  "DISCOUNT_BANNER",
  "LAYOUT_CHANGE",
];

const SEVERITY_STYLES = {
  LOW: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  MEDIUM: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  HIGH: "bg-red-500/10 text-red-400 border-red-500/20",
  CRITICAL: "bg-rose-500/10 text-rose-400 border-rose-500/20",
};

function formatTypeName(type) {
  if (type === "PRICE_UPDATE") return "Price Update";
  return type.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function ChangesPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState("ALL");
  const [selectedBrand, setSelectedBrand] = useState("All Brands");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch(`${API_BASE}/api/changes`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setEvents(data);
        }
      })
      .catch((err) => {
        console.error("Failed to load changes:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const brands = useMemo(() => {
    const bSet = new Set(["All Brands"]);
    events.forEach((e) => {
      if (e.competitor?.name) bSet.add(e.competitor.name);
    });
    return Array.from(bSet);
  }, [events]);

  const filteredEvents = useMemo(() => {
    let list = events;

    if (selectedBrand !== "All Brands") {
      list = list.filter((e) => e.competitor?.name?.toLowerCase() === selectedBrand.toLowerCase());
    }

    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      list = list
        .map((e) => {
          const deltas = (e.evidence?.deltas || []).filter((d) => d.title?.toLowerCase()?.includes(q));
          if (deltas.length > 0) {
            return { ...e, evidence: { ...e.evidence, deltas } };
          }
          const compMatch = e.competitor?.name?.toLowerCase()?.includes(q);
          const typeMatch = e.type?.toLowerCase()?.includes(q);
          const beforeMatch = e.beforeValue?.toLowerCase()?.includes(q);
          const afterMatch = e.afterValue?.toLowerCase()?.includes(q);
          return compMatch || typeMatch || beforeMatch || afterMatch ? e : null;
        })
        .filter(Boolean);
    }

    if (selectedType === "ALL") return list;

    const isPriceFilter = selectedType === "PRICE_DROP" || selectedType === "PRICE_INCREASE";
    return list
      .map((e) => {
        if (isPriceFilter && (e.type === "PRICE_DROP" || e.type === "PRICE_INCREASE")) {
          const matchingDeltas = (e.evidence?.deltas || []).filter((d) => {
            const b = parseFloat(d.before);
            const a = parseFloat(d.after);
            if (isNaN(b) || isNaN(a)) return false;
            return selectedType === "PRICE_DROP" ? a < b : a > b;
          });
          return { ...e, type: selectedType, evidence: { ...e.evidence, deltas: matchingDeltas } };
        }
        return e;
      })
      .filter((e) => {
        if (isPriceFilter) {
          if (e.type === "PRICE_DROP" || e.type === "PRICE_INCREASE") {
            return (e.evidence?.deltas || []).length > 0;
          }
          return false;
        }
        return e.type === selectedType;
      });
  }, [events, selectedType, selectedBrand, searchQuery]);

  return (
    <div className="space-y-8 max-w-6xl animate-fade-up">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">Change Events</h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Chronological feed of competitor market movements and alerts.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search products or brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-zinc-600 cursor-pointer w-full sm:w-auto"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-zinc-600 cursor-pointer w-full sm:w-auto"
            >
              {TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t === "ALL" ? "All Types" : formatTypeName(t)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Events List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-20 bg-zinc-900 border border-zinc-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-8 text-center">
          <p className="text-sm text-zinc-500">
            {searchQuery
              ? "No changes match your search term."
              : `No change events happened${selectedBrand !== "All Brands" ? ` for ${selectedBrand}` : ""}.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEvents.map((evt) => {
            const deltas = evt.evidence?.deltas || [];

            // Determine effective event type label
            let effectiveType = evt.type;
            if (evt.type === "PRICE_DROP" || evt.type === "PRICE_INCREASE") {
              if (deltas.length > 0) {
                let hasDrop = false;
                let hasIncrease = false;
                deltas.forEach((d) => {
                  const b = parseFloat(d.before);
                  const a = parseFloat(d.after);
                  if (!isNaN(b) && !isNaN(a)) {
                    if (a < b) hasDrop = true;
                    if (a > b) hasIncrease = true;
                  }
                });
                if (hasDrop && hasIncrease) effectiveType = "PRICE_UPDATE";
                else if (hasDrop) effectiveType = "PRICE_DROP";
                else if (hasIncrease) effectiveType = "PRICE_INCREASE";
              }
            }

            const cur = evt.currency || evt.afterCurrency || evt.beforeCurrency;
            const sym =
              evt.currencySymbol ||
              (cur === "GBP" ? "£" : cur === "INR" ? "₹" : cur === "USD" ? "$" : cur === "EUR" ? "€" : "");
            const isCurMismatch =
              evt.isComparisonAvailable === false ||
              Boolean(evt.beforeCurrency && evt.afterCurrency && evt.beforeCurrency !== evt.afterCurrency);

            return (
              <div
                key={evt.id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex items-start gap-4 transition hover:border-zinc-700"
              >
                {/* Event Icon */}
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                  {effectiveType === "PRICE_DROP" ? (
                    <Tag className="w-5 h-5 text-emerald-400" />
                  ) : effectiveType === "PRICE_INCREASE" ? (
                    <Tag className="w-5 h-5 text-amber-500" />
                  ) : effectiveType === "PRICE_UPDATE" ? (
                    <Tag className="w-5 h-5 text-indigo-400" />
                  ) : effectiveType === "NEW_PRODUCT" ? (
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                  ) : effectiveType === "PRODUCT_REMOVED" ? (
                    <Trash2 className="w-5 h-5 text-rose-400" />
                  ) : effectiveType === "BACK_IN_STOCK" ? (
                    <Package className="w-5 h-5 text-teal-400" />
                  ) : effectiveType === "OUT_OF_STOCK" ? (
                    <Ban className="w-5 h-5 text-zinc-500" />
                  ) : (
                    <Bell className="w-5 h-5 text-zinc-400" />
                  )}
                </div>

                {/* Event Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-white">
                      {evt.competitor?.name || "Unknown Competitor"}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border tracking-wide uppercase ${
                        SEVERITY_STYLES[evt.severity] || SEVERITY_STYLES.LOW
                      }`}
                    >
                      {evt.severity || "LOW"} RISK
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">{formatTypeName(effectiveType)}</span>

                    {/* Currency / Comparison Badge */}
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        isCurMismatch
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          : cur
                          ? "bg-zinc-800 text-zinc-300 border-zinc-700/60"
                          : "bg-zinc-900/60 text-zinc-500 border-zinc-800"
                      }`}
                    >
                      {isCurMismatch
                        ? "Comparison Unavailable"
                        : cur
                        ? sym
                          ? `${cur} (${sym})`
                          : cur
                        : "Currency Unavailable"}
                    </span>
                  </div>

                  {/* Body Content */}
                  <div className="mt-1 text-sm text-zinc-300">
                    {deltas.length > 0 ? (
                      <div className="mt-2 space-y-2">
                        <p className="text-xs font-semibold text-zinc-400">
                          {deltas.length} product{deltas.length > 1 ? "s" : ""} updated:
                        </p>
                        <div className="max-h-48 overflow-y-auto space-y-1.5 pr-2 rounded bg-zinc-950/40 p-2.5 border border-zinc-800/30 custom-scrollbar">
                          {deltas.map((d, dIdx) => {
                            const bCur = d.beforeCurrency || evt.beforeCurrency || evt.currency;
                            const aCur = d.afterCurrency || evt.afterCurrency || evt.currency;
                            const bSym =
                              d.beforeCurrencySymbol ||
                              (bCur === "GBP" ? "£" : bCur === "INR" ? "₹" : bCur === "USD" ? "$" : bCur === "EUR" ? "€" : (evt.currencySymbol || ""));
                            const aSym =
                              d.afterCurrencySymbol ||
                              (aCur === "GBP" ? "£" : aCur === "INR" ? "₹" : aCur === "USD" ? "$" : aCur === "EUR" ? "€" : (evt.currencySymbol || ""));

                            const deltaMismatch =
                              isCurMismatch ||
                              d.comparisonAvailable === false ||
                              Boolean(bCur && aCur && bCur !== aCur);

                            const n = parseFloat(d.before);
                            const s = parseFloat(d.after);
                            const isDrop = n > s;
                            const isIncrease = n < s;

                            let changeBadge = d.change;
                            if (deltaMismatch) {
                              changeBadge = "Comparison Unavailable";
                            } else if (!changeBadge && !isNaN(n) && !isNaN(s) && n !== 0) {
                              const diff = ((s - n) / n) * 100;
                              changeBadge = (diff > 0 ? "+" : "") + diff.toFixed(1) + "%";
                            }

                            const bText = !isNaN(n)
                              ? bCur
                                ? `${bSym}${n.toFixed(2)} (${bCur})`
                                : `${n.toFixed(2)} (Currency Unavailable)`
                              : d.before || "";

                            const aText = !isNaN(s)
                              ? aCur
                                ? `${aSym}${s.toFixed(2)} (${aCur})`
                                : `${s.toFixed(2)} (Currency Unavailable)`
                              : d.after || "";

                            const isGood = !deltaMismatch && (isDrop || d.after === "In Stock" || changeBadge === "In Stock");
                            const isBad = !deltaMismatch && (isIncrease || d.after === "Out of Stock" || changeBadge === "Out of Stock");

                            return (
                              <div
                                key={dIdx}
                                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 py-1 border-b border-zinc-800/20 last:border-b-0"
                              >
                                <span
                                  className="text-zinc-300 font-medium truncate max-w-[280px] sm:max-w-[380px]"
                                  title={d.title}
                                >
                                  {d.title || "Product"}
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  {bText && (
                                    <span className="text-zinc-500 line-through text-xs font-mono">{bText}</span>
                                  )}
                                  {bText && aText && <span className="text-zinc-500 text-[10px]">→</span>}
                                  {aText && (
                                    <span
                                      className={`font-semibold text-sm ${
                                        isGood ? "text-emerald-400" : isBad ? "text-rose-400" : "text-zinc-300"
                                      }`}
                                    >
                                      {aText}
                                    </span>
                                  )}
                                  {changeBadge && (
                                    <span
                                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                                        isGood
                                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
                                          : isBad
                                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/10"
                                          : "bg-zinc-800 text-zinc-400"
                                      }`}
                                    >
                                      {changeBadge}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : evt.beforeValue && evt.afterValue ? (
                      (() => {
                        const bNum = parseFloat(evt.beforeValue);
                        const aNum = parseFloat(evt.afterValue);
                        const bCur = evt.beforeCurrency || evt.currency;
                        const aCur = evt.afterCurrency || evt.currency;
                        const bSym =
                          evt.beforeCurrencySymbol ||
                          (bCur === "GBP" ? "£" : bCur === "INR" ? "₹" : bCur === "USD" ? "$" : "");
                        const aSym =
                          evt.afterCurrencySymbol ||
                          (aCur === "GBP" ? "£" : aCur === "INR" ? "₹" : aCur === "USD" ? "$" : "");

                        const bDisp = !isNaN(bNum)
                          ? bCur
                            ? `${bSym}${bNum.toFixed(2)} (${bCur})`
                            : `${bNum.toFixed(2)} (Currency Unavailable)`
                          : evt.beforeValue;
                        const aDisp = !isNaN(aNum)
                          ? aCur
                            ? `${aSym}${aNum.toFixed(2)} (${aCur})`
                            : `${aNum.toFixed(2)} (Currency Unavailable)`
                          : evt.afterValue;

                        return (
                          <span>
                            <span className="text-zinc-500 line-through">{bDisp}</span> →{" "}
                            <span className="text-emerald-400 font-medium">{aDisp}</span>
                            {isCurMismatch && (
                              <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                Comparison Unavailable
                              </span>
                            )}
                          </span>
                        );
                      })()
                    ) : evt.beforeValue ? (
                      <span>{evt.beforeValue}</span>
                    ) : evt.afterValue ? (
                      <span>{evt.afterValue}</span>
                    ) : null}
                  </div>

                  {/* Timestamp */}
                  <p className="text-xs text-zinc-300 font-mono mt-2">
                    {new Date(evt.detectedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
