import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowUp,
  Check,
  Clock3,
  Code2,
  Copy,
  Database,
  Download,
  LoaderCircle,
  Sparkles,
  Table2,
} from "lucide-react";

import api from "../services/api";
import { downloadCsv } from "../utils/csv";

export default function QueryEditor() {
  const [searchParams] = useSearchParams();
  const [question, setQuestion] = useState(
    () => searchParams.get("question") || ""
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerateQuery = async () => {
    if (!question.trim()) {
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    try {
      const response = await api.post("/query", {
        question: question.trim(),
      });

      setResult(response.data.data);
      window.dispatchEvent(new Event("query-history-updated"));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while processing your query."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopySql = async () => {
    if (!result?.generatedSQL) {
      return;
    }

    try {
      await navigator.clipboard.writeText(result.generatedSQL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Could not copy the SQL to your clipboard.");
    }
  };

  const handleExportCsv = () => {
    if (result?.results?.length) {
      downloadCsv("nexquery-results.csv", result.results);
    }
  };

  return (
    <div className="space-y-4">
      {/* Query input */}
      <div className="panel p-5 transition-colors focus-within:border-primary/50">
        <div className="mb-3 flex items-center gap-2">
          <Sparkles size={15} className="text-primary" />

          <span className="text-[13px] font-medium text-ink">
            Ask your database
          </span>

          <span className="ml-auto rounded-full border border-hairline bg-surface-2 px-2 py-0.5 text-[9px] font-medium uppercase tracking-[0.12em] text-ink-tertiary">
            AI powered
          </span>
        </div>

        <textarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
              handleGenerateQuery();
            }
          }}
          placeholder="Ask anything about your data... e.g. Show the top 5 most expensive products"
          rows={4}
          disabled={loading}
          className="w-full resize-none bg-transparent text-[15px] leading-7 text-ink caret-primary outline-none placeholder:text-ink-tertiary disabled:opacity-50"
        />

        <div className="mt-3 flex flex-col gap-3 border-t border-hairline pt-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[11px] text-ink-tertiary">
            Natural language to SQL · Ctrl + Enter to run
          </span>

          <button
            type="button"
            onClick={handleGenerateQuery}
            disabled={!question.trim() || loading}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[12px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition hover:bg-primary-hover disabled:opacity-40"
          >
            {loading ? (
              <>
                <LoaderCircle size={14} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                Generate SQL
                <ArrowUp size={14} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-danger/20 bg-danger/10 p-3.5 text-[12px] text-[#ff7b72]">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Query results */}
      {result && (
        <div className="space-y-4">
          {/* Execution statistics */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="panel p-4">
              <div className="flex items-center gap-2 text-[11px] text-ink-subtle">
                <Database size={14} className="text-ink-tertiary" />
                Rows returned
              </div>
              <p className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink">
                {result.rowCount}
              </p>
            </div>

            <div className="panel p-4">
              <div className="flex items-center gap-2 text-[11px] text-ink-subtle">
                <Clock3 size={14} className="text-ink-tertiary" />
                Execution time
              </div>
              <p className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink">
                {result.executionTimeMs} ms
              </p>
            </div>
          </div>

          {/* Generated SQL */}
          <div className="panel overflow-hidden">
            <div className="flex items-center gap-2 border-b border-hairline px-5 py-3.5">
              <Code2 size={15} className="text-ink-tertiary" />
              <h3 className="text-[13px] font-medium text-ink">
                Generated SQL
              </h3>

              <button
                type="button"
                onClick={handleCopySql}
                className="ml-auto flex items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-2.5 py-1.5 text-[11px] text-ink-subtle transition hover:bg-surface-2 hover:text-ink"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <pre className="overflow-x-auto bg-canvas/60 p-5 font-mono text-[12px] leading-6 text-ink-muted">
              <code>{result.generatedSQL}</code>
            </pre>
          </div>

          {/* Dynamic results table */}
          <div className="panel overflow-hidden">
            <div className="flex items-center gap-2 border-b border-hairline px-5 py-3.5">
              <Table2 size={15} className="text-ink-tertiary" />
              <h3 className="text-[13px] font-medium text-ink">
                Query results
              </h3>

              <div className="ml-auto flex items-center gap-3">
                <span className="text-[11px] text-ink-tertiary">
                  {result.rowCount} rows
                </span>

                {result.results?.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="flex items-center gap-1.5 rounded-md border border-hairline bg-surface-1 px-2.5 py-1.5 text-[11px] text-ink-subtle transition hover:bg-surface-2 hover:text-ink"
                  >
                    <Download size={13} />
                    CSV
                  </button>
                )}
              </div>
            </div>

            {result.results?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12.5px]">
                  <thead className="bg-surface-2/70 text-[10px] uppercase tracking-[0.1em] text-ink-tertiary">
                    <tr>
                      {Object.keys(result.results[0]).map((column) => (
                        <th
                          key={column}
                          className="whitespace-nowrap px-5 py-2.5 font-medium"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {result.results.map((row, rowIndex) => (
                      <tr
                        key={rowIndex}
                        className="border-t border-hairline transition hover:bg-surface-2/40"
                      >
                        {Object.keys(result.results[0]).map((column) => (
                          <td
                            key={column}
                            className="whitespace-nowrap px-5 py-2.5 tabular-nums text-ink-muted"
                          >
                            {row[column] === null ? (
                              <span className="text-ink-tertiary">NULL</span>
                            ) : (
                              String(row[column])
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="p-6 text-[12px] text-ink-subtle">
                Query executed successfully, but no records were found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
