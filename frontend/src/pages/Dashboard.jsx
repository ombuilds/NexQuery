
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import QueryEditor from "../components/QueryEditor";
import api from "../services/api";
import { Database, Clock3, Activity, ArrowUpRight } from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalQueries: 0,
    lastExecution: null,
    systemStatus: "Checking...",
  });

  const [recentQueries, setRecentQueries] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await api.get(
          "/query/history?page=1&limit=3"
        );

        const queries = response.data.data || [];
        const latestQuery = queries[0];

        setStats({
          totalQueries: response.data.pagination?.totalQueries ?? 0,
          lastExecution: latestQuery?.executionTimeMs ?? null,
          systemStatus: "Connected",
        });

        setRecentQueries(queries);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);

        setStats((prev) => ({
          ...prev,
          systemStatus: "Unavailable",
        }));
      } finally {
        setLoadingActivity(false);
      }
    };

    fetchDashboardData();

    window.addEventListener(
      "query-history-updated",
      fetchDashboardData
    );

    return () => {
      window.removeEventListener(
        "query-history-updated",
        fetchDashboardData
      );
    };
  }, []);

  const dashboardCards = [
    {
      label: "Total queries",
      value: stats.totalQueries,
      icon: Database,
    },
    {
      label: "Last execution",
      value:
        stats.lastExecution !== null
          ? `${stats.lastExecution} ms`
          : "No queries yet",
      icon: Clock3,
    },
    {
      label: "System status",
      value: stats.systemStatus,
      icon: Activity,
    },
  ];

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex min-h-screen bg-[#09090b] text-white">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <Header />

        <div className="mx-auto max-w-6xl px-8 py-10">
          <div className="mb-8">
            <p className="mb-2 text-sm text-violet-400">
              YOUR DATA, SIMPLIFIED
            </p>

            <h1 className="text-3xl font-semibold tracking-tight">
              Explore your data.
              <span className="text-zinc-500"> Just ask.</span>
            </h1>

            <p className="mt-3 text-sm text-zinc-500">
              Turn natural language into powerful database insights.
            </p>
          </div>

          {/* Dashboard statistics */}
          <div className="mb-8 grid gap-4 md:grid-cols-3">
            {dashboardCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/10 bg-[#111116] p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-xs text-zinc-500">
                      {item.label}
                    </p>

                    <Icon size={17} className="text-violet-400" />
                  </div>

                  <p className="text-2xl font-semibold">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          <QueryEditor />

          {/* Recent activity */}
          <div className="mt-8 rounded-xl border border-white/10 bg-[#111116] p-6">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Recent activity
              </h3>

              <button
                onClick={() => navigate("/history")}
                className="flex items-center gap-1 text-xs text-violet-400 transition hover:text-violet-300"
              >
                View all
                <ArrowUpRight size={14} />
              </button>
            </div>

            {loadingActivity ? (
              <p className="text-sm text-zinc-500">
                Loading recent queries...
              </p>
            ) : recentQueries.length === 0 ? (
              <p className="text-sm text-zinc-500">
                No queries yet. Ask your database something!
              </p>
            ) : (
              <div className="space-y-3">
                {recentQueries.map((query) => (
                  <button
                    key={query._id}
                    onClick={() => navigate("/history")}
                    className="flex w-full flex-col gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-4 text-left transition hover:border-violet-500/30 hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-200">
                        {query.question}
                      </p>

                      <p className="mt-1 text-xs text-zinc-500">
                        {formatDate(query.createdAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 text-xs text-zinc-400">
                      <span>
                        {query.rowCount ?? 0} rows
                      </span>

                      <span>
                        {query.executionTimeMs ?? 0} ms
                      </span>

                      <span
                        className={
                          query.status === "success"
                            ? "text-emerald-400"
                            : "text-red-400"
                        }
                      >
                        {query.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
