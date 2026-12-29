const API_BASE = (typeof window !== "undefined" && window.location.port === "3000" ? "http://localhost:3001" : "");
(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([[171], {
  3215: function(e, t, a) {
    Promise.resolve().then(a.bind(a, 5126));
  },
  5126: function(e, t, a) {
    "use strict";
    a.r(t);
    a.d(t, {
      default: function() { return AnalyticsPage; }
    });
    var s = a(7437);
    var n = a(2265);

    function AnalyticsPage() {
      var dataState = (0, n.useState)(null);
      var data = dataState[0];
      var setData = dataState[1];

      var loadingState = (0, n.useState)(true);
      var loading = loadingState[0];
      var setLoading = loadingState[1];

      var errorState = (0, n.useState)(null);
      var error = errorState[0];
      var setError = errorState[1];

      var storeIdState = (0, n.useState)(null);
      var selectedStoreId = storeIdState[0];
      var setSelectedStoreId = storeIdState[1];

      var compIdState = (0, n.useState)(null);
      var selectedCompetitorId = compIdState[0];
      var setSelectedCompetitorId = compIdState[1];

      var storeDropdownState = (0, n.useState)(false);
      var storeDropdownOpen = storeDropdownState[0];
      var setStoreDropdownOpen = storeDropdownState[1];

      var compDropdownState = (0, n.useState)(false);
      var competitorDropdownOpen = compDropdownState[0];
      var setCompetitorDropdownOpen = compDropdownState[1];

      var hoverState = (0, n.useState)(null);
      var hoveredIndex = hoverState[0];
      var setHoveredIndex = hoverState[1];

      var activeRequestIdRef = (0, n.useRef)(0);

      var fetchAnalytics = (0, n.useCallback)(async function(storeId, competitorId) {
        var currentRequestId = ++activeRequestIdRef.current;
        try {
          setLoading(true);
          setError(null);
          var params = new URLSearchParams();
          if (storeId) params.append("storeId", storeId);
          if (competitorId) params.append("competitorId", competitorId);

          var url = params.toString()
            ? API_BASE + "/api/analytics/summary?" + params.toString()
            : API_BASE + "/api/analytics/summary";

          var res = await fetch(url, { credentials: "include" });
          if (currentRequestId !== activeRequestIdRef.current) return;

          if (!res.ok) {
            var errorMsg = "Unable to load competitive analytics (" + res.status + ")";
            try {
              var errJson = await res.json();
              if (errJson && errJson.error) errorMsg = errJson.error;
            } catch (e) {}
            setError(errorMsg);
            setLoading(false);
            return;
          }

          var json = await res.json();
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

      (0, n.useEffect)(function() {
        fetchAnalytics();
        return function() {
          activeRequestIdRef.current += 1;
        };
      }, []);

      var handleSelectStore = function(storeId) {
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

      var handleSelectCompetitor = function(compId) {
        setCompetitorDropdownOpen(false);
        setHoveredIndex(null);
        if (compId === selectedCompetitorId) return;
        setSelectedCompetitorId(compId);
        fetchAnalytics(selectedStoreId, compId);
      };

      var handleUpdateCompetitorCurrency = async function(compId, newCurrency) {
        if (!compId) return;
        try {
          var res = await fetch(API_BASE + "/api/competitors/" + compId, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ currency: newCurrency || null })
          });
          if (res.ok) {
            fetchAnalytics(selectedStoreId, compId);
          }
        } catch (err) {
          console.error("Failed to update competitor currency:", err);
        }
      };

      var stores = data?.stores || [];
      var selectedStore = data?.selectedStore || null;
      var matchedCompetitors = data?.matchedCompetitors || [];
      var selectedCompetitor = data?.selectedCompetitor || null;
      var currencySymbol = (selectedStore?.currency && selectedStore.currency !== "UNKNOWN") ? (selectedStore?.currencySymbol || "") : "";

      var marketPosition = data?.marketPosition || { catalogSize: 0, matchedProducts: 0, competitiveCoverage: 0 };
      var pricePosition = data?.pricePosition || {
        merchantCheaperPct: 0,
        competitorCheaperPct: 0,
        equalPricePct: 0,
        medianPriceGap: 0,
        avgPriceGap: 0,
        evaluatedCount: 0
      };
      var competitiveAdvantage = data?.competitiveAdvantage || {
        priceAdvantageCount: 0,
        competitiveLossCount: 0,
        equalCount: 0,
        netPriceAdvantage: 0
      };
      var recentActivity = data?.recentActivity || {
        priceShifts30d: 0,
        newlyCheaperCount: 0,
        newlyMoreExpensiveCount: 0
      };
      var movementHistory = data?.movementHistory || {
        daysAvailable: 30,
        hasEvents: false,
        timeSeries: []
      };
      var competitorBreakdown = data?.competitorBreakdown || [];
      var variantPosition = data?.variantPosition || [];

      var timeSeries = movementHistory?.timeSeries || [];
      var maxEvents = (0, n.useMemo)(function() {
        if (!timeSeries.length) return 10;
        var maxVal = Math.max(
          0,
          ...timeSeries.map(function(t) {
            return Math.max(
              Number(t?.competitorDrops) || 0,
              Number(t?.competitorIncreases) || 0,
              Number(t?.merchantChanges) || 0,
              Number(t?.totalEvents) || 0
            );
          })
        );
        return Math.max(maxVal, 5);
      }, [timeSeries]);

      var graphPad = { top: 20, right: 30, left: 45, bottom: 40 };
      var graphInnerW = 660 - graphPad.left - graphPad.right;
      var graphInnerH = 180 - graphPad.top - graphPad.bottom;
      var stepX = timeSeries.length > 1 ? graphInnerW / (timeSeries.length - 1) : 0;

      var getPtX = function(idx) { return graphPad.left + idx * stepX; };
      var getPtY = function(val) {
        var num = Number(val) || 0;
        var safeMax = maxEvents > 0 ? maxEvents : 10;
        return graphPad.top + graphInnerH - (num / safeMax) * graphInnerH;
      };

      var dropsPath = timeSeries.map(function(d, i) {
        return (i === 0 ? "M" : "L") + " " + getPtX(i) + " " + getPtY(d?.competitorDrops);
      }).join(" ");

      var increasesPath = timeSeries.map(function(d, i) {
        return (i === 0 ? "M" : "L") + " " + getPtX(i) + " " + getPtY(d?.competitorIncreases);
      }).join(" ");

      var merchantPath = timeSeries.map(function(d, i) {
        return (i === 0 ? "M" : "L") + " " + getPtX(i) + " " + getPtY(d?.merchantChanges);
      }).join(" ");

      return (0, s.jsxs)("div", {
        className: "space-y-8 max-w-6xl animate-fade-up",
        children: [
          // Header & Single-Store Selector
          (0, s.jsxs)("div", {
            className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-800",
            children: [
              (0, s.jsxs)("div", {
                children: [
                  (0, s.jsx)("h1", {
                    className: "text-3xl font-extrabold text-white tracking-tight",
                    children: "Competitive Analytics"
                  }),
                  (0, s.jsx)("p", {
                    className: "text-zinc-400 text-sm mt-1",
                    children: "Real-time store-scoped competitive intelligence"
                  })
                ]
              }),
              stores.length > 0 && (0, s.jsxs)("div", {
                className: "relative",
                children: [
                  (0, s.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      (0, s.jsx)("span", {
                        className: "text-xs font-semibold text-zinc-500 uppercase tracking-wider",
                        children: "Store:"
                      }),
                      (0, s.jsxs)("button", {
                        type: "button",
                        onClick: function() { setStoreDropdownOpen(!storeDropdownOpen); },
                        className: "flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-zinc-500 text-white font-semibold text-sm transition shadow-sm active:scale-[0.98]",
                        children: [
                          (0, s.jsx)("span", { children: selectedStore?.name || "Select Store" }),
                          (0, s.jsx)("span", { className: "text-zinc-400 text-xs", children: "▼" })
                        ]
                      })
                    ]
                  }),
                  storeDropdownOpen && (0, s.jsxs)("div", {
                    className: "absolute right-0 mt-2 w-64 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl py-1.5 z-50 animate-in fade-in zoom-in-95",
                    children: [
                      (0, s.jsx)("div", {
                        className: "px-3 py-1.5 border-b border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-zinc-500",
                        children: "Select Store Scope"
                      }),
                      stores.map(function(st) {
                        var isCurrent = st.id === selectedStore?.id;
                        return (0, s.jsxs)("button", {
                          key: st.id,
                          type: "button",
                          onClick: function() { handleSelectStore(st.id); },
                          className: "w-full text-left px-3.5 py-2.5 text-sm flex items-center justify-between transition " +
                            (isCurrent ? "bg-indigo-600/20 text-indigo-300 font-bold" : "text-zinc-300 hover:bg-zinc-800 hover:text-white"),
                          children: [
                            (0, s.jsx)("span", { className: "truncate", children: st.name }),
                            isCurrent && (0, s.jsx)("span", { className: "text-xs text-indigo-400 font-mono", children: "● Active" })
                          ]
                        });
                      })
                    ]
                  })
                ]
              })
            ]
          }),

          loading && !data ? (
            (0, s.jsxs)("div", {
              className: "py-24 text-center space-y-3",
              children: [
                (0, s.jsx)("div", { className: "w-8 h-8 border-2 border-indigo-500 border-t-white rounded-full animate-spin mx-auto" }),
                (0, s.jsx)("p", { className: "text-sm text-zinc-400", children: "Loading store competitive intelligence..." })
              ]
            })
          ) : error ? (
            (0, s.jsxs)("div", {
              className: "bg-zinc-900 border border-red-900/50 rounded-xl p-8 text-center space-y-4 max-w-lg mx-auto my-12 shadow-2xl",
              children: [
                (0, s.jsx)("div", {
                  className: "w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto text-red-400",
                  children: (0, s.jsxs)("svg", {
                    xmlns: "http://www.w3.org/2000/svg",
                    width: "24",
                    height: "24",
                    viewBox: "0 0 24 24",
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: "2",
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                    children: [
                      (0, s.jsx)("circle", { cx: "12", cy: "12", r: "10" }),
                      (0, s.jsx)("line", { x1: "12", y1: "8", x2: "12", y2: "12" }),
                      (0, s.jsx)("line", { x1: "12", y1: "16", x2: "12.01", y2: "16" })
                    ]
                  })
                }),
                (0, s.jsxs)("div", {
                  children: [
                    (0, s.jsx)("h3", { className: "text-base font-bold text-white tracking-tight", children: "Failed to Load Analytics" }),
                    (0, s.jsx)("p", { className: "text-sm text-zinc-400 mt-1", children: error })
                  ]
                }),
                (0, s.jsx)("div", {
                  className: "pt-2",
                  children: (0, s.jsx)("button", {
                    type: "button",
                    onClick: function() { fetchAnalytics(selectedStoreId, selectedCompetitorId); },
                    className: "px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white text-xs font-semibold rounded-lg shadow transition",
                    children: "Retry"
                  })
                })
              ]
            })
          ) : !selectedStore ? (
            (0, s.jsxs)("div", {
              className: "bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center space-y-3",
              children: [
                (0, s.jsx)("p", { className: "text-base text-zinc-300 font-medium", children: "Connect a store to view competitive analytics." }),
                (0, s.jsx)("p", { className: "text-xs text-zinc-500", children: "Add a Shopify store connection to activate catalog matching and price tracking." })
              ]
            })
          ) : (
            (0, s.jsxs)(s.Fragment, {
              children: [
                // Matched Competitor Selector Bar
                (0, s.jsxs)("div", {
                  className: "flex flex-col sm:flex-row sm:items-center sm:justify-between bg-zinc-900/90 border border-zinc-800 rounded-xl px-5 py-3.5 gap-3",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "flex items-center gap-3",
                      children: [
                        (0, s.jsx)("span", {
                          className: "text-xs font-bold text-zinc-400 uppercase tracking-wider",
                          children: "Matched Competitor:"
                        }),
                        matchedCompetitors.length > 0 ? (
                          (0, s.jsxs)("div", {
                            className: "relative",
                            children: [
                              (0, s.jsxs)("button", {
                                type: "button",
                                onClick: function() { setCompetitorDropdownOpen(!competitorDropdownOpen); },
                                className: "flex items-center justify-between gap-3 px-3.5 py-1.5 rounded-lg bg-black border border-zinc-700 hover:border-zinc-500 text-white font-medium text-xs transition shadow-sm active:scale-[0.98]",
                                children: [
                                  (0, s.jsx)("span", { children: selectedCompetitor?.name || "Select Competitor" }),
                                  selectedCompetitor && (0, s.jsxs)("span", { className: "text-[11px] text-indigo-400 font-mono font-semibold", children: ["(", selectedCompetitor.matchedCount, " matched)"] }),
                                  (0, s.jsx)("span", { className: "text-zinc-400 text-[10px]", children: "▼" })
                                ]
                              }),
                              competitorDropdownOpen && (0, s.jsxs)("div", {
                                className: "absolute left-0 mt-2 w-64 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl py-1.5 z-40 animate-in fade-in zoom-in-95",
                                children: [
                                  (0, s.jsx)("div", {
                                    className: "px-3 py-1.5 border-b border-zinc-800 text-[10px] font-bold uppercase tracking-wider text-zinc-500",
                                    children: "Verified Matched Competitors"
                                  }),
                                  matchedCompetitors.map(function(c) {
                                    var isCurrent = c.id === selectedCompetitor?.id;
                                    return (0, s.jsxs)("button", {
                                      key: c.id,
                                      type: "button",
                                      onClick: function() { handleSelectCompetitor(c.id); },
                                      className: "w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between transition " +
                                        (isCurrent ? "bg-indigo-600/20 text-indigo-300 font-bold" : "text-zinc-300 hover:bg-zinc-800 hover:text-white"),
                                      children: [
                                        (0, s.jsx)("span", { className: "truncate", children: c.name }),
                                        (0, s.jsxs)("span", { className: "text-[10px] text-zinc-500 font-mono", children: [c.matchedCount, " items"] })
                                      ]
                                    });
                                  })
                                ]
                              })
                            ]
                          })
                        ) : (
                          (0, s.jsx)("span", { className: "text-xs text-zinc-500 italic", children: "No verified matched competitors yet" })
                        ),
                        selectedCompetitor && (0, s.jsxs)("div", {
                          className: "flex items-center gap-1.5 pl-2 sm:border-l border-zinc-800",
                          children: [
                            (0, s.jsx)("span", { className: "text-xs text-zinc-400 font-semibold", children: "Currency:" }),
                            (0, s.jsxs)("select", {
                              value: selectedCompetitor.explicitCurrency || "",
                              onChange: function(e) { handleUpdateCompetitorCurrency(selectedCompetitor.id, e.target.value); },
                              className: "bg-black border border-zinc-700 hover:border-zinc-500 text-white rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-indigo-500 transition",
                              children: [
                                (0, s.jsxs)("option", { value: "", children: ["Auto (Snapshot: ", selectedCompetitor.originalCurrency || "Original", ")"] }),
                                (0, s.jsx)("option", { value: "GBP", children: "GBP (£)" }),
                                (0, s.jsx)("option", { value: "USD", children: "USD ($)" }),
                                (0, s.jsx)("option", { value: "EUR", children: "EUR (€)" }),
                                (0, s.jsx)("option", { value: "INR", children: "INR (₹)" }),
                                (0, s.jsx)("option", { value: "CAD", children: "CAD ($)" }),
                                (0, s.jsx)("option", { value: "AUD", children: "AUD ($)" })
                              ]
                            })
                          ]
                        })
                      ]
                    }),
                    (0, s.jsx)("div", {
                      className: "text-xs text-zinc-500",
                      children: selectedCompetitor ? (
                        (0, s.jsxs)("span", {
                          children: [
                            "Metrics scoped to ",
                            (0, s.jsx)("strong", { className: "text-zinc-300", children: selectedCompetitor.name }),
                            " verified catalog matches"
                          ]
                        })
                      ) : (
                        (0, s.jsx)("span", { children: "No verified matched competitor selected" })
                      )
                    })
                  ]
                }),

                // 1. Market Position
                (0, s.jsxs)("div", {
                  className: "space-y-3",
                  children: [
                    (0, s.jsx)("h2", {
                      className: "text-xs font-bold text-zinc-500 uppercase tracking-wider",
                      children: "Market Position"
                    }),
                    (0, s.jsxs)("div", {
                      className: "grid grid-cols-1 md:grid-cols-3 gap-6",
                      children: [
                        (0, s.jsxs)("div", {
                          className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-2",
                          children: [
                            (0, s.jsx)("p", { className: "text-xs font-semibold text-zinc-500 uppercase tracking-wider", children: "Catalog Size" }),
                            (0, s.jsxs)("p", { className: "text-3xl font-black text-white", children: [marketPosition.catalogSize?.toLocaleString(), " ", (0, s.jsx)("span", { className: "text-sm font-normal text-zinc-500", children: "products" })] }),
                            (0, s.jsxs)("p", { className: "text-xs text-zinc-500", children: ["Total active products in ", selectedStore.name] })
                          ]
                        }),
                        (0, s.jsxs)("div", {
                          className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-2",
                          children: [
                            (0, s.jsx)("p", { className: "text-xs font-semibold text-zinc-500 uppercase tracking-wider", children: "Matched Products" }),
                            (0, s.jsxs)("p", { className: "text-3xl font-black text-white", children: [marketPosition.matchedProducts?.toLocaleString(), " ", (0, s.jsx)("span", { className: "text-sm font-normal text-zinc-500", children: "matched" })] }),
                            (0, s.jsx)("p", { className: "text-xs text-zinc-500", children: selectedCompetitor ? "Verified matches vs " + selectedCompetitor.name : "Products linked to competitor counterparts" })
                          ]
                        }),
                        (0, s.jsxs)("div", {
                          className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-2",
                          children: [
                            (0, s.jsxs)("div", {
                              className: "flex items-center justify-between",
                              children: [
                                (0, s.jsx)("p", { className: "text-xs font-semibold text-zinc-500 uppercase tracking-wider", children: "Competitive Coverage" }),
                                (0, s.jsxs)("span", { className: "text-xs font-mono font-bold text-indigo-400", children: [marketPosition.competitiveCoverage, "%"] })
                              ]
                            }),
                            (0, s.jsxs)("p", { className: "text-3xl font-black text-indigo-400", children: [marketPosition.competitiveCoverage, "%"] }),
                            (0, s.jsx)("div", {
                              className: "w-full h-1.5 bg-black rounded-full overflow-hidden",
                              children: (0, s.jsx)("div", {
                                className: "h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full transition-all duration-700",
                                style: { width: Math.min(100, marketPosition.competitiveCoverage) + "%" }
                              })
                            })
                          ]
                        })
                      ]
                    })
                   ]
                }),

                // 2. Price Position & Competitive Advantage
                pricePosition.isAvailable === false ? (
                  (0, s.jsxs)("div", {
                    className: "bg-zinc-900 border border-amber-900/40 rounded-xl p-8 text-center space-y-3",
                    children: [
                      (0, s.jsx)("div", {
                        className: "w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400",
                        children: (0, s.jsxs)("svg", {
                          xmlns: "http://www.w3.org/2000/svg",
                          width: "24",
                          height: "24",
                          viewBox: "0 0 24 24",
                          fill: "none",
                          stroke: "currentColor",
                          strokeWidth: "2",
                          strokeLinecap: "round",
                          strokeLinejoin: "round",
                          children: [
                            (0, s.jsx)("circle", { cx: "12", cy: "12", r: "10" }),
                            (0, s.jsx)("line", { x1: "12", y1: "8", x2: "12", y2: "12" }),
                            (0, s.jsx)("line", { x1: "12", y1: "16", x2: "12.01", y2: "16" })
                          ]
                        })
                      }),
                      (0, s.jsx)("h3", { className: "text-base font-bold text-white tracking-tight", children: "Price Comparisons Unavailable" }),
                      (0, s.jsx)("p", {
                        className: "text-sm text-zinc-400 max-w-lg mx-auto",
                        children: pricePosition.currencyMismatchMessage || "Price comparisons are unavailable because the store and competitor currencies do not match. Select a comparison currency to enable them."
                      }),
                      selectedCompetitor && (0, s.jsx)("div", {
                        className: "pt-2",
                        children: (0, s.jsxs)("button", {
                          type: "button",
                          onClick: function() { handleUpdateCompetitorCurrency(selectedCompetitor.id, selectedStore.currency); },
                          className: "px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow transition",
                          children: ["Compare in ", selectedStore.currency, " (", currencySymbol, ")"]
                        })
                      })
                    ]
                  })
                ) : (
                  (0, s.jsxs)("div", {
                    className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
                    children: [
                      // Price Position Card
                      (0, s.jsxs)("div", {
                        className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4",
                        children: [
                          (0, s.jsxs)("div", {
                            className: "flex items-center justify-between border-b border-zinc-800 pb-3",
                            children: [
                              (0, s.jsx)("h3", { className: "text-sm font-bold text-white uppercase tracking-wider", children: "Price Position" }),
                              (0, s.jsxs)("span", { className: "text-xs text-zinc-500 font-mono", children: [pricePosition.evaluatedCount, " matched items evaluated"] })
                            ]
                          }),
                          pricePosition.evaluatedCount > 0 ? (
                            (0, s.jsxs)("div", {
                              className: "space-y-4",
                              children: [
                                (0, s.jsxs)("div", {
                                  className: "space-y-2",
                                  children: [
                                    (0, s.jsxs)("div", {
                                      className: "flex items-center justify-between text-xs font-medium",
                                      children: [
                                        (0, s.jsxs)("span", { className: "text-emerald-400 flex items-center gap-1.5", children: ["● You Cheaper (", pricePosition.merchantCheaperPct, "%)"] }),
                                        (0, s.jsxs)("span", { className: "text-red-400 flex items-center gap-1.5", children: ["● Competitor Cheaper (", pricePosition.competitorCheaperPct, "%)"] }),
                                        (0, s.jsxs)("span", { className: "text-zinc-400 flex items-center gap-1.5", children: ["● Equal (", pricePosition.equalPricePct, "%)"] })
                                      ]
                                    }),
                                    (0, s.jsxs)("div", {
                                      className: "w-full h-3 bg-black rounded-full overflow-hidden flex",
                                      children: [
                                        (0, s.jsx)("div", { style: { width: pricePosition.merchantCheaperPct + "%" }, className: "h-full bg-emerald-500", title: "You Cheaper" }),
                                        (0, s.jsx)("div", { style: { width: pricePosition.competitorCheaperPct + "%" }, className: "h-full bg-red-500", title: "Competitor Cheaper" }),
                                        (0, s.jsx)("div", { style: { width: pricePosition.equalPricePct + "%" }, className: "h-full bg-zinc-600", title: "Equal Price" })
                                      ]
                                    })
                                  ]
                                }),
                                (0, s.jsxs)("div", {
                                  className: "grid grid-cols-2 gap-4 pt-2 border-t border-zinc-800/80",
                                  children: [
                                    (0, s.jsxs)("div", {
                                      className: "space-y-1",
                                      children: [
                                        (0, s.jsx)("p", { className: "text-xs text-zinc-500 uppercase tracking-wider font-semibold", children: "Median Price Gap" }),
                                        (0, s.jsx)("p", {
                                          className: "text-xl font-bold font-mono " + (pricePosition.medianPriceGap < 0 ? "text-emerald-400" : pricePosition.medianPriceGap > 0 ? "text-red-400" : "text-white"),
                                          children: pricePosition.medianPriceGap > 0 ? "+" + pricePosition.medianPriceGap + "%" : pricePosition.medianPriceGap + "%"
                                        }),
                                        (0, s.jsxs)("p", { className: "text-[11px] text-zinc-500", children: ["Vs ", selectedCompetitor?.name || "competitor", " price"] })
                                      ]
                                    }),
                                    (0, s.jsxs)("div", {
                                      className: "space-y-1",
                                      children: [
                                        (0, s.jsx)("p", { className: "text-xs text-zinc-500 uppercase tracking-wider font-semibold", children: "Average Price Gap" }),
                                        (0, s.jsx)("p", {
                                          className: "text-xl font-bold font-mono " + (pricePosition.avgPriceGap < 0 ? "text-emerald-400" : pricePosition.avgPriceGap > 0 ? "text-red-400" : "text-white"),
                                          children: pricePosition.avgPriceGap > 0 ? "+" + pricePosition.avgPriceGap + "%" : pricePosition.avgPriceGap + "%"
                                        }),
                                        (0, s.jsx)("p", { className: "text-[11px] text-zinc-500", children: "Catalog-wide mean differential" })
                                      ]
                                    })
                                  ]
                                })
                              ]
                            })
                          ) : (
                            (0, s.jsx)("div", { className: "py-8 text-center text-sm text-zinc-500", children: selectedCompetitor ? "No verified matched product prices available for " + selectedCompetitor.name + "." : "No matched competitor selected." })
                          )
                        ]
                      }),

                      // Competitive Advantage Card
                      (0, s.jsxs)("div", {
                        className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4",
                        children: [
                          (0, s.jsxs)("div", {
                            className: "flex items-center justify-between border-b border-zinc-800 pb-3",
                            children: [
                              (0, s.jsx)("h3", { className: "text-sm font-bold text-white uppercase tracking-wider", children: "Competitive Advantage" }),
                              (0, s.jsxs)("span", {
                                className: "text-xs px-2.5 py-1 rounded-md font-semibold font-mono " + (competitiveAdvantage.netPriceAdvantage >= 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"),
                                children: ["Net Advantage: ", competitiveAdvantage.netPriceAdvantage > 0 ? "+" + competitiveAdvantage.netPriceAdvantage : competitiveAdvantage.netPriceAdvantage]
                              })
                            ]
                          }),
                          (0, s.jsxs)("div", {
                            className: "grid grid-cols-3 gap-4 pt-2",
                            children: [
                              (0, s.jsxs)("div", {
                                className: "bg-black border border-zinc-800 rounded-lg p-4 space-y-1 text-center",
                                children: [
                                  (0, s.jsx)("p", { className: "text-xs text-zinc-500 font-semibold uppercase", children: "Price Advantage" }),
                                  (0, s.jsx)("p", { className: "text-2xl font-black text-emerald-400 font-mono", children: competitiveAdvantage.priceAdvantageCount }),
                                  (0, s.jsx)("p", { className: "text-[11px] text-zinc-500", children: "Products cheaper" })
                                ]
                              }),
                              (0, s.jsxs)("div", {
                                className: "bg-black border border-zinc-800 rounded-lg p-4 space-y-1 text-center",
                                children: [
                                  (0, s.jsx)("p", { className: "text-xs text-zinc-500 font-semibold uppercase", children: "Competitive Loss" }),
                                  (0, s.jsx)("p", { className: "text-2xl font-black text-red-400 font-mono", children: competitiveAdvantage.competitiveLossCount }),
                                  (0, s.jsx)("p", { className: "text-[11px] text-zinc-500", children: "Competitor cheaper" })
                                ]
                              }),
                              (0, s.jsxs)("div", {
                                className: "bg-black border border-zinc-800 rounded-lg p-4 space-y-1 text-center",
                                children: [
                                  (0, s.jsx)("p", { className: "text-xs text-zinc-500 font-semibold uppercase", children: "Equal Price" }),
                                  (0, s.jsx)("p", { className: "text-2xl font-black text-zinc-300 font-mono", children: competitiveAdvantage.equalCount }),
                                  (0, s.jsx)("p", { className: "text-[11px] text-zinc-500", children: "Parity items" })
                                ]
                              })
                            ]
                          }),
                          (0, s.jsxs)("div", {
                            className: "pt-2 text-xs text-zinc-400 bg-zinc-950/60 p-3 rounded-lg border border-zinc-800",
                            children: [
                              "💡 ",
                              (0, s.jsx)("span", { className: "font-semibold text-zinc-200", children: "Recommendation:" }),
                              " ",
                              competitiveAdvantage.netPriceAdvantage >= 0
                                ? "Your store leads on " + competitiveAdvantage.priceAdvantageCount + " products against " + (selectedCompetitor?.name || "competitor") + ". Monitor margin adjustments."
                                : (selectedCompetitor?.name || "Competitor") + " holds price advantages on " + competitiveAdvantage.competitiveLossCount + " items. Review top margin opportunities."
                            ]
                          })
                        ]
                      })
                    ]
                  })
                ),

                // 3. 30-Day Movement Graph
                (0, s.jsxs)("div", {
                  className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-zinc-800 pb-3",
                      children: [
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("h3", { className: "text-base font-bold text-white tracking-tight", children: "30-Day Competitive Movement" }),
                            (0, s.jsx)("p", { className: "text-xs text-zinc-400 mt-0.5", children: "Daily count of verified price-change events across matched products." }),
                            (0, s.jsxs)("p", { className: "text-[11px] text-zinc-500 mt-0.5", children: ["Line height represents event count, not price amount. Scoped to ", selectedCompetitor?.name || "competitor", " drops/increases & store-wide changes."] })
                          ]
                        }),
                        (0, s.jsxs)("div", {
                          className: "flex items-center gap-4 text-xs shrink-0",
                          children: [
                            (0, s.jsxs)("span", {
                              className: "flex items-center gap-1.5 text-emerald-400 font-medium",
                              children: [(0, s.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" }), " ", selectedCompetitor?.name ? selectedCompetitor.name + " Drops" : "Competitor Drops"]
                            }),
                            (0, s.jsxs)("span", {
                              className: "flex items-center gap-1.5 text-indigo-400 font-medium",
                              children: [(0, s.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" }), " ", selectedCompetitor?.name ? selectedCompetitor.name + " Increases" : "Competitor Increases"]
                            }),
                            (0, s.jsxs)("span", {
                              className: "flex items-center gap-1.5 text-purple-400 font-medium",
                              children: [(0, s.jsx)("span", { className: "w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" }), " Store Changes"]
                            })
                          ]
                        })
                      ]
                    }),
                    movementHistory.hasEvents ? (
                      (0, s.jsxs)("div", {
                        className: "w-full bg-black rounded-xl p-4 relative",
                        onMouseLeave: function() { setHoveredIndex(null); },
                        children: [
                          hoveredIndex !== null && timeSeries[hoveredIndex] && (function() {
                            var pt = timeSeries[hoveredIndex];
                            var rawDate = pt.date ? new Date(pt.date + "T00:00:00Z") : null;
                            var dateStr = rawDate && !isNaN(rawDate.getTime())
                              ? rawDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
                              : pt.label;
                            var compName = selectedCompetitor?.name || "Competitor";
                            var pctX = (getPtX(hoveredIndex) / 660) * 100;
                            return (0, s.jsx)("div", {
                              className: "absolute z-20 pointer-events-none transition-all duration-75",
                              style: {
                                top: "16px",
                                left: Math.max(15, Math.min(85, pctX)) + "%",
                                transform: pctX > 75 ? "translateX(-100%)" : pctX < 25 ? "translateX(0%)" : "translateX(-50%)"
                              },
                              children: (0, s.jsxs)("div", {
                                className: "bg-zinc-950/95 border border-zinc-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md min-w-[210px] space-y-2 font-sans",
                                children: [
                                  (0, s.jsxs)("div", {
                                    className: "border-b border-zinc-800 pb-1.5 flex items-center justify-between",
                                    children: [
                                      (0, s.jsx)("span", { className: "text-[11px] font-bold text-zinc-400 uppercase tracking-wider", children: "Date" }),
                                      (0, s.jsx)("span", { className: "text-xs font-semibold text-white font-mono", children: dateStr })
                                    ]
                                  }),
                                  (0, s.jsxs)("div", {
                                    className: "space-y-1.5 text-xs",
                                    children: [
                                      (0, s.jsxs)("div", {
                                        className: "flex items-center justify-between gap-3",
                                        children: [
                                          (0, s.jsxs)("span", {
                                            className: "text-emerald-400 flex items-center gap-1.5 truncate",
                                            children: [
                                              (0, s.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-500 shrink-0" }),
                                              (0, s.jsx)("span", { className: "truncate", children: compName + " Drops" })
                                            ]
                                          }),
                                          (0, s.jsxs)("span", {
                                            className: "font-mono font-bold text-emerald-300 shrink-0",
                                            children: [pt.competitorDrops, " ", pt.competitorDrops === 1 ? "product" : "products"]
                                          })
                                        ]
                                      }),
                                      (0, s.jsxs)("div", {
                                        className: "flex items-center justify-between gap-3",
                                        children: [
                                          (0, s.jsxs)("span", {
                                            className: "text-indigo-400 flex items-center gap-1.5 truncate",
                                            children: [
                                              (0, s.jsx)("span", { className: "w-2 h-2 rounded-full bg-indigo-500 shrink-0" }),
                                              (0, s.jsx)("span", { className: "truncate", children: compName + " Increases" })
                                            ]
                                          }),
                                          (0, s.jsxs)("span", {
                                            className: "font-mono font-bold text-indigo-300 shrink-0",
                                            children: [pt.competitorIncreases, " ", pt.competitorIncreases === 1 ? "product" : "products"]
                                          })
                                        ]
                                      }),
                                      (0, s.jsxs)("div", {
                                        className: "flex items-center justify-between gap-3",
                                        children: [
                                          (0, s.jsxs)("span", {
                                            className: "text-purple-400 flex items-center gap-1.5 truncate",
                                            children: [
                                              (0, s.jsx)("span", { className: "w-2 h-2 rounded-full bg-purple-500 shrink-0" }),
                                              (0, s.jsx)("span", { children: "Store Changes" })
                                            ]
                                          }),
                                          (0, s.jsxs)("span", {
                                            className: "font-mono font-bold text-purple-300 shrink-0",
                                            children: [pt.merchantChanges, " ", pt.merchantChanges === 1 ? "product" : "products"]
                                          })
                                        ]
                                      })
                                    ]
                                  }),
                                  (0, s.jsx)("div", {
                                    className: "pt-1.5 border-t border-zinc-800/80 text-[10px] text-zinc-500 text-center",
                                    children: "Daily count of verified price-change events"
                                  })
                                ]
                              })
                            });
                          })(),
                          (0, s.jsxs)("svg", {
                            viewBox: "0 0 660 180",
                            className: "w-full h-auto",
                            preserveAspectRatio: "xMidYMid meet",
                            children: [
                              (0, s.jsx)("text", { x: graphPad.left - 6, y: graphPad.top - 6, textAnchor: "end", fill: "#A1A1AA", fontSize: "9", fontWeight: "bold", fontFamily: "monospace", children: "Events" }),
                              [0, 0.25, 0.5, 0.75, 1].map(function(frac, idx) {
                                var y = graphPad.top + graphInnerH - frac * graphInnerH;
                                var val = Math.round(maxEvents * frac);
                                return (0, s.jsxs)("g", {
                                  children: [
                                    (0, s.jsx)("line", { x1: graphPad.left, y1: y, x2: 660 - graphPad.right, y2: y, stroke: "#27272A", strokeWidth: "1", strokeDasharray: "4 4" }),
                                    (0, s.jsx)("text", { x: graphPad.left - 6, y: y + 3, textAnchor: "end", fill: "#71717A", fontSize: "9", fontFamily: "monospace", children: val })
                                  ]
                                }, idx);
                              }),
                              hoveredIndex !== null && timeSeries[hoveredIndex] && (0, s.jsx)("line", {
                                x1: getPtX(hoveredIndex),
                                y1: graphPad.top,
                                x2: getPtX(hoveredIndex),
                                y2: graphPad.top + graphInnerH,
                                stroke: "#52525B",
                                strokeWidth: "1",
                                strokeDasharray: "2 2",
                                pointerEvents: "none"
                              }),
                              (0, s.jsx)("path", { d: dropsPath, fill: "none", stroke: "#10b981", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round" }),
                              timeSeries.map(function(d, i) {
                                return d.competitorDrops > 0 ? (0, s.jsx)("circle", { cx: getPtX(i), cy: getPtY(d.competitorDrops), r: "3", fill: "#10b981", stroke: "#09090B", strokeWidth: "1.5" }, "d_" + i) : null;
                              }),
                              (0, s.jsx)("path", { d: increasesPath, fill: "none", stroke: "#6366f1", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }),
                              timeSeries.map(function(d, i) {
                                return d.competitorIncreases > 0 ? (0, s.jsx)("circle", { cx: getPtX(i), cy: getPtY(d.competitorIncreases), r: "3", fill: "#6366f1", stroke: "#09090B", strokeWidth: "1.5" }, "i_" + i) : null;
                              }),
                              (0, s.jsx)("path", { d: merchantPath, fill: "none", stroke: "#a855f7", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: "3 3" }),
                              timeSeries.map(function(d, i) {
                                return d.merchantChanges > 0 ? (0, s.jsx)("circle", { cx: getPtX(i), cy: getPtY(d.merchantChanges), r: "3", fill: "#a855f7", stroke: "#09090B", strokeWidth: "1.5" }, "m_" + i) : null;
                              }),
                              hoveredIndex !== null && timeSeries[hoveredIndex] && (0, s.jsxs)("g", {
                                pointerEvents: "none",
                                children: [
                                  (0, s.jsx)("circle", { cx: getPtX(hoveredIndex), cy: getPtY(timeSeries[hoveredIndex].competitorDrops), r: "5.5", fill: "#10b981", stroke: "#FFFFFF", strokeWidth: "2" }),
                                  (0, s.jsx)("circle", { cx: getPtX(hoveredIndex), cy: getPtY(timeSeries[hoveredIndex].competitorIncreases), r: "5.5", fill: "#6366f1", stroke: "#FFFFFF", strokeWidth: "2" }),
                                  (0, s.jsx)("circle", { cx: getPtX(hoveredIndex), cy: getPtY(timeSeries[hoveredIndex].merchantChanges), r: "5.5", fill: "#a855f7", stroke: "#FFFFFF", strokeWidth: "2" })
                                ]
                              }),
                              timeSeries.filter(function(_, i) { return i % 5 === 0 || i === timeSeries.length - 1; }).map(function(d) {
                                var idx = timeSeries.findIndex(function(t) { return t.date === d.date; });
                                return (0, s.jsx)("text", { x: getPtX(idx), y: graphPad.top + graphInnerH + 16, textAnchor: "middle", fill: "#71717A", fontSize: "9", fontFamily: "monospace", children: d.label }, d.date);
                              }),
                              timeSeries.map(function(d, i) {
                                var sliceW = timeSeries.length > 1 ? graphInnerW / (timeSeries.length - 1) : graphInnerW;
                                var xStart = Math.max(graphPad.left, getPtX(i) - sliceW / 2);
                                return (0, s.jsx)("rect", {
                                  x: xStart,
                                  y: graphPad.top,
                                  width: sliceW,
                                  height: graphInnerH,
                                  fill: "transparent",
                                  className: "cursor-pointer",
                                  onMouseEnter: function() { setHoveredIndex(i); },
                                  onTouchStart: function() { setHoveredIndex(i); }
                                }, "hit_" + i);
                              })
                            ]
                          }),
                          (0, s.jsxs)("div", {
                            className: "flex items-center justify-between text-xs text-zinc-500 pt-2 px-2 border-t border-zinc-800/80 mt-1",
                            children: [
                              (0, s.jsxs)("span", { children: ["Rolling 30-Day Window: ", timeSeries[0]?.label, " → ", timeSeries[timeSeries.length - 1]?.label] }),
                              (0, s.jsxs)("span", { className: "font-mono text-zinc-400", children: ["Total 30d Movements: ", recentActivity.priceShifts30d] })
                            ]
                          })
                        ]
                      })
                    ) : (
                      (0, s.jsxs)("div", {
                        className: "w-full bg-black rounded-xl p-10 text-center space-y-2",
                        children: [
                          (0, s.jsx)("p", { className: "text-sm font-semibold text-zinc-300", children: "No verified competitive price shifts recorded yet." }),
                          (0, s.jsxs)("p", { className: "text-xs text-zinc-500 max-w-md mx-auto", children: ["Verified price shifts for ", selectedCompetitor?.name || "competitor", " will appear automatically when price changes are detected on matched catalog items."] })
                        ]
                      })
                    )
                  ]
                }),

                // 4. Recent Competitive Activity
                (0, s.jsxs)("div", {
                  className: "space-y-3",
                  children: [
                    (0, s.jsx)("h2", {
                      className: "text-xs font-bold text-zinc-500 uppercase tracking-wider",
                      children: "Recent Activity"
                    }),
                    (0, s.jsxs)("div", {
                      className: "grid grid-cols-1 md:grid-cols-3 gap-6",
                      children: [
                        (0, s.jsxs)("div", {
                          className: "bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5",
                          children: [
                            (0, s.jsx)("p", { className: "text-xs font-semibold text-zinc-500 uppercase tracking-wider", children: "Price Shifts (30 Days)" }),
                            (0, s.jsxs)("p", { className: "text-2xl font-black text-white font-mono", children: [recentActivity.priceShifts30d, " ", (0, s.jsx)("span", { className: "text-xs font-normal text-zinc-500", children: "events" })] }),
                            (0, s.jsxs)("p", { className: "text-xs text-zinc-500", children: ["Verified price changes vs ", selectedCompetitor?.name || "competitor"] })
                          ]
                        }),
                        (0, s.jsxs)("div", {
                          className: "bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5",
                          children: [
                            (0, s.jsx)("p", { className: "text-xs font-semibold text-zinc-500 uppercase tracking-wider", children: "Newly Cheaper (7 Days)" }),
                            (0, s.jsxs)("p", { className: "text-2xl font-black text-emerald-400 font-mono", children: ["+", recentActivity.newlyCheaperCount, " ", (0, s.jsx)("span", { className: "text-xs font-normal text-zinc-500", children: "items" })] }),
                            (0, s.jsxs)("p", { className: "text-xs text-zinc-500", children: ["Your matched products gaining an advantage vs ", selectedCompetitor?.name || "competitor"] })
                          ]
                        }),
                        (0, s.jsxs)("div", {
                          className: "bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-1.5",
                          children: [
                            (0, s.jsx)("p", { className: "text-xs font-semibold text-zinc-500 uppercase tracking-wider", children: "Newly More Expensive (7 Days)" }),
                            (0, s.jsxs)("p", { className: "text-2xl font-black text-red-400 font-mono", children: [recentActivity.newlyMoreExpensiveCount, " ", (0, s.jsx)("span", { className: "text-xs font-normal text-zinc-500", children: "items" })] }),
                            (0, s.jsxs)("p", { className: "text-xs text-zinc-500", children: [selectedCompetitor?.name || "Competitor", " undercutting your matched-product prices"] })
                          ]
                        })
                      ]
                    })
                  ]
                }),

                // 5. Competitor Breakdown (ALL Verified Matched Competitors Overview)
                (0, s.jsxs)("div", {
                  className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "flex items-center justify-between border-b border-zinc-800 pb-3",
                      children: [
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("h3", { className: "text-base font-bold text-white tracking-tight", children: "Competitor Breakdown" }),
                            (0, s.jsx)("p", { className: "text-xs text-zinc-400 mt-0.5", children: "Store-wide overview across all verified competitors" })
                          ]
                        }),
                        (0, s.jsxs)("span", { className: "text-xs text-zinc-500 font-mono", children: [competitorBreakdown.length, " Active Competitors"] })
                      ]
                    }),
                    competitorBreakdown.length > 0 ? (
                      (0, s.jsx)("div", {
                        className: "grid grid-cols-1 md:grid-cols-2 gap-4",
                        children: competitorBreakdown.map(function(comp) {
                          return (0, s.jsxs)("div", {
                            className: "bg-black border border-zinc-800 rounded-xl p-5 space-y-3",
                            children: [
                              (0, s.jsxs)("div", {
                                className: "flex items-center justify-between",
                                children: [
                                  (0, s.jsx)("p", { className: "text-sm font-bold text-white truncate", children: comp.name }),
                                  (0, s.jsxs)("span", { className: "text-xs text-zinc-500 font-mono", children: [comp.matchedCount, " matched items"] })
                                ]
                              }),
                              comp.isCurrencyCompatible ? (
                                (0, s.jsxs)("div", {
                                  className: "grid grid-cols-3 gap-2 pt-1 border-t border-zinc-900",
                                  children: [
                                    (0, s.jsxs)("div", {
                                      className: "space-y-0.5",
                                      children: [
                                        (0, s.jsx)("p", { className: "text-[10px] text-zinc-500 uppercase font-semibold", children: "You Cheaper" }),
                                        (0, s.jsxs)("p", { className: "text-sm font-bold text-emerald-400 font-mono", children: [comp.youCheaperPct != null ? comp.youCheaperPct + "%" : "—"] })
                                      ]
                                    }),
                                    (0, s.jsxs)("div", {
                                      className: "space-y-0.5",
                                      children: [
                                        (0, s.jsx)("p", { className: "text-[10px] text-zinc-500 uppercase font-semibold", children: "They Cheaper" }),
                                        (0, s.jsxs)("p", { className: "text-sm font-bold text-red-400 font-mono", children: [comp.theyCheaperPct != null ? comp.theyCheaperPct + "%" : "—"] })
                                      ]
                                    }),
                                    (0, s.jsxs)("div", {
                                      className: "space-y-0.5",
                                      children: [
                                        (0, s.jsx)("p", { className: "text-[10px] text-zinc-500 uppercase font-semibold", children: "Median Gap" }),
                                        (0, s.jsx)("p", {
                                          className: "text-sm font-bold font-mono " + (comp.medianGapPct < 0 ? "text-emerald-400" : comp.medianGapPct > 0 ? "text-red-400" : "text-white"),
                                          children: comp.medianGapPct != null ? (comp.medianGapPct > 0 ? "+" + comp.medianGapPct + "%" : comp.medianGapPct + "%") : "—"
                                        })
                                      ]
                                    })
                                  ]
                                })
                              ) : (
                                (0, s.jsxs)("div", {
                                  className: "bg-zinc-950/80 border border-zinc-800/80 rounded-lg p-2.5 text-center space-y-1",
                                  children: [
                                    (0, s.jsxs)("span", {
                                      className: "inline-block text-[10px] uppercase font-bold text-amber-400 tracking-wider",
                                      children: ["Currency Mismatch (", comp.originalCurrency, " vs ", selectedStore?.currency, ")"]
                                    }),
                                    (0, s.jsx)("p", { className: "text-[11px] text-zinc-400", children: "Price comparisons disabled until comparison currency is selected." })
                                  ]
                                })
                              ),
                              (0, s.jsxs)("div", {
                                className: "flex items-center justify-between text-[11px] text-zinc-500 pt-1 border-t border-zinc-900",
                                children: [
                                  (0, s.jsxs)("span", { children: ["30d Price Shifts: ", (0, s.jsx)("strong", { className: "text-zinc-300 font-mono", children: comp.recentChangesCount })] }),
                                  (0, s.jsxs)("span", { children: ["Avg Gap: ", (0, s.jsx)("strong", { className: "text-zinc-300 font-mono", children: comp.isCurrencyCompatible && comp.avgGapPct != null ? (comp.avgGapPct > 0 ? "+" + comp.avgGapPct + "%" : comp.avgGapPct + "%") : "—" })] })
                                ]
                              })
                            ]
                          }, comp.id);
                        })
                      })
                    ) : (
                      (0, s.jsx)("div", { className: "py-8 text-center text-sm text-zinc-500", children: "No active competitors found for this store. Add competitors in the Competitors tab." })
                    )
                  ]
                }),

                // 6. Variant Competitive Position
                (0, s.jsxs)("div", {
                  className: "bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "flex items-center justify-between border-b border-zinc-800 pb-3",
                      children: [
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("h3", { className: "text-base font-bold text-white tracking-tight", children: "Variant Competitive Position" }),
                            (0, s.jsxs)("p", { className: "text-xs text-zinc-400 mt-0.5", children: ["Variant-level price comparisons against ", selectedCompetitor?.name || "selected competitor"] })
                          ]
                        }),
                        (0, s.jsxs)("span", { className: "text-xs text-zinc-500 font-mono", children: [variantPosition.length, " Variant Comparisons"] })
                      ]
                    }),
                    variantPosition.length > 0 ? (
                      (0, s.jsx)("div", {
                        style: { maxHeight: "420px" },
                        className: "max-h-[420px] overflow-y-auto pr-2 space-y-2 rounded-lg scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-zinc-900/40",
                        children: variantPosition.map(function(v) {
                          return (0, s.jsxs)("div", {
                            className: "flex flex-col sm:flex-row sm:items-center sm:justify-between bg-black border border-zinc-800 rounded-lg p-3.5 gap-2 hover:border-zinc-700 transition",
                            children: [
                              (0, s.jsxs)("div", {
                                className: "min-w-0 flex-1",
                                children: [
                                  (0, s.jsx)("p", { className: "text-sm font-semibold text-zinc-200 truncate", children: v.productTitle }),
                                  (0, s.jsxs)("p", {
                                    className: "text-xs text-zinc-500 font-mono mt-0.5",
                                    children: [v.variantTitle, " • SKU: ", v.sku, " • vs ", (0, s.jsx)("span", { className: "text-zinc-300", children: v.competitorName })]
                                  })
                                ]
                              }),
                              (0, s.jsxs)("div", {
                                className: "flex items-center gap-4 shrink-0",
                                children: [
                                  (0, s.jsxs)("div", {
                                    className: "text-right font-mono text-xs",
                                    children: [
                                      (0, s.jsxs)("p", {
                                        className: "text-zinc-200 font-semibold",
                                        children: [
                                          v.merchantCurrencySymbol || currencySymbol,
                                          v.merchantPrice != null && !isNaN(Number(v.merchantPrice)) ? Number(v.merchantPrice).toFixed(2) : "—",
                                          v.merchantCurrency && v.merchantCurrency !== "UNKNOWN" ? " (" + v.merchantCurrency + ")" : ""
                                        ]
                                      }),
                                      (0, s.jsxs)("p", {
                                        className: "text-zinc-500",
                                        children: [
                                          "vs ",
                                          v.competitorCurrencySymbol || "",
                                          v.competitorPrice != null && !isNaN(Number(v.competitorPrice)) ? Number(v.competitorPrice).toFixed(2) : "—",
                                          v.competitorCurrency ? " (" + v.competitorCurrency + ")" : ""
                                        ]
                                      })
                                    ]
                                  }),
                                  v.isComparable && v.gapPct != null && !isNaN(Number(v.gapPct)) ? (
                                    (0, s.jsx)("span", {
                                      className: "text-xs font-semibold px-2.5 py-1 rounded-md font-mono " + (Number(v.gapPct) < 0 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : Number(v.gapPct) > 0 ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-zinc-800 text-zinc-300"),
                                      children: Number(v.gapPct) > 0 ? "+" + Number(v.gapPct) + "%" : Number(v.gapPct) + "%"
                                    })
                                  ) : (
                                    (0, s.jsx)("span", {
                                      className: "text-[11px] font-medium px-2.5 py-1 rounded-md bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono",
                                      children: "Different Currencies"
                                    })
                                  )
                                ]
                              })
                            ]
                          }, v.id);
                        })
                      })
                    ) : (
                      (0, s.jsx)("div", { className: "py-8 text-center text-sm text-zinc-500", children: selectedCompetitor ? "No verified variant comparisons available for " + selectedCompetitor.name + "." : "No matched competitor selected." })
                    )
                  ]
                })
              ]
            })
          )
        ]
      });
    }
  }
}, function(e) {
  e.O(0, [971, 117, 744], function() { return e(e.s = 3215); });
  _N_E = e.O();
}]);