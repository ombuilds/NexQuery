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
        <div className="mb-3 flex items-center gap-2 text-ink-tertiary">
          <History size={14} />
          <span className="text-[11px] font-medium uppercase tracking-[0.14em]">
            Workspace / History
          </span>
        </div>

        <h1 className="text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[40px]">
          Query history
        </h1>

        <p className="mt-3 max-w-xl text-[13px] leading-6 text-ink-subtle">
          View, search, rerun, and revisit your previous database
          queries.
        </p>
      </div>

      <div className="panel mb-6 flex items-center justify-between p-5">
        <div>
          <p className="text-[11px] text-ink-subtle">Total queries</p>
          <p className="mt-2 text-[26px] font-semibold tracking-[-0.02em] text-ink">
            {pagination?.totalQueries ?? 0}
          </p>
        </div>

        <Database size={20} className="text-primary" />
      </div>

      <div className="panel overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-hairline p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[13px] font-medium text-ink">All queries</h2>
            <p className="mt-1 text-[11px] text-ink-tertiary">
              Search by question or generated SQL
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary"
              />

              <input
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search queries..."
                className="w-full rounded-lg border border-hairline bg-canvas py-2 pl-9 pr-3 text-[12px] text-ink outline-none transition placeholder:text-ink-tertiary focus:border-primary/60 focus:ring-2 focus:ring-primary/20 sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={history.length === 0}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-hairline bg-surface-1 px-3 py-2 text-[11px] text-ink-subtle transition hover:bg-surface-2 hover:text-ink disabled:opacity-40"
            >
              <Download size={13} />
              Export CSV
            </button>
          </div>
        </div>

        {actionError && (
          <div className="flex items-start gap-2.5 border-b border-danger/20 bg-danger/10 p-4 text-[12px] text-[#ff7b72]">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{actionError}</p>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="ml-auto text-[#ff7b72] hover:text-ink"
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center text-[12px] text-ink-subtle">
            Loading query history...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-[12px] text-[#ff7b72]">
            {error}
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadToken((value) => value + 1);
              }}
              className="ml-2 text-primary-hover hover:underline"
            >
              Retry
            </button>
          </div>
        ) : history.length === 0 ? (
          <div className="p-12 text-center">
            <History
              size={28}
              className="mx-auto mb-3 text-ink-tertiary"
            />
            <p className="text-[12px] text-ink-muted">
              {search
                ? "No queries match your search."
                : "No queries found."}
            </p>
            <p className="mt-1 text-[11px] text-ink-tertiary">
              Your executed queries will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {history.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => openQuery(item)}
                className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-surface-2/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink">
                    {item.question}
                  </p>

                  <p className="mt-2 text-[11px] text-ink-tertiary">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[11px] text-ink-subtle">
                    <Database size={13} className="text-ink-tertiary" />
                    {item.rowCount} rows
                  </span>

                  <span className="flex items-center gap-1.5 text-[11px] text-ink-subtle">
                    <Clock3 size={13} className="text-ink-tertiary" />
                    {item.executionTimeMs} ms
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                      item.status === "success"
                        ? "border-success/20 bg-success/10 text-[#5fd47a]"
                        : "border-danger/20 bg-danger/10 text-[#ff7b72]"
                    }`}
                  >
                    {item.status === "success" ? (
                      <CheckCircle2 size={11} />
                    ) : (
                      <AlertCircle size={11} />
                    )}
                    {item.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 0 && (
          <div className="flex items-center justify-between border-t border-hairline p-4">
            <p className="text-[11px] text-ink-tertiary">
              Page {pagination.currentPage} of{" "}
              {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || loading}
                onClick={() => goToPage(page - 1)}
                className="rounded-md border border-hairline bg-surface-1 p-1.5 text-ink-subtle transition hover:bg-surface-2 hover:text-ink disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                disabled={!pagination.hasNextPage || loading}
                onClick={() => goToPage(page + 1)}
                className="rounded-md border border-hairline bg-surface-1 p-1.5 text-ink-subtle transition hover:bg-surface-2 hover:text-ink disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Query details modal */}
      {selectedQuery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="panel panel-raised max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-hairline p-5">
              <div className="flex items-center gap-2">
                <Code2 size={16} className="text-primary" />
                <h3 className="text-[13px] font-medium text-ink">
                  Query details
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="text-ink-subtle transition hover:text-ink"
                aria-label="Close query details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-tertiary">
                  Question
                </p>
                <p className="text-[13px] leading-6 text-ink-muted">
                  {selectedQuery.question}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-ink-tertiary">
                    Generated SQL
                  </p>

                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="flex items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-2.5 py-1.5 text-[11px] text-ink-subtle transition hover:bg-surface-3 hover:text-ink"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? "Copied" : "Copy SQL"}
                  </button>
                </div>

                <pre className="overflow-x-auto rounded-lg border border-hairline bg-canvas p-4 font-mono text-[12px] leading-6 text-ink-muted">
                  <code>{selectedQuery.generatedSQL || "No SQL was generated."}</code>
                </pre>
              </div>

              {selectedQuery.errorMessage && (
                <div className="rounded-lg border border-danger/20 bg-danger/10 p-3.5 text-[12px] text-[#ff7b72]">
                  {selectedQuery.errorMessage}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-hairline bg-surface-1 p-4">
                  <p className="text-[11px] text-ink-subtle">Rows returned</p>
                  <p className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-ink">
                    {selectedQuery.rowCount}
                  </p>
                </div>

                <div className="rounded-lg border border-hairline bg-surface-1 p-4">
                  <p className="text-[11px] text-ink-subtle">
                    Execution time
                  </p>
                  <p className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-ink">
                    {selectedQuery.executionTimeMs} ms
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-ink-tertiary">
                  Executed:{" "}
                  {new Date(selectedQuery.createdAt).toLocaleString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRerun}
                    className="flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-1 px-3 py-2 text-[11px] text-ink-muted transition hover:bg-surface-3 hover:text-ink"
                  >
                    <RotateCcw size={13} />
                    Rerun
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex items-center gap-1.5 rounded-lg border border-danger/20 px-3 py-2 text-[11px] text-[#ff7b72] transition hover:bg-danger/10"
                  >
                    <Trash2 size={13} />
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
