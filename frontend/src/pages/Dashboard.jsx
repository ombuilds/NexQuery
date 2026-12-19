import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import AppLayout from "../components/AppLayout";
import QueryEditor from "../components/QueryEditor";
import api from "../services/api";

function Stat({ label, value, note, className = "" }) {
  return (
    <div className={`rounded-xl bg-surface-2/70 px-4 py-4 ${className}`}>
      <dt className="text-[11.5px] font-medium text-ink-subtle">
        {label}
      </dt>

      <dd className="mt-2">
        <span className="block font-serif text-[28px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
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
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow">Workspace</p>

        <h1 className="mt-3 font-serif text-[38px] font-medium leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px]">
          What do you want to{" "}
          <em className="italic text-primary-text">know?</em>
        </h1>

        <p className="mt-4 max-w-xl text-[14.5px] leading-7 text-ink-muted">
          Ask a question in plain English. NexQuery writes read-only SQL,
          checks it against your schema, and shows the rows.
        </p>
      </header>

      <QueryEditor />

      <div className="mt-12 grid gap-10 border-t border-hairline pt-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-14">
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Recent</p>

              <h2 className="mt-1.5 font-serif text-[22px] font-medium tracking-[-0.015em] text-ink">
                Recent queries
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigate("/history")}
              className="group inline-flex items-center gap-1.5 text-[12.5px] font-medium text-primary-text transition hover:underline"
            >
              View all
              <ArrowRight
                size={13}
                className="transition group-hover:translate-x-0.5"
              />
            </button>
          </div>

          {loadingActivity ? (
            <p className="border-t border-hairline py-5 text-[13px] italic text-ink-subtle">
              Loading recent queries...
            </p>
          ) : recentQueries.length === 0 ? (
            <p className="border-t border-hairline py-5 text-[13px] italic text-ink-subtle">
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
                  className="group flex w-full items-center gap-4 border-b border-hairline py-4 text-left transition hover:bg-surface-2/50 sm:gap-5"
                >
                  <span className="hidden w-6 shrink-0 font-mono text-[10.5px] tabular-nums text-ink-tertiary sm:block">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-ink">
                      {query.question}
                    </p>

                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-ink-tertiary">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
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

                  <div className="hidden shrink-0 items-center gap-3 font-mono text-[10.5px] tabular-nums text-ink-subtle sm:flex">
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
          <div className="mb-4">
            <p className="eyebrow">At a glance</p>

            <h2 className="mt-1.5 font-serif text-[22px] font-medium tracking-[-0.015em] text-ink">
              Workspace
            </h2>
          </div>

          <div className="panel p-4 sm:p-5">
            <dl className="grid grid-cols-2 gap-2.5">
              <Stat label="Queries run" value={stats.totalQueries} />
              <Stat label="Success rate" value={`${stats.successRate}%`} />
              <Stat
                label="Average run"
                value={`${stats.avgExecutionTimeMs} ms`}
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
              />

              <div className="col-span-2 rounded-xl bg-surface-2/70 px-4 py-4">
                <dt className="text-[11.5px] font-medium text-ink-subtle">
                  Database
                </dt>

                <dd className="mt-2 flex items-center gap-2 text-[14px] font-medium text-ink">
                  <span
                    className={`h-2 w-2 rounded-full ${statusTone}`}
                  />
                  {stats.systemStatus}

                  <span className="ml-auto font-mono text-[10px] font-normal uppercase tracking-[0.12em] text-ink-tertiary">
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
