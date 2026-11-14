
import { useEffect, useState } from "react";
import {
  History,
  Search,
  Clock3,
  Database,
  ChevronLeft,
  ChevronRight,
  Code2,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function QueryHistory() {
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedQuery, setSelectedQuery] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/query/history?page=${page}&limit=10`
      );

      setHistory(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load query history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page]);

  return (
    <div className="flex min-h-screen bg-[#09090b] text-white">
      <Sidebar />

      <main className="min-w-0 flex-1">
        <Header />

        <div className="mx-auto max-w-6xl px-8 py-10">
          <div className="mb-8">
            <div className="mb-2 flex items-center gap-2 text-violet-400">
              <History size={17} />
              <span className="text-sm">WORKSPACE / HISTORY</span>
            </div>

            <h1 className="text-3xl font-semibold">
              Query history
            </h1>

            <p className="mt-3 text-sm text-zinc-500">
              View and revisit your previous database queries.
            </p>
          </div>

          <div className="mb-6 flex items-center justify-between rounded-xl border border-white/10 bg-[#111116] p-5">
            <div>
              <p className="text-xs text-zinc-500">
                Total queries
              </p>
              <p className="mt-2 text-2xl font-semibold">
                {pagination?.totalQueries ?? 0}
              </p>
            </div>

            <Database size={23} className="text-violet-400" />
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111116]">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div>
                <h2 className="font-semibold">All queries</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Your latest database activity
                </p>
              </div>

              <Search size={19} className="text-zinc-500" />
            </div>

            {loading ? (
              <div className="p-12 text-center text-sm text-zinc-500">
                Loading query history...
              </div>
            ) : error ? (
              <div className="p-12 text-center text-sm text-red-400">
                {error}
                <button
                  onClick={fetchHistory}
                  className="ml-2 text-violet-400 hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : history.length === 0 ? (
              <div className="p-12 text-center">
                <History
                  size={30}
                  className="mx-auto mb-3 text-zinc-600"
                />
                <p className="text-sm text-zinc-400">
                  No queries found.
                </p>
                <p className="mt-1 text-xs text-zinc-600">
                  Your executed queries will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {history.map((item) => (
                  <button
                    key={item._id}
                    onClick={() => setSelectedQuery(item)}
                    className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-200">
                        {item.question}
                      </p>

                      <p className="mt-2 text-xs text-zinc-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-4">
                      <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Database size={14} />
                        {item.rowCount} rows
                      </span>

                      <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <Clock3 size={14} />
                        {item.executionTimeMs} ms
                      </span>

                      <span
                        className={`flex items-center gap-1.5 text-xs ${
                          item.status === "success"
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {item.status === "success" ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <AlertCircle size={14} />
                        )}
                        {item.status}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {pagination && pagination.totalPages > 0 && (
              <div className="flex items-center justify-between border-t border-white/10 p-5">
                <p className="text-xs text-zinc-500">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </p>

                <div className="flex gap-2">
                  <button
                    disabled={!pagination.hasPreviousPage || loading}
                    onClick={() => setPage((prev) => prev - 1)}
                    className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:opacity-30"
                  >
                    <ChevronLeft size={17} />
                  </button>

                  <button
                    disabled={!pagination.hasNextPage || loading}
                    onClick={() => setPage((prev) => prev + 1)}
                    className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:opacity-30"
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Query details modal */}
      {selectedQuery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111116]">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div className="flex items-center gap-2">
                <Code2 size={18} className="text-violet-400" />
                <h3 className="font-semibold">Query details</h3>
              </div>

              <button
                onClick={() => setSelectedQuery(null)}
                className="text-zinc-500 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="mb-2 text-xs text-zinc-500">
                  QUESTION
                </p>
                <p className="text-sm text-zinc-200">
                  {selectedQuery.question}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs text-zinc-500">
                  GENERATED SQL
                </p>
                <pre className="overflow-x-auto rounded-xl bg-[#09090b] p-4 text-sm leading-6 text-emerald-300">
                  <code>{selectedQuery.generatedSQL}</code>
                </pre>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/[0.04] p-4">
                  <p className="text-xs text-zinc-500">Rows returned</p>
                  <p className="mt-2 text-xl font-semibold">
                    {selectedQuery.rowCount}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.04] p-4">
                  <p className="text-xs text-zinc-500">Execution time</p>
                  <p className="mt-2 text-xl font-semibold">
                    {selectedQuery.executionTimeMs} ms
                  </p>
                </div>
              </div>

              <p className="text-xs text-zinc-500">
                Executed: {new Date(selectedQuery.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
