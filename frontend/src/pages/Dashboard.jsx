import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import AppLayout from "../components/AppLayout";
import QueryEditor from "../components/QueryEditor";
import api from "../services/api";

function Stat({ label, value, note, className = "" }) {
  return (
    <div className={`border-b border-hairline py-4 ${className}`}>
      <dt className="text-[11.5px] font-medium text-ink-subtle">
        {label}
      </dt>

      <dd className="mt-2.5">
        <span className="block font-serif text-[29px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
          {value}
        </span>

        {note && (
          <span className="mt-2 block text-[11px] text-ink-tertiary">
            {note}
          </span>
        )}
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

  const statusTone =
    stats.systemStatus === "Connected"
      ? "bg-success"
      : stats.systemStatus === "Unavailable"
        ? "bg-danger"
        : "bg-ink-tertiary";

  return (
    <AppLayout>
      <header className="mb-6 max-w-[700px]">
        <p className="eyebrow">Workspace</p>

        <h1 className="mt-2 font-serif text-[40px] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[52px]">
          What do you want to{" "}
          <em className="font-normal italic text-primary-text">know?</em>
        </h1>

        <p className="mt-3 max-w-[560px] text-[14px] leading-[1.65] text-ink-muted">
          Ask a question in plain English. NexQuery writes read-only SQL,
          checks it against your schema, and shows the rows.
        </p>
      </header>

      <QueryEditor />

      <div className="mt-10 grid gap-10 border-t border-hairline-strong pt-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-11">
        <section>
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Recent</p>

              <h2 className="mt-1 font-serif text-[23px] font-medium leading-tight tracking-[-0.015em] text-ink">
                Recent queries
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigate("/history")}
              className="group inline-flex items-center gap-1.5 pb-0.5 text-[12.5px] font-medium text-primary-text transition hover:underline"
            >
              View all
              <ArrowRight
                size={13}
                className="transition group-hover:translate-x-0.5"
              />
            </button>
          </div>

          {loadingActivity ? (
            <p className="border-t border-hairline py-5 font-serif text-[13px] italic text-ink-subtle">
              Loading recent queries...
            </p>
          ) : recentQueries.length === 0 ? (
            <p className="border-t border-hairline py-5 font-serif text-[13px] italic text-ink-subtle">
              No queries yet. Ask a question above to start your notebook.
            </p>
          ) : (
            <div className="border-t border-hairline">
              {recentQueries.map((query, index) => (
                <button
                  key={query._id}
                  type="button"
                  onClick={() =>
                    navigate(`/history?queryId=${query._id}`)
                  }
                  className="group flex w-full items-center gap-4 border-b border-hairline px-0.5 py-3.5 text-left transition-colors hover:bg-surface-1/40 sm:gap-5"
                >
                  <span className="hidden w-5 shrink-0 font-mono text-[10px] tabular-nums text-ink-tertiary sm:block">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-ink transition-colors group-hover:text-primary-text">
                      {query.question}
                    </p>

                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-ink-tertiary">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`h-[5px] w-[5px] rounded-full ${
                            query.status === "success"
                              ? "bg-success"
                              : "bg-danger"
                          }`}
                        />
                        <span
                          className={
                            query.status === "success"
                              ? "text-success-ink"
                              : "text-danger-ink"
                          }
                        >
                          {query.status === "success"
                            ? "Success"
                            : "Failed"}
                        </span>
                      </span>

                      <span aria-hidden="true">·</span>
                      <span>{formatDate(query.createdAt)}</span>
                    </p>
                  </div>

                  <div className="hidden shrink-0 items-center gap-2.5 font-mono text-[10px] tabular-nums text-ink-subtle sm:flex">
                    <span>{query.rowCount ?? 0} rows</span>
                    <span className="text-ink-tertiary">·</span>
                    <span>{query.executionTimeMs ?? 0} ms</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-3">
            <p className="eyebrow">At a glance</p>

            <h2 className="mt-1 font-serif text-[23px] font-medium leading-tight tracking-[-0.015em] text-ink">
              Workspace
            </h2>
          </div>

          <div className="border-t border-hairline-strong">
            <dl className="grid grid-cols-2">
              <Stat
                label="Queries run"
                value={stats.totalQueries}
                className="border-r border-hairline pr-3.5 sm:pr-4"
              />
              <Stat
                label="Success rate"
                value={`${stats.successRate}%`}
                className="pl-4 sm:pl-5"
              />
              <Stat
                label="Average run"
                value={`${stats.avgExecutionTimeMs} ms`}
                className="border-r border-hairline pr-3.5 sm:pr-4"
              />
              <Stat
                label="Last run"
                value={
                  stats.lastExecution !== null
                    ? `${stats.lastExecution} ms`
                    : "—"
                }
                note={
                  stats.lastExecution !== null
                    ? undefined
                    : "No runs yet"
                }
                className="pl-4 sm:pl-5"
              />

              <div className="col-span-2 flex items-center justify-between gap-3 pt-3.5">
                <dt className="text-[11.5px] font-medium text-ink-subtle">
                  Database
                </dt>

                <dd className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusTone}`}
                  />
                  {stats.systemStatus}

                  <span className="ml-2 font-mono text-[9.5px] font-normal uppercase tracking-[0.12em] text-ink-tertiary">
                    Read-only
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
