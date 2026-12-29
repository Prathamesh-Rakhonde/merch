const API_BASE = (typeof window !== "undefined" && window.location.port === "3000" ? "http://localhost:3001" : "");

(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([[260], {
  3261: function(e, t, r) {
    Promise.resolve().then(r.bind(r, 8192));
  },
  8192: function(e, t, r) {
    "use strict";
    r.r(t);
    r.d(t, { default: function() { return SchedulerPage; } });
    var jsx = r(7437);
    var React = r(2265);

    function CheckCircleIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: [
          (0, jsx.jsx)("path", { d: "M21.801 10A10 10 0 1 1 17 3.335" }),
          (0, jsx.jsx)("path", { d: "m9 11 3 3L22 4" }),
        ],
      });
    }

    function AlertCircleIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: [
          (0, jsx.jsx)("circle", { cx: "12", cy: "12", r: "10" }),
          (0, jsx.jsx)("line", { x1: "12", x2: "12", y1: "8", y2: "12" }),
          (0, jsx.jsx)("line", { x1: "12", x2: "12.01", y1: "16", y2: "16" }),
        ],
      });
    }

    function ErrorCircleIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: [
          (0, jsx.jsx)("circle", { cx: "12", cy: "12", r: "10" }),
          (0, jsx.jsx)("path", { d: "M8 12h8" }),
        ],
      });
    }

    function SquareIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: (0, jsx.jsx)("rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }),
      });
    }

    function ClockIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: [
          (0, jsx.jsx)("circle", { cx: "12", cy: "12", r: "10" }),
          (0, jsx.jsx)("polyline", { points: "12 6 12 12 16 14" }),
        ],
      });
    }

    function SpinnerIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: [
          (0, jsx.jsx)("path", { d: "M12 2v4" }),
          (0, jsx.jsx)("path", { d: "m16.2 7.8 2.9-2.9" }),
          (0, jsx.jsx)("path", { d: "M18 12h4" }),
          (0, jsx.jsx)("path", { d: "m16.2 16.2 2.9 2.9" }),
          (0, jsx.jsx)("path", { d: "M12 18v4" }),
          (0, jsx.jsx)("path", { d: "m4.9 19.1 2.9-2.9" }),
          (0, jsx.jsx)("path", { d: "M2 12h4" }),
          (0, jsx.jsx)("path", { d: "m4.9 4.9 2.9 2.9" }),
        ],
      });
    }

    function PlayIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: (0, jsx.jsx)("polygon", { points: "5 3 19 12 5 21 5 3" }),
      });
    }

    function RefreshIcon({ className }) {
      return (0, jsx.jsx)("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className: className,
        children: [
          (0, jsx.jsx)("path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }),
          (0, jsx.jsx)("path", { d: "M21 3v5h-5" }),
          (0, jsx.jsx)("path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }),
          (0, jsx.jsx)("path", { d: "M8 16H3v5" }),
        ],
      });
    }

    function StatusBadge({ status }) {
      let icon = status === "COMPLETED" ? CheckCircleIcon : status === "PARTIAL" ? AlertCircleIcon : ErrorCircleIcon;
      let badgeClass =
        status === "COMPLETED"
          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
          : status === "PARTIAL"
          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
          : status === "FAILED"
          ? "bg-red-500/10 text-red-400 border-red-500/20"
          : "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";

      return (0, jsx.jsxs)("span", {
        className: "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border " + badgeClass,
        children: [(0, jsx.jsx)(icon, { className: "w-3 h-3" }), status],
      });
    }

    function SchedulerPage() {
      let [logs, setLogs] = React.useState([]);
      let [loading, setLoading] = React.useState(true);
      let [errorNotice, setErrorNotice] = React.useState(null);
      let [crawling, setCrawling] = React.useState(false);
      let [refreshing, setRefreshing] = React.useState(false);

      let fetchLogs = React.useCallback(async () => {
        try {
          let [resLogs, resQueue] = await Promise.all([
            fetch(API_BASE + "/api/cron/logs?t=" + Date.now(), {
              credentials: "include",
              cache: "no-store",
            }),
            fetch(API_BASE + "/api/cron/crawl?status=queue&t=" + Date.now(), {
              credentials: "include",
              cache: "no-store",
            }).catch(() => null),
          ]);
          if (resLogs && resLogs.ok) {
            let data = await resLogs.json();
            let items = Array.isArray(data) ? data : Array.isArray(data?.logs) ? data.logs : [];
            setLogs(items);
            setErrorNotice(null);
          }
          if (resQueue && resQueue.ok) {
            let qData = await resQueue.json().catch(() => null);
            let active = (qData?.queue?.activeCount || 0) + (qData?.queue?.queuedCount || 0);
            setCrawling(active > 0);
          }
        } catch (err) {
          console.error("Fetch logs error:", err);
        } finally {
          setLoading(false);
        }
      }, []);

      React.useEffect(() => {
        fetchLogs();
      }, [fetchLogs]);

      React.useEffect(() => {
        let timer = setInterval(fetchLogs, 5000);
        return () => clearInterval(timer);
      }, [fetchLogs]);

      let handleRefresh = async () => {
        setRefreshing(true);
        let start = Date.now();
        await fetchLogs();
        let elapsed = Date.now() - start;
        if (elapsed < 600) {
          await new Promise((r) => setTimeout(r, 600 - elapsed));
        }
        setRefreshing(false);
      };

      let handleRunNow = async () => {
        if (crawling) return;
        setCrawling(true);
        setErrorNotice(null);
        try {
          let res = await fetch(API_BASE + "/api/cron/crawl", {
            method: "POST",
            credentials: "include",
          });
          if (res.ok) {
            setErrorNotice(null);
          } else {
            let errData = await res.json().catch(() => ({}));
            let msg = errData.error || errData.message || res.statusText || "Execution timeout or server error";
            console.error("[CRAWL] Run failed:", msg);
            setErrorNotice("Crawl run notice: " + msg);
          }
        } catch (err) {
          console.error("[CRAWL] Network error:", err);
          setErrorNotice("Crawl network notice: " + err.message);
        } finally {
          await fetchLogs();
        }
      };

      let logList = Array.isArray(logs) ? logs : [];

      return (0, jsx.jsxs)("div", {
        className: "space-y-8 max-w-6xl",
        children: [
          (0, jsx.jsxs)("div", {
            className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
            children: [
              (0, jsx.jsxs)("div", {
                children: [
                  (0, jsx.jsx)("h1", {
                    className: "text-xl sm:text-3xl font-extrabold text-white tracking-tight",
                    children: "Scheduler Logs",
                  }),
                  (0, jsx.jsx)("p", {
                    className: "text-zinc-400 text-xs sm:text-sm mt-1",
                    children: "Chronological audit trail of automated crawl jobs and pipeline execution history.",
                  }),
                ],
              }),
              (0, jsx.jsxs)("div", {
                className: "flex flex-wrap items-center gap-2.5",
                children: [
                  (0, jsx.jsxs)("button", {
                    onClick: handleRunNow,
                    disabled: crawling,
                    className:
                      "inline-flex items-center justify-center gap-2 px-3.5 py-2 bg-white hover:bg-zinc-200 text-black font-semibold text-xs sm:text-sm rounded-lg active:scale-95 active:opacity-80 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed",
                    children: [
                      crawling ? (0, jsx.jsx)(SpinnerIcon, { className: "w-4 h-4 animate-spin" }) : (0, jsx.jsx)(PlayIcon, { className: "w-4 h-4" }),
                      crawling ? "Crawling Pipeline..." : "Run Now",
                    ],
                  }),
                  (0, jsx.jsxs)("button", {
                    onClick: handleRefresh,
                    disabled: refreshing,
                    className:
                      "inline-flex items-center justify-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-semibold text-xs sm:text-sm rounded-lg active:scale-95 active:opacity-80 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed",
                    children: [
                      (0, jsx.jsx)(RefreshIcon, { className: "w-4 h-4 " + (refreshing ? "animate-spin" : "") }),
                      refreshing ? "Refreshing..." : "Refresh",
                    ],
                  }),
                ],
              }),
            ],
          }),
          (0, jsx.jsxs)("div", {
            className: "bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-sm",
            children: [
              (0, jsx.jsxs)("div", {
                className: "p-5 border-b border-zinc-800 flex items-center justify-between",
                children: [
                  (0, jsx.jsx)("h2", { className: "text-base font-bold text-white", children: "Execution History" }),
                  (0, jsx.jsxs)("span", {
                    className: "text-[11px] text-zinc-500 font-mono",
                    children: [logList.length, " records"],
                  }),
                ],
              }),
              (0, jsx.jsx)("div", {
                className: "overflow-x-auto",
                children: (0, jsx.jsxs)("table", {
                  className: "w-full text-left text-sm text-zinc-300",
                  children: [
                    (0, jsx.jsx)("thead", {
                      className:
                        "bg-zinc-950 text-zinc-400 text-[11px] font-bold uppercase tracking-wider border-b border-zinc-800",
                      children: (0, jsx.jsxs)("tr", {
                        children: [
                          (0, jsx.jsx)("th", { className: "p-4", children: "Job" }),
                          (0, jsx.jsx)("th", { className: "p-4", children: "Status" }),
                          (0, jsx.jsx)("th", { className: "p-4 text-right", children: "Stores Run" }),
                          (0, jsx.jsx)("th", { className: "p-4 text-right", children: "Targets Run" }),
                          (0, jsx.jsx)("th", { className: "p-4 text-right", children: "Duration" }),
                          (0, jsx.jsx)("th", { className: "p-4", children: "Message" }),
                          (0, jsx.jsx)("th", { className: "p-4 text-right", children: "Executed At" }),
                        ],
                      }),
                    }),
                    (0, jsx.jsx)("tbody", {
                      className: "divide-y divide-zinc-800 bg-black",
                      children: loading
                        ? (0, jsx.jsx)("tr", {
                            children: (0, jsx.jsx)("td", {
                              colSpan: 7,
                              className: "p-8 text-center text-zinc-500 text-sm",
                              children: "Loading scheduler logs...",
                            }),
                          })
                        : errorNotice
                        ? (0, jsx.jsx)("tr", {
                            children: (0, jsx.jsx)("td", {
                              colSpan: 7,
                              className: "p-8 text-center text-red-400 text-sm",
                              children: errorNotice,
                            }),
                          })
                        : logList.length === 0
                        ? (0, jsx.jsx)("tr", {
                            children: (0, jsx.jsx)("td", {
                              colSpan: 7,
                              className: "p-8 text-center text-zinc-500 text-sm",
                              children: "No execution logs recorded yet. Trigger a run to populate the audit trail.",
                            }),
                          })
                        : logList.map((log) => {
                            var storesCount = log.storesRun !== undefined && log.storesRun !== null ? log.storesRun : 0;
                            var dur = log.runtimeMs;
                            return (0, jsx.jsxs)(
                              "tr",
                              {
                                className: "hover:bg-zinc-900/40 transition-colors duration-150",
                                children: [
                                  (0, jsx.jsx)("td", { className: "p-4 font-mono text-xs text-white", children: log.jobName }),
                                  (0, jsx.jsx)("td", { className: "p-4", children: (0, jsx.jsx)(StatusBadge, { status: log.status }) }),
                                  (0, jsx.jsx)("td", {
                                    className: "p-4 text-right font-mono text-xs text-zinc-400",
                                    children: storesCount,
                                  }),
                                  (0, jsx.jsx)("td", {
                                    className: "p-4 text-right font-mono text-xs text-zinc-400",
                                    children: log.targetsRun,
                                  }),
                                  (0, jsx.jsx)("td", {
                                    className: "p-4 text-right font-mono text-xs text-zinc-400",
                                    children: dur === null || dur === undefined ? "—" : dur < 1000 ? dur + "ms" : (dur / 1000).toFixed(1) + "s",
                                  }),
                                  (0, jsx.jsx)("td", {
                                    className: "p-4",
                                    children: (0, jsx.jsx)("code", {
                                      className:
                                        "max-w-xs md:max-w-md text-zinc-400 font-mono text-[11px] whitespace-pre-wrap overflow-x-auto bg-zinc-950/60 p-2 rounded border border-zinc-900/60 block",
                                      children: log.message || "—",
                                    }),
                                  }),
                                  (0, jsx.jsx)("td", {
                                    className: "p-4 text-right font-mono text-[11px] text-zinc-500 whitespace-nowrap",
                                    children: new Date(log.createdAt).toLocaleString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                      second: "2-digit",
                                    }),
                                  }),
                                ],
                              },
                              log.id
                            );
                          }),
                    }),
                  ],
                }),
              }),
            ],
          }),
        ],
      });
    }
  },
}, function(e) {
  e.O(0, [971, 117, 744], function() { return e(e.s = 3261); });
  _N_E = e.O();
}]);