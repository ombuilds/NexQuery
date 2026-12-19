import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api";
import { downloadCsv } from "../utils/csv";

const isNumericValue = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  if (typeof value === "string") {
    return /^-?\d+(?:\.\d+)?$/.test(value.trim());
  }

  return false;
};

const numericColumnsFor = (rows) => {
  const columns = rows.length ? Object.keys(rows[0]) : [];

  return new Set(
    columns.filter((column) => {
      const values = rows
        .map((row) => row[column])
        .filter((value) => value !== null && value !== undefined);

      return values.length > 0 && values.every(isNumericValue);
    })
  );
};

const guardrails = [
  "Single SELECT",
  "Allowed tables only",
  "Row limit applied",
  "Timeout guard",
];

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

  const rows = result?.results || [];
  const columns = rows.length ? Object.keys(rows[0]) : [];
  const numericColumns = numericColumnsFor(rows);

  return (
    <div className="panel px-5 py-5 transition-colors focus-within:border-primary-focus/60 focus-within:ring-4 focus-within:ring-accent-soft sm:px-7 sm:py-6">
      <label
        htmlFor="query-question"
        className="eyebrow block"
      >
        Your question
      </label>

      <textarea
        id="query-question"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            handleGenerateQuery();
          }
        }}
        aria-label="Question"
        placeholder="Ask anything about your data... e.g. Show the top 5 most expensive products"
        rows={3}
        disabled={loading}
        className="mt-3 w-full resize-none bg-transparent text-[16px] leading-7 text-ink caret-primary outline-none placeholder:text-ink-tertiary disabled:opacity-50 sm:text-[17px]"
      />

      <div className="mt-3 flex flex-col gap-3 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-2 text-[12px] text-ink-subtle">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Read-only, validated before it runs
        </span>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1 sm:flex">
            <kbd className="rounded-md border border-hairline bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
              Ctrl
            </kbd>
            <span className="text-[10px] text-ink-tertiary">+</span>
            <kbd className="rounded-md border border-hairline bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
              ↵
            </kbd>
          </span>

          <button
            type="button"
            onClick={handleGenerateQuery}
            disabled={!question.trim() || loading}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-[13px] font-medium text-primary-ink transition hover:bg-primary-hover disabled:bg-surface-3 disabled:text-ink-tertiary"
          >
            {loading ? (
              <>
                <LoaderCircle size={14} className="animate-spin" />
                Generating...
              </>
            ) : (
              "Generate SQL"
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger-soft p-3.5 text-[13px] leading-6 text-danger-ink">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="run-thread mt-8">
          <section className="run-node">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Step one</p>
                <h2 className="mt-1 font-serif text-[20px] font-medium tracking-[-0.01em] text-ink">
                  Generated SQL
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCopySql}
                className="flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-1 px-2.5 py-1.5 text-[11.5px] font-medium text-ink-subtle transition hover:border-hairline-strong hover:text-ink"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <pre className="overflow-x-auto rounded-xl border border-code-border bg-code-bg px-4 py-4 font-mono text-[12.5px] leading-7 text-code-ink sm:px-5">
              <code>{result.generatedSQL}</code>
            </pre>
          </section>

          <section className="run-node mt-7">
            <p className="eyebrow">Step two</p>
            <h2 className="mt-1 font-serif text-[20px] font-medium tracking-[-0.01em] text-ink">
              Checked
            </h2>

            <div className="mt-3 rounded-xl border border-success/20 bg-success-soft px-4 py-3.5">
              <p className="text-[12.5px] leading-6 text-success-ink">
                Read-only statement on an allowed table. Results are
                capped at 100 rows.
              </p>

              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] font-medium text-success-ink">
                {guardrails.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check size={12} strokeWidth={2.5} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="run-node mt-7">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Step three</p>

                <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-serif text-[20px] font-medium tracking-[-0.01em] text-ink">
                    Results
                  </h2>

                  <span className="font-mono text-[10.5px] tabular-nums text-ink-tertiary">
                    {result.rowCount} rows in {result.executionTimeMs} ms
                  </span>
                </div>
              </div>

              {rows.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex items-center gap-1.5 rounded-lg border border-hairline bg-surface-1 px-2.5 py-1.5 text-[11.5px] font-medium text-ink-subtle transition hover:border-hairline-strong hover:text-ink"
                >
                  <Download size={13} />
                  Download CSV
                </button>
              )}
            </div>

            {rows.length > 0 ? (
              <div className="overflow-hidden rounded-xl border border-hairline bg-surface-1">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="bg-surface-2/70">
                        {columns.map((column) => (
                          <th
                            key={column}
                            className={`whitespace-nowrap border-b border-hairline px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle ${
                              numericColumns.has(column)
                                ? "text-right"
                                : ""
                            }`}
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-hairline">
                      {rows.map((row, rowIndex) => (
                        <tr
                          key={rowIndex}
                          className="transition hover:bg-surface-2/50"
                        >
                          {columns.map((column) => (
                            <td
                              key={column}
                              className={`px-4 py-3 ${
                                numericColumns.has(column)
                                  ? "text-right font-mono text-[12px] tabular-nums text-ink"
                                  : "whitespace-nowrap text-ink-muted"
                              }`}
                            >
                              {row[column] === null ? (
                                <span className="font-serif italic text-ink-tertiary">
                                  NULL
                                </span>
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
              </div>
            ) : (
              <p className="rounded-xl border border-hairline bg-surface-2/50 px-4 py-5 text-[13px] text-ink-subtle">
                Query ran successfully, but no rows were found.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
