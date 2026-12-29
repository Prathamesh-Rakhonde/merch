const API_BASE = (typeof window !== "undefined" && window.location.port === "3000" ? "http://localhost:3001" : "");

(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([[1], {
  4649: function(e, t, i) {
    Promise.resolve().then(i.bind(i, 1050));
  },
  1050: function(e, t, i) {
    "use strict";
    i.r(t);
    i.d(t, {
      default: function() { return BriefArchivePage; }
    });
    var r = i(7437);
    var s = i(2265);
    var n = i(1456);

    function parseBold(text) {
      return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, idx) =>
        chunk.startsWith("**") && chunk.endsWith("**")
          ? (0, r.jsx)("strong", { className: "text-white font-semibold", children: chunk.slice(2, -2) }, idx)
          : chunk
      );
    }

    function renderMarkdown(content) {
      if (!content) return null;
      var lines = content.split("\n");
      var elements = [];
      var currentList = [];

      function flushList() {
        if (currentList.length > 0) {
          elements.push(
            (0, r.jsx)(
              "ul",
              {
                className: "space-y-1.5 my-2.5 list-disc list-inside text-sm text-zinc-300",
                children: currentList.map((item, idx) =>
                  (0, r.jsx)("li", { className: "leading-relaxed", children: parseBold(item) }, idx)
                )
              },
              "ul-" + elements.length
            )
          );
          currentList = [];
        }
      }

      lines.forEach((line, idx) => {
        var trimmed = line.trim();
        if (trimmed.startsWith("### ")) {
          flushList();
          elements.push(
            (0, r.jsx)(
              "h3",
              { className: "text-base font-bold text-white mt-5 mb-2 flex items-center gap-2", children: parseBold(trimmed.slice(4)) },
              idx
            )
          );
        } else if (trimmed.startsWith("## ")) {
          flushList();
          elements.push(
            (0, r.jsx)(
              "h2",
              { className: "text-lg font-bold text-white mt-6 mb-3 border-b border-zinc-800/80 pb-2", children: parseBold(trimmed.slice(3)) },
              idx
            )
          );
        } else if (trimmed.startsWith("> ")) {
          flushList();
          elements.push(
            (0, r.jsx)(
              "blockquote",
              { className: "border-l-2 border-emerald-500/50 bg-emerald-950/20 pl-4 py-2 my-3 text-sm text-zinc-300 italic rounded-r", children: parseBold(trimmed.slice(2)) },
              idx
            )
          );
        } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          currentList.push(trimmed.slice(2));
        } else if (trimmed === "") {
          flushList();
        } else {
          flushList();
          elements.push(
            (0, r.jsx)(
              "p",
              { className: "text-sm text-zinc-300 leading-relaxed mb-3", children: parseBold(trimmed) },
              idx
            )
          );
        }
      });
      flushList();
      return elements;
    }

    function BriefArchivePage() {
      var [briefs, setBriefs] = (0, s.useState)([]);
      var [selectedBrief, setSelectedBrief] = (0, s.useState)(null);
      var [loading, setLoading] = (0, s.useState)(true);
      var [generating, setGenerating] = (0, s.useState)(false);
      var [sendingEmail, setSendingEmail] = (0, s.useState)(false);
      var [emailStatus, setEmailStatus] = (0, s.useState)(null);
      var [expandedDates, setExpandedDates] = (0, s.useState)({});

      var fetchHistory = () => {
        return fetch(API_BASE + "/api/briefs/history", { credentials: "include" })
          .then((res) => res.json())
          .then((data) => {
            var items = data.briefs || [];
            setBriefs(items);
            if (items.length > 0) {
              setSelectedBrief((prev) => {
                if (prev && items.some((b) => b.id === prev.id)) {
                  return items.find((b) => b.id === prev.id);
                }
                return items[0];
              });
              setExpandedDates((prev) => {
                var next = { ...prev };
                items.forEach((b) => {
                  var dt = new Date(b.createdAt || b.periodStart);
                  var k = dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
                  if (next[k] === undefined) {
                    next[k] = true;
                  }
                });
                return next;
              });
            }
          })
          .catch((err) => {
            console.error("Failed to load brief history:", err);
          });
      };

      (0, s.useEffect)(() => {
        fetchHistory().finally(() => setLoading(false));
      }, []);

      var handleGenerate = async () => {
        setGenerating(true);
        try {
          await fetch(API_BASE + "/api/briefs/today?refresh=true", { credentials: "include" });
          await fetchHistory();
        } catch (e) {
          console.error(e);
        } finally {
          setGenerating(false);
        }
      };

      var handleSendEmail = async () => {
        if (!selectedBrief) return;
        setSendingEmail(true);
        setEmailStatus(null);
        try {
          var res = await fetch(API_BASE + "/api/briefs/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ briefId: selectedBrief.id }),
          });
          if (res.ok) {
            setEmailStatus("success");
          } else {
            setEmailStatus("error");
          }
          setTimeout(() => setEmailStatus(null), 3000);
        } catch (e) {
          setEmailStatus("error");
          setTimeout(() => setEmailStatus(null), 3000);
        } finally {
          setSendingEmail(false);
        }
      };

      var toggleDateExpand = (dateKey) => {
        setExpandedDates((prev) => ({
          ...prev,
          [dateKey]: !prev[dateKey],
        }));
      };

      var grouped = (0, s.useMemo)(() => {
        var groups = [];
        var map = new Map();
        briefs.forEach((b) => {
          var dt = new Date(b.createdAt || b.periodStart);
          var key = dt.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          if (!map.has(key)) {
            var entry = { dateKey: key, dateObj: dt, items: [] };
            map.set(key, entry);
            groups.push(entry);
          }
          map.get(key).items.push(b);
        });
        return groups;
      }, [briefs]);

      return (0, r.jsxs)("div", {
        className: "space-y-6 max-w-7xl animate-fade-up w-full",
        children: [
          // Top Header Bar
          (0, r.jsxs)("div", {
            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800",
            children: [
              (0, r.jsxs)("div", {
                children: [
                  (0, r.jsxs)("h1", {
                    className: "text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3",
                    children: [
                      "Brief Archive",
                      (0, r.jsx)("span", {
                        className: "text-xs font-medium text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full",
                        children: "Rolling 7-Day Window",
                      }),
                    ],
                  }),
                  (0, r.jsx)("p", {
                    className: "text-zinc-400 text-xs sm:text-sm mt-1",
                    children: "Historical AI intelligence summaries and past recommendations across a rolling 7-day retention window.",
                  }),
                ],
              }),
              (0, r.jsx)("button", {
                onClick: handleGenerate,
                disabled: generating,
                className: "bg-white hover:bg-zinc-200 text-black font-semibold px-5 py-2.5 rounded-lg text-sm transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed active:scale-95 duration-150 shrink-0 flex items-center gap-2",
                children: [
                  generating
                    ? (0, r.jsxs)(r.Fragment, {
                        children: [
                          (0, r.jsx)("span", { className: "w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" }),
                          "Generating Brief...",
                        ],
                      })
                    : "Generate Today's Brief",
                ],
              }),
            ],
          }),

          // Desktop Two-Column Master-Detail Layout
          (0, r.jsxs)("div", {
            style: {
              display: "flex",
              flexDirection: "row",
              flexWrap: "wrap",
              gap: "1.5rem",
              alignItems: "flex-start",
              width: "100%",
            },
            children: [
              // Left Master Column: Archive Timeline (32% width, min 300px, max 360px on desktop)
              (0, r.jsxs)("div", {
                style: {
                  flex: "0 0 320px",
                  maxWidth: "360px",
                  minWidth: "280px",
                },
                className: "w-full bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-170px)] shadow-lg custom-scrollbar",
                children: [
                  (0, r.jsxs)("div", {
                    className: "flex items-center justify-between pb-3 border-b border-zinc-800",
                    children: [
                      (0, r.jsxs)("div", {
                        className: "flex items-center gap-2",
                        children: [
                          (0, r.jsx)("div", { className: "w-2 h-2 rounded-full bg-indigo-500" }),
                          (0, r.jsx)("p", {
                            className: "text-xs font-bold text-zinc-300 uppercase tracking-wider",
                            children: "Archive Timeline",
                          }),
                        ],
                      }),
                      (0, r.jsxs)("span", {
                        className: "text-[11px] font-mono text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700/60",
                        children: [briefs.length, briefs.length === 1 ? " brief" : " briefs"],
                      }),
                    ],
                  }),

                  loading
                    ? (0, r.jsx)("div", {
                        className: "space-y-2.5 animate-pulse py-2",
                        children: [0, 1, 2, 3].map((idx) =>
                          (0, r.jsx)("div", { className: "h-14 bg-zinc-800/80 rounded-lg" }, idx)
                        ),
                      })
                    : briefs.length === 0
                    ? (0, r.jsx)("div", {
                        className: "py-8 text-center text-zinc-500 text-xs",
                        children: "No archived briefs in the 7-day retention window.",
                      })
                    : (0, r.jsx)("div", {
                        className: "space-y-2.5",
                        children: grouped.map((grp) => {
                          var isExpanded = expandedDates[grp.dateKey] !== false;
                          var hasActive = grp.items.some((b) => (selectedBrief == null ? void 0 : selectedBrief.id) === b.id);
                          return (0, r.jsxs)(
                            "div",
                            {
                              className: "border border-zinc-800 rounded-lg overflow-hidden bg-zinc-950/60 transition-all",
                              children: [
                                // Date Group Header Button
                                (0, r.jsxs)("button", {
                                  onClick: () => toggleDateExpand(grp.dateKey),
                                  className: "w-full flex items-center justify-between p-2.5 text-left bg-zinc-900/80 hover:bg-zinc-800 transition-colors border-b border-zinc-800/80",
                                  children: [
                                    (0, r.jsxs)("div", {
                                      className: "flex items-center gap-2",
                                      children: [
                                        (0, r.jsx)("span", {
                                          className: "text-zinc-400 text-xs transition-transform duration-150 inline-block " + (isExpanded ? "rotate-90" : ""),
                                          children: "▶",
                                        }),
                                        (0, r.jsx)("span", {
                                          className: "text-xs font-semibold " + (hasActive ? "text-indigo-300" : "text-zinc-200"),
                                          children: grp.dateKey,
                                        }),
                                      ],
                                    }),
                                    (0, r.jsxs)("span", {
                                      className:
                                        "text-[10px] font-mono " +
                                        (hasActive
                                          ? "text-indigo-400 bg-indigo-500/10 border-indigo-500/30"
                                          : "text-zinc-400 bg-zinc-800 border-zinc-700/50") +
                                        " px-1.5 py-0.5 rounded border",
                                      children: [grp.items.length, grp.items.length === 1 ? " brief" : " briefs"],
                                    }),
                                  ],
                                }),

                                // Expandable Timestamps List
                                isExpanded &&
                                  (0, r.jsx)("div", {
                                    className: "p-1.5 space-y-1 bg-zinc-950/40",
                                    children: grp.items.map((item) => {
                                      var itemDate = new Date(item.createdAt || item.periodStart);
                                      var isSelected = (selectedBrief == null ? void 0 : selectedBrief.id) === item.id;
                                      return (0, r.jsxs)(
                                        "button",
                                        {
                                          onClick: () => setSelectedBrief(item),
                                          className:
                                            "w-full text-left px-3 py-2 rounded-md text-xs transition-all flex items-center justify-between " +
                                            (isSelected
                                              ? "bg-indigo-600/20 border border-indigo-500/60 text-white font-medium shadow-sm ring-1 ring-indigo-500/40"
                                              : "border border-transparent text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"),
                                          children: [
                                            (0, r.jsxs)("span", {
                                              className:
                                                "font-mono text-[11px] flex items-center gap-2 " +
                                                (isSelected ? "text-indigo-300" : "text-zinc-400"),
                                              children: [
                                                (0, r.jsx)("span", {
                                                  className:
                                                    "w-1.5 h-1.5 rounded-full " +
                                                    (isSelected
                                                      ? "bg-indigo-400 shadow-[0_0_6px_rgba(129,140,248,0.9)]"
                                                      : "bg-zinc-600"),
                                                }),
                                                itemDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
                                              ],
                                            }),
                                            (0, r.jsx)("span", {
                                              className: "text-[10px] font-mono " + (isSelected ? "text-indigo-400 font-semibold" : "text-zinc-500"),
                                              children: isSelected ? "Active" : "View",
                                            }),
                                          ],
                                        },
                                        item.id
                                      );
                                    }),
                                  }),
                              ],
                            },
                            grp.dateKey
                          );
                        }),
                      }),
                ],
              }),

              // Right Detail Column: Selected Brief Content (Takes remaining ~68% width)
              (0, r.jsx)("div", {
                style: {
                  flex: "1 1 500px",
                  minWidth: "320px",
                },
                className: "overflow-y-auto max-h-[calc(100vh-170px)] custom-scrollbar",
                children: selectedBrief
                  ? (0, r.jsxs)("div", {
                      className: "border-l-4 border-indigo-500 bg-zinc-900 border border-zinc-800 rounded-xl p-6 sm:p-8 space-y-6 shadow-xl",
                      children: [
                        // Detail Viewer Header
                        (0, r.jsxs)("div", {
                          className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800",
                          children: [
                            (0, r.jsxs)("div", {
                              className: "space-y-1",
                              children: [
                                (0, r.jsxs)("h2", {
                                  className: "text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2",
                                  children: [
                                    new Date(selectedBrief.createdAt || selectedBrief.periodStart).toLocaleDateString("en-US", {
                                      weekday: "long",
                                      month: "long",
                                      day: "numeric",
                                      year: "numeric",
                                    }) +
                                      " at " +
                                      new Date(selectedBrief.createdAt || selectedBrief.periodStart).toLocaleTimeString("en-US", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      }),
                                  ],
                                }),
                                (0, r.jsxs)("div", {
                                  className: "flex items-center gap-2 text-xs font-mono text-zinc-400",
                                  children: [
                                    (0, r.jsx)("span", { className: "w-2 h-2 rounded-full bg-emerald-500" }),
                                    "Immutable generation snapshot grounded on live telemetry",
                                  ],
                                }),
                              ],
                            }),
                            (0, r.jsxs)("div", {
                              className: "flex items-center gap-3 shrink-0",
                              children: [
                                (0, r.jsx)("button", {
                                  onClick: handleSendEmail,
                                  disabled: sendingEmail,
                                  className: "text-xs font-semibold text-zinc-200 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-3.5 py-2 rounded-lg transition-all flex items-center gap-2 disabled:opacity-50 active:scale-95 duration-150 shadow-sm",
                                  children: sendingEmail
                                    ? "Sending..."
                                    : emailStatus === "success"
                                    ? "✓ Sent"
                                    : emailStatus === "error"
                                    ? "✕ Error"
                                    : (0, r.jsxs)(r.Fragment, {
                                        children: [
                                          (0, r.jsx)(n.Z, { className: "w-3.5 h-3.5 shrink-0 text-zinc-400" }),
                                          "Email Brief",
                                        ],
                                      }),
                                }),
                                (0, r.jsx)("span", {
                                  className: "text-[11px] text-indigo-400 font-mono bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-md",
                                  children: "archived",
                                }),
                              ],
                            }),
                          ],
                        }),

                        // Detail Viewer Body (Daily Executive Summary & Prioritized Recommendation)
                        (0, r.jsx)("div", {
                          className: "max-w-none pt-1 text-zinc-300",
                          children: renderMarkdown(selectedBrief.summary),
                        }),
                      ],
                    })
                  : (0, r.jsx)("div", {
                      className: "flex flex-col items-center justify-center min-h-[400px] bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center",
                      children: [
                        (0, r.jsx)("p", { className: "text-base font-semibold text-zinc-400 mb-1", children: "No Brief Selected" }),
                        (0, r.jsx)("p", { className: "text-xs text-zinc-500", children: "Select a timestamp from the left archive timeline to view its contents." }),
                      ],
                    }),
              }),
            ],
          }),
        ],
      });
    }
  },
  8135: function(e, t, i) {
    "use strict";
    i.d(t, { Z: function() { return m; } });
    var r = i(2265);
    let s = function() {
      for (var e = arguments.length, t = Array(e), i = 0; i < e; i++) t[i] = arguments[i];
      return t.filter((e, t, i) => !!e && "" !== e.trim() && i.indexOf(e) === t).join(" ").trim();
    };
    let n = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
    let l = (e) => e.replace(/^([A-Z])|[\s-_]+(\w)/g, (e, t, i) => (i ? i.toUpperCase() : t.toLowerCase()));
    let a = (e) => {
      let t = l(e);
      return t.charAt(0).toUpperCase() + t.slice(1);
    };
    var c = {
      xmlns: "http://www.w3.org/2000/svg",
      width: 24,
      height: 24,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    };
    let o = (e) => {
      for (let t in e) if (t.startsWith("aria-") || "role" === t || "title" === t) return true;
      return false;
    };
    let d = (0, r.createContext)({});
    let h = () => (0, r.useContext)(d);
    let u = (0, r.forwardRef)((e, t) => {
      var i, n, l;
      let { color: a, size: d, strokeWidth: u, absoluteStrokeWidth: m, className: x = "", children: f, iconNode: p, ...b } = e;
      let { size: g = 24, strokeWidth: w = 2, absoluteStrokeWidth: y = false, color: v = "currentColor", className: N = "" } =
        null !== (i = h()) && void 0 !== i ? i : {};
      let j = (null != m ? m : y) ? 24 * Number(null != u ? u : w) / Number(null != d ? d : g) : null != u ? u : w;
      return (0, r.createElement)(
        "svg",
        {
          ref: t,
          ...c,
          width: null !== (n = null != d ? d : g) && void 0 !== n ? n : c.width,
          height: null !== (l = null != d ? d : g) && void 0 !== l ? l : c.height,
          stroke: null != a ? a : v,
          strokeWidth: j,
          className: s("lucide", N, x),
          ...(!f && !o(b) && { "aria-hidden": "true" }),
          ...b,
        },
        [
          ...p.map((e) => {
            let [t, i] = e;
            return (0, r.createElement)(t, i);
          }),
          ...(Array.isArray(f) ? f : [f]),
        ]
      );
    });
    let m = (e, t) => {
      let i = (0, r.forwardRef)((i, l) => {
        let { className: c, ...o } = i;
        return (0, r.createElement)(u, { ref: l, iconNode: t, className: s("lucide-" + n(a(e)), "lucide-" + e, c), ...o });
      });
      i.displayName = a(e);
      return i;
    };
  },
  1456: function(e, t, i) {
    "use strict";
    i.d(t, { Z: function() { return r; } });
    let r = (0, i(8135).Z)("mail", [
      ["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", key: "132q7q" }],
      ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2", key: "izxlao" }],
    ]);
  },
}, function(e) {
  e.O(0, [971, 117, 744], function() { return e(e.s = 4649); });
  _N_E = e.O();
}]);