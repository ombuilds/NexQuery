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

          <h1 className="mt-2 font-serif text-[40px] font-medium leading-[1.02] tracking-[-0.03em] text-ink sm:text-[52px]">
            Query history
          </h1>

          <p className="mt-3 max-w-[560px] text-[14px] leading-[1.65] text-ink-muted">
            Search, revisit, and rerun queries you have already run.
          </p>
        </div>

        {pagination && (
          <p className="pb-1.5 font-mono text-[11px] tabular-nums text-ink-subtle">
            <span className="text-ink">{pagination.totalQueries}</span>{" "}
            queries
          </p>
        )}
      </header>

      <section className="border-t border-hairline-strong">
        <div className="flex flex-col gap-4 border-b border-hairline px-0.5 py-5 sm:flex-row sm:items-center sm:justify-between sm:py-6">
          <div>
            <p className="eyebrow">Log</p>
            <h2 className="mt-1 font-serif text-[23px] font-medium leading-tight tracking-[-0.015em] text-ink">
              All queries
            </h2>
            <p className="mt-1.5 text-[12px] text-ink-subtle">
              Search by question or generated SQL
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search
                size={14}
                className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-ink-tertiary"
              />

              <input
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search queries..."
                className="w-full border-b border-hairline-strong bg-transparent py-2 pl-6 pr-2 text-[13px] text-ink outline-none transition placeholder:text-ink-tertiary focus:border-primary"
              />
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={history.length === 0}
              className="btn-quiet h-[38px] px-3.5"
            >
              <Download size={13} />
              Export CSV
            </button>
          </div>
        </div>

        {actionError && (
          <div className="flex items-start gap-2.5 border-b border-danger/20 bg-danger-soft/50 px-4 py-3.5 text-[12.5px] text-danger-ink">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p>{actionError}</p>
            <button
              type="button"
              onClick={() => setActionError("")}
              className="ml-auto rounded-[4px] p-0.5 transition hover:bg-danger/10"
              aria-label="Dismiss error"
            >
              <X size={15} />
            </button>
          </div>
        )}

        {loading ? (
          <div className="px-2 py-14 text-center font-serif text-[15px] italic text-ink-subtle">
            Loading query history...
          </div>
        ) : error ? (
          <div className="px-2 py-14 text-center text-[13px] text-danger-ink">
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
          <div className="px-2 py-14 text-center">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface-1 text-ink-tertiary">
              <History size={19} />
            </div>

            <p className="font-serif text-[20px] font-medium text-ink">
              {search
                ? "No queries match your search."
                : "No queries found."}
            </p>

            <p className="mt-2 text-[12.5px] text-ink-subtle">
              Your executed queries will appear here.
            </p>
          </div>
        ) : (
          <div>
            {history.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => openQuery(item)}
                className="flex w-full flex-col gap-3 border-b border-hairline px-0.5 py-4 text-left transition-colors hover:bg-surface-1/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-ink">
                    {item.question}
                  </p>

                  <p className="mt-1.5 text-[11px] text-ink-tertiary">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10.5px] tabular-nums text-ink-subtle">
                  <span>{item.rowCount} rows</span>
                  <span>{item.executionTimeMs} ms</span>

                  <span className="flex items-center gap-1.5 font-sans text-[11.5px] font-medium">
                    <span
                      className={`h-[5px] w-[5px] rounded-full ${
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
          <div className="flex items-center justify-between border-t border-hairline px-0.5 py-4">
            <p className="text-[12px] text-ink-subtle">
              Page {pagination.currentPage} of{" "}
              {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || loading}
                onClick={() => goToPage(page - 1)}
                className="rounded-[3px] border border-hairline-strong bg-transparent p-1.5 text-ink-subtle transition hover:border-ink-tertiary hover:text-ink disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft size={15} />
              </button>

              <button
                type="button"
                disabled={!pagination.hasNextPage || loading}
                onClick={() => goToPage(page + 1)}
                className="rounded-[3px] border border-hairline-strong bg-transparent p-1.5 text-ink-subtle transition hover:border-ink-tertiary hover:text-ink disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </section>

      {selectedQuery && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="panel panel-raised max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[6px]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-hairline p-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline-strong text-primary-text">
                  <Code2 size={15} />
                </span>

                <div>
                  <p className="eyebrow">Record</p>
                  <h3 className="mt-0.5 font-serif text-[22px] font-medium tracking-[-0.015em] text-ink">
                    Query details
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-[4px] p-2 text-ink-subtle transition hover:bg-surface-2 hover:text-ink"
                aria-label="Close query details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              <div>
                <p className="eyebrow mb-2">Question</p>
                <p className="font-serif text-[22px] leading-[1.4] tracking-[-0.01em] text-ink">
                  {selectedQuery.question}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="eyebrow">Generated SQL</p>

                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="btn-quiet"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? "Copied" : "Copy SQL"}
                  </button>
                </div>

                <pre className="overflow-x-auto rounded-[4px] border-l-[3px] border-primary bg-code-bg p-4 font-mono text-[12.5px] leading-7 text-code-ink">
                  <code>
                    {selectedQuery.generatedSQL || "No SQL was generated."}
                  </code>
                </pre>
              </div>

              {selectedQuery.errorMessage && (
                <div className="border-l-2 border-danger bg-danger-soft/50 px-4 py-3 text-[12.5px] leading-6 text-danger-ink">
                  {selectedQuery.errorMessage}
                </div>
              )}

              <div className="grid grid-cols-2 border-y border-hairline-strong">
                <div className="border-r border-hairline py-4 pr-4">
                  <p className="text-[11.5px] font-medium text-ink-subtle">
                    Rows returned
                  </p>
                  <p className="mt-2.5 font-serif text-[29px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
                    {selectedQuery.rowCount}
                  </p>
                </div>

                <div className="py-4 pl-5">
                  <p className="text-[11.5px] font-medium text-ink-subtle">
                    Execution time
                  </p>
                  <p className="mt-2.5 font-serif text-[29px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">
                    {selectedQuery.executionTimeMs} ms
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11.5px] text-ink-tertiary">
                  Executed{" "}
                  {new Date(selectedQuery.createdAt).toLocaleString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleRerun}
                    className="btn-quiet"
                  >
                    <RotateCcw size={12} />
                    Rerun
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1.5 rounded-[3px] border border-danger/30 px-2.5 py-[5px] text-[11.5px] font-medium text-danger-ink transition hover:bg-danger-soft"
                  >
                    <Trash2 size={12} />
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
