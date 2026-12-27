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
    <div className="mb-9">
      <section className="border-y border-hairline-strong py-4 sm:py-[18px]">
        <label htmlFor="query-question" className="eyebrow block">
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
          rows={2}
          disabled={loading}
          className="mt-2 w-full resize-none bg-transparent font-serif text-[23px] font-normal leading-[1.35] tracking-[-0.01em] text-ink caret-primary outline-none placeholder:text-ink-tertiary/70 disabled:opacity-50 sm:text-[25px]"
        />

        <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2 text-[11.5px] text-ink-subtle">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Read-only, validated before it runs
          </span>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 sm:flex">
              <kbd className="rounded-[3px] border border-hairline-strong bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
                Ctrl
              </kbd>
              <span className="text-[10px] text-ink-tertiary">+</span>
              <kbd className="rounded-[3px] border border-hairline-strong bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
                ↵
              </kbd>
            </span>

            <button
              type="button"
              onClick={handleGenerateQuery}
              disabled={!question.trim() || loading}
              className="btn-primary ml-1.5"
            >
              {loading ? (
                <>
                  <LoaderCircle size={13} className="animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate SQL"
              )}
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 border-l-2 border-danger bg-danger-soft/50 px-4 py-3 text-[12.5px] leading-6 text-danger-ink">
          <AlertCircle size={15} className="mt-1 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="run-thread mt-8">
          <section className="run-node">
            <div className="mb-2 flex items-end justify-between gap-3">
              <div>
                <span className="sr-only">Step 1</span>
                <h2 className="font-serif text-[23px] font-medium leading-tight tracking-[-0.015em] text-ink">
                  Generated SQL
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCopySql}
                className="btn-quiet"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <pre className="overflow-x-auto rounded-[4px] border-l-[3px] border-primary bg-code-bg px-[18px] py-4 font-mono text-[12px] leading-[1.85] text-code-ink">
              <code>{result.generatedSQL}</code>
            </pre>
          </section>

          <section className="run-node">
            <span className="sr-only">Step 2</span>
            <h2 className="font-serif text-[23px] font-medium leading-tight tracking-[-0.015em] text-ink">
              Checked
            </h2>

            <div className="mt-0.5 border-t border-hairline pt-3">
              <p className="text-[13px] leading-[1.6] text-ink-muted">
                Read-only statement on an allowed table. Results are capped at
                100 rows.
              </p>

              <ul className="mt-2 flex flex-wrap gap-x-[18px] gap-y-1.5 text-[11.5px] font-semibold text-success-ink">
                {guardrails.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check size={12} strokeWidth={3} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="run-node">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="sr-only">Step 3</span>
                <h2 className="font-serif text-[23px] font-medium leading-tight tracking-[-0.015em] text-ink">
                  Results
                </h2>

                <span className="font-mono text-[10px] tabular-nums text-ink-tertiary">
                  {result.rowCount} rows in {result.executionTimeMs} ms
                </span>
              </div>

              {rows.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="btn-quiet"
                >
                  <Download size={12} />
                  Download CSV
                </button>
              )}
            </div>

            {rows.length > 0 ? (
              <div className="overflow-hidden border-t-[1.5px] border-b border-t-ink border-b-hairline-strong bg-surface-1">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr>
                        {columns.map((column) => (
                          <th
                            key={column}
                            className={`whitespace-nowrap border-b border-hairline-strong px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle first:pl-2 last:pr-2 ${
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

                    <tbody className="[&>tr:last-child>td]:border-b-0">
                      {rows.map((row, rowIndex) => (
                        <tr
                          key={rowIndex}
                          className="transition-colors hover:bg-surface-2/40"
                        >
                          {columns.map((column) => (
                            <td
                              key={column}
                              className={`border-b border-hairline px-3 py-3 first:pl-2 last:pr-2 ${
                                numericColumns.has(column)
                                  ? "text-right font-mono text-[11.5px] tabular-nums text-ink"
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
              <p className="border-t border-hairline py-5 text-[13px] text-ink-subtle">
                Query ran successfully, but no rows were found.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
