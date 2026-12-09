import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../components/AppLayout";
import QueryEditor from "../components/QueryEditor";
import api from "../services/api";

function Metric({ label, value, connected }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-[11.5px] text-ink-subtle">{label}</dt>

      <dd className="flex items-center gap-1.5 font-mono text-[11.5px] tabular-nums text-ink-muted">
        {connected !== undefined && (
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              connected ? "bg-success" : "bg-ink-tertiary"
            }`}
          />
        )}
        {value}
      </dd>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalQueries: 0,
    successRate: 0,
    avgExecutionTimeMs: 0,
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
        avgExecutionTimeMs: statsData?.avgExecutionTimeMs ?? 0,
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
      <header className="mb-6">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[32px]">
          Ask your database
        </h1>

        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-ink-subtle">
          Ask a question in plain English. NexQuery writes read-only SQL,
          checks it, and shows the rows.
        </p>
      </header>

      <QueryEditor />

      <div className="mt-10 grid gap-10 border-t border-hairline pt-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section>
          <div className="mb-2 flex items-center justify-between gap-4">
            <h2 className="text-[12.5px] font-medium text-ink">
              Recent queries
            </h2>

            <button
              type="button"
              onClick={() => navigate("/history")}
              className="text-[11.5px] text-ink-subtle transition hover:text-ink"
            >
              View all
            </button>
          </div>

          {loadingActivity ? (
            <p className="py-4 text-[12px] text-ink-subtle">
              Loading recent queries...
            </p>
          ) : recentQueries.length === 0 ? (
            <p className="py-4 text-[12px] text-ink-subtle">
              No queries yet. Ask a question above to start.
            </p>
          ) : (
            <div className="border-t border-hairline">
              {recentQueries.map((query) => (
                <button
                  key={query._id}
                  type="button"
                  onClick={() =>
                    navigate(`/history?queryId=${query._id}`)
                  }
                  className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-hairline py-3 text-left transition hover:bg-surface-1/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] text-ink">
                      {query.question}
                    </p>

                    <p className="mt-1 text-[11px] text-ink-tertiary">
                      {formatDate(query.createdAt)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4 font-mono text-[10.5px] tabular-nums text-ink-tertiary">
                    <span>{query.rowCount ?? 0} rows</span>
                    <span>{query.executionTimeMs ?? 0} ms</span>
                    <span className="flex items-center gap-1.5 font-sans text-[10.5px]">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          query.status === "success"
                            ? "bg-success"
                            : "bg-danger"
                        }`}
                      />
                      {query.status === "success"
                        ? "Success"
                        : "Failed"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-[12.5px] font-medium text-ink">
            Workspace
          </h2>

          <dl className="divide-y divide-hairline border-y border-hairline">
            <Metric label="Queries run" value={stats.totalQueries} />
            <Metric label="Success rate" value={`${stats.successRate}%`} />
            <Metric
              label="Average run"
              value={`${stats.avgExecutionTimeMs} ms`}
            />
            <Metric
              label="Last run"
              value={
                stats.lastExecution !== null
                  ? `${stats.lastExecution} ms`
                  : "No runs yet"
              }
            />
            <Metric
              label="Database"
              value={stats.systemStatus}
              connected={stats.systemStatus === "Connected"}
            />
          </dl>
        </section>
      </div>
    </AppLayout>
  );
}
