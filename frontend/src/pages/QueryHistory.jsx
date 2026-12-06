import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Code2,
  Copy,
  Database,
  Download,
  History,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import api from "../services/api";
import { downloadCsv } from "../utils/csv";

const historyCsvColumns = [
  "question",
  "generatedSQL",
  "status",
  "rowCount",
  "executionTimeMs",
  "createdAt",
];

export default function QueryHistory() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryId = searchParams.get("queryId");

  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [copied, setCopied] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadHistory = async () => {
      try {
        const response = await api.get("/query/history", {
          params: {
            page,
            limit: 10,
            search: search || undefined,
          },
        });

        if (!ignore) {
          setHistory(response.data.data || []);
          setPagination(response.data.pagination);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load query history."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      ignore = true;
    };
  }, [page, search, reloadToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextSearch = searchInput.trim();

      if (nextSearch !== search) {
        setLoading(true);
        setSearch(nextSearch);
        setPage(1);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput, search]);

  useEffect(() => {
    if (!queryId) {
      return undefined;
    }

    let ignore = false;

    const loadQuery = async () => {
      try {
        const response = await api.get(`/query/history/${queryId}`);

        if (!ignore) {
          setSelectedQuery(response.data.data);
        }
      } catch (err) {
        if (!ignore) {
          setActionError(
            err.response?.data?.message ||
              "Unable to load that query."
          );
        }
      }
    };

    loadQuery();

    return () => {
      ignore = true;
    };
  }, [queryId]);

  const openQuery = (item) => {
    setSelectedQuery(item);
    setCopied(false);
    setSearchParams({ queryId: item._id }, { replace: true });
  };

  const closeModal = () => {
    setSelectedQuery(null);
    setCopied(false);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("queryId");
    setSearchParams(nextParams, { replace: true });
  };

  const handleCopySql = async () => {
    if (!selectedQuery?.generatedSQL) {
      return;
    }

    try {
      await navigator.clipboard.writeText(selectedQuery.generatedSQL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setActionError("Could not copy the SQL to your clipboard.");
    }
  };

  const handleRerun = () => {
    if (!selectedQuery) {
      return;
    }

    navigate(`/?question=${encodeURIComponent(selectedQuery.question)}`);
  };

  const handleDelete = async () => {
    if (!selectedQuery) {
      return;
    }

    const confirmed = window.confirm(
      "Delete this query from your history?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await api.delete(`/query/history/${selectedQuery._id}`);

      closeModal();
      setLoading(true);
      setReloadToken((value) => value + 1);
      window.dispatchEvent(new Event("query-history-updated"));

      if (history.length === 1 && page > 1) {
        setPage((value) => value - 1);
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Unable to delete this query."
      );
    }
  };

  const handleExport = () => {
    downloadCsv(
      "nexquery-history.csv",
      history,
      historyCsvColumns
    );
  };

  const goToPage = (nextPage) => {
    setLoading(true);
    setPage(nextPage);
  };

  return (
    <AppLayout>
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2 text-violet-400">
          <History size={17} />
          <span className="text-sm">WORKSPACE / HISTORY</span>
        </div>

        <h1 className="text-3xl font-semibold">Query history</h1>

        <p className="mt-3 text-sm text-zinc-500">
          View, search, rerun, and revisit your previous database
          queries.
        </p>
      </div>

      <div className="mb-6 flex items-center justify-between rounded-xl border border-white/10 bg-[#111116] p-5">
        <div>
          <p className="text-xs text-zinc-500">Total queries</p>
          <p className="mt-2 text-2xl font-semibold">
            {pagination?.totalQueries ?? 0}
          </p>
        </div>

        <Database size={23} className="text-violet-400" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111116]">
        <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">All queries</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Search by question or generated SQL
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <input
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search queries..."
                className="w-full rounded-lg border border-white/10 bg-[#09090b] py-2 pl-9 pr-3 text-xs text-zinc-200 outline-none transition placeholder:text-zinc-600 focus:border-violet-500/50 sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={history.length === 0}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={14} />
              Export CSV
            </button>
          </div>
        </div>

        {actionError && (
          <div className="flex items-start gap-3 border-b border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <p>{actionError}</p>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="ml-auto text-red-300 hover:text-white"
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-sm text-zinc-500">
            Loading query history...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-sm text-red-400">
            {error}
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadToken((value) => value + 1);
              }}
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
              {search
                ? "No queries match your search."
                : "No queries found."}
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
                type="button"
                onClick={() => openQuery(item)}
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
              Page {pagination.currentPage} of{" "}
              {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || loading}
                onClick={() => goToPage(page - 1)}
                className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                type="button"
                disabled={!pagination.hasNextPage || loading}
                onClick={() => goToPage(page + 1)}
                className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Query details modal */}
      {selectedQuery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={closeModal}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111116]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div className="flex items-center gap-2">
                <Code2 size={18} className="text-violet-400" />
                <h3 className="font-semibold">Query details</h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="text-zinc-500 hover:text-white"
                aria-label="Close query details"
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
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs text-zinc-500">
                    GENERATED SQL
                  </p>

                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-white"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "Copied" : "Copy SQL"}
                  </button>
                </div>

                <pre className="overflow-x-auto rounded-xl bg-[#09090b] p-4 text-sm leading-6 text-emerald-300">
                  <code>{selectedQuery.generatedSQL || "No SQL was generated."}</code>
                </pre>
              </div>

              {selectedQuery.errorMessage && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                  {selectedQuery.errorMessage}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/[0.04] p-4">
                  <p className="text-xs text-zinc-500">Rows returned</p>
                  <p className="mt-2 text-xl font-semibold">
                    {selectedQuery.rowCount}
                  </p>
                </div>

                <div className="rounded-xl bg-white/[0.04] p-4">
                  <p className="text-xs text-zinc-500">
                    Execution time
                  </p>
                  <p className="mt-2 text-xl font-semibold">
                    {selectedQuery.executionTimeMs} ms
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500">
                  Executed:{" "}
                  {new Date(selectedQuery.createdAt).toLocaleString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRerun}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
                  >
                    <RotateCcw size={14} />
                    Rerun
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
