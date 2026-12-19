import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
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
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Archive</p>

          <h1 className="mt-3 font-serif text-[38px] font-medium leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px]">
            Query history
          </h1>

          <p className="mt-3 max-w-xl text-[14.5px] leading-7 text-ink-muted">
            Search, revisit, and rerun queries you have already run.
          </p>
        </div>

        {pagination && (
          <p className="rounded-full border border-hairline bg-surface-1 px-3.5 py-1.5 font-mono text-[11px] tabular-nums text-ink-subtle">
            {pagination.totalQueries} queries
          </p>
        )}
      </header>

      <div className="panel overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-hairline p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="eyebrow">Log</p>
            <h2 className="mt-1 font-serif text-[21px] font-medium tracking-[-0.015em] text-ink">
              All queries
            </h2>
            <p className="mt-1.5 text-[12px] text-ink-subtle">
              Search by question or generated SQL
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-tertiary"
              />

              <input
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search queries..."
                className="w-full rounded-xl border border-hairline bg-surface-2/70 py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none transition placeholder:text-ink-tertiary focus:border-primary-focus/60 focus:ring-4 focus:ring-accent-soft sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={history.length === 0}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-hairline bg-surface-1 px-3.5 py-2.5 text-[12px] font-medium text-ink-subtle transition hover:border-hairline-strong hover:text-ink disabled:opacity-40"
            >
              <Download size={13} />
              Export CSV
            </button>
          </div>
        </div>

        {actionError && (
          <div className="flex items-start gap-2.5 border-b border-danger/20 bg-danger-soft p-4 text-[12.5px] text-danger-ink">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{actionError}</p>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="ml-auto rounded-md p-0.5 transition hover:bg-danger/10"
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-12 text-center font-serif text-[15px] italic text-ink-subtle">
            Loading query history...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-[13px] text-danger-ink">
            {error}
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setReloadToken((value) => value + 1);
              }}
              className="ml-2 font-medium text-primary-text underline-offset-2 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : history.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-ink-tertiary">
              <History size={20} />
            </div>

            <p className="font-serif text-[19px] font-medium text-ink">
              {search
                ? "No queries match your search."
                : "No queries found."}
            </p>

            <p className="mt-2 text-[12.5px] text-ink-subtle">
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
                className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-surface-2/50 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-ink">
                    {item.question}
                  </p>

                  <p className="mt-1.5 text-[11.5px] text-ink-tertiary">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10.5px] tabular-nums text-ink-subtle">
                  <span>{item.rowCount} rows</span>
                  <span>{item.executionTimeMs} ms</span>

                  <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-medium">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        item.status === "success"
                          ? "bg-success"
                          : "bg-danger"
                      }`}
                    />
                    <span
                      className={
                        item.status === "success"
                          ? "text-success-ink"
                          : "text-danger-ink"
                      }
                    >
                      {item.status === "success"
                        ? "Success"
                        : "Failed"}
                    </span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 0 && (
          <div className="flex items-center justify-between border-t border-hairline px-5 py-4 sm:px-6">
            <p className="text-[12px] text-ink-subtle">
              Page {pagination.currentPage} of{" "}
              {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || loading}
                onClick={() => goToPage(page - 1)}
                className="rounded-lg border border-hairline bg-surface-1 p-2 text-ink-subtle transition hover:border-hairline-strong hover:text-ink disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                type="button"
                disabled={!pagination.hasNextPage || loading}
                onClick={() => goToPage(page + 1)}
                className="rounded-lg border border-hairline bg-surface-1 p-2 text-ink-subtle transition hover:border-hairline-strong hover:text-ink disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedQuery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="panel panel-raised max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-hairline p-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-primary-text">
                  <Code2 size={16} />
                </span>

                <div>
                  <p className="eyebrow">Record</p>
                  <h3 className="mt-0.5 font-serif text-[20px] font-medium tracking-[-0.015em] text-ink">
                    Query details
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-full p-2 text-ink-subtle transition hover:bg-surface-2 hover:text-ink"
                aria-label="Close query details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              <div>
                <p className="eyebrow mb-2">Question</p>
                <p className="text-[14px] leading-7 text-ink-muted">
                  {selectedQuery.question}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="eyebrow">Generated SQL</p>

                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-1 px-2.5 py-1.5 text-[11.5px] font-medium text-ink-subtle transition hover:border-hairline-strong hover:text-ink"
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? "Copied" : "Copy SQL"}
                  </button>
                </div>

                <pre className="overflow-x-auto rounded-xl border border-code-border bg-code-bg p-4 font-mono text-[12.5px] leading-7 text-code-ink">
                  <code>
                    {selectedQuery.generatedSQL || "No SQL was generated."}
                  </code>
                </pre>
              </div>

              {selectedQuery.errorMessage && (
                <div className="rounded-xl border border-danger/25 bg-danger-soft p-3.5 text-[12.5px] leading-6 text-danger-ink">
                  {selectedQuery.errorMessage}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface-2/70 p-4">
                  <p className="text-[11.5px] font-medium text-ink-subtle">
                    Rows returned
                  </p>
                  <p className="mt-2 font-serif text-[28px] font-medium leading-none tabular-nums text-ink">
                    {selectedQuery.rowCount}
                  </p>
                </div>

                <div className="rounded-xl bg-surface-2/70 p-4">
                  <p className="text-[11.5px] font-medium text-ink-subtle">
                    Execution time
                  </p>
                  <p className="mt-2 font-serif text-[28px] font-medium leading-none tabular-nums text-ink">
                    {selectedQuery.executionTimeMs} ms
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-hairline pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11.5px] text-ink-tertiary">
                  Executed{" "}
                  {new Date(selectedQuery.createdAt).toLocaleString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRerun}
                    className="flex items-center gap-1.5 rounded-xl border border-hairline bg-surface-1 px-3.5 py-2 text-[12px] font-medium text-ink-muted transition hover:border-hairline-strong hover:text-ink"
                  >
                    <RotateCcw size={13} />
                    Rerun
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex items-center gap-1.5 rounded-xl border border-danger/25 px-3.5 py-2 text-[12px] font-medium text-danger-ink transition hover:bg-danger-soft"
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
