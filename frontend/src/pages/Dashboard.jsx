import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  Clock3,
  Database,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import QueryEditor from "../components/QueryEditor";
import api from "../services/api";

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalQueries: 0,
    successRate: 0,
    lastExecution: null,
    systemStatus: "Checking...",
  });

  const [recentQueries, setRecentQueries] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    let ignore = false;

    const fetchDashboardData = async () => {
      const [statsResult, historyResult, healthResult] =
        await Promise.allSettled([
          api.get("/query/stats"),
          api.get("/query/history?page=1&limit=3"),
          api.get("/health"),
        ]);

      if (ignore) {
        return;
      }

      const statsData =
        statsResult.status === "fulfilled"
          ? statsResult.value.data.data
          : null;

      const historyData =
        historyResult.status === "fulfilled"
          ? historyResult.value.data.data || []
          : [];

      const healthData =
        healthResult.status === "fulfilled"
          ? healthResult.value.data
          : healthResult.reason?.response?.data;

      const latestQuery = historyData[0];

      setStats({
        totalQueries: statsData?.totalQueries ?? 0,
        successRate: statsData?.successRate ?? 0,
        lastExecution: latestQuery?.executionTimeMs ?? null,
        systemStatus: healthData?.success ? "Connected" : "Unavailable",
      });

      setRecentQueries(historyData);
      setLoadingActivity(false);
    };

    fetchDashboardData();

    const handleUpdate = () => {
      fetchDashboardData();
    };

    window.addEventListener("query-history-updated", handleUpdate);

    return () => {
      ignore = true;
      window.removeEventListener("query-history-updated", handleUpdate);
    };
  }, []);

  const dashboardCards = [
    {
      label: "Total queries",
      value: stats.totalQueries,
      detail: `${stats.successRate}% success rate`,
      icon: Database,
    },
    {
      label: "Last execution",
      value:
        stats.lastExecution !== null
          ? `${stats.lastExecution} ms`
          : "No queries yet",
      detail: "Most recent query",
      icon: Clock3,
    },
    {
      label: "System status",
      value: stats.systemStatus,
      detail: "MySQL + MongoDB",
      icon: Activity,
    },
  ];

  const formatDate = (date) => {
    if (!date) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <AppLayout>
      <div className="mb-8">
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-tertiary">
          Your data, simplified
        </p>

        <h1 className="max-w-2xl text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[40px]">
          Explore your data.{" "}
          <span className="text-ink-subtle">Just ask.</span>
        </h1>

        <p className="mt-3 max-w-xl text-[13px] leading-6 text-ink-subtle">
          Turn natural language into powerful database insights.
        </p>
      </div>

      {/* Dashboard statistics */}
      <div className="mb-8 grid gap-3 md:grid-cols-3">
        {dashboardCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="panel p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[12px] text-ink-subtle">{item.label}</p>

                <Icon size={16} className="text-ink-tertiary" />
              </div>

              <p className="text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {item.value}
              </p>

              <p className="mt-1.5 text-[11px] text-ink-tertiary">
                {item.detail}
              </p>
            </div>
          );
        })}
      </div>

      <QueryEditor />

      {/* Recent activity */}
      <div className="panel mt-8 overflow-hidden">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <h3 className="text-[13px] font-medium text-ink">
            Recent activity
          </h3>

          <button
            type="button"
            onClick={() => navigate("/history")}
            className="flex items-center gap-1 text-[12px] text-ink-subtle transition hover:text-ink"
          >
            View all
            <ArrowUpRight size={13} />
          </button>
        </div>

        {loadingActivity ? (
          <p className="px-5 py-6 text-[12px] text-ink-subtle">
            Loading recent queries...
          </p>
        ) : recentQueries.length === 0 ? (
          <p className="px-5 py-6 text-[12px] text-ink-subtle">
            No queries yet. Ask your database something!
          </p>
        ) : (
          <div className="divide-y divide-hairline">
            {recentQueries.map((query) => (
              <button
                key={query._id}
                type="button"
                onClick={() =>
                  navigate(`/history?queryId=${query._id}`)
                }
                className="flex w-full flex-col gap-3 px-5 py-4 text-left transition hover:bg-surface-2/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink">
                    {query.question}
                  </p>

                  <p className="mt-1 text-[11px] text-ink-tertiary">
                    {formatDate(query.createdAt)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4 text-[11px] text-ink-subtle">
                  <span className="inline-flex items-center gap-1.5">
                    <Database size={12} className="text-ink-tertiary" />
                    {query.rowCount ?? 0} rows
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={12} className="text-ink-tertiary" />
                    {query.executionTimeMs ?? 0} ms
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                      query.status === "success"
                        ? "border-success/20 bg-success/10 text-[#5fd47a]"
                        : "border-danger/20 bg-danger/10 text-[#ff7b72]"
                    }`}
                  >
                    <span
                      className={`h-1 w-1 rounded-full ${
                        query.status === "success"
                          ? "bg-[#5fd47a]"
                          : "bg-[#ff7b72]"
                      }`}
                    />
                    {query.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
