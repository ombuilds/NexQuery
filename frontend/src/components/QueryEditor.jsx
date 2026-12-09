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
    <div className="panel px-5 py-5 transition-colors focus-within:border-primary/40 sm:px-6">
      <textarea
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
        className="w-full resize-none bg-transparent text-[15px] leading-7 text-ink caret-primary outline-none placeholder:text-ink-tertiary disabled:opacity-50"
      />

      <div className="mt-2 flex flex-col gap-3 border-t border-hairline pt-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-1.5 text-[11px] text-ink-tertiary">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Read-only SQL, validated before it runs
        </span>

        <div className="flex items-center gap-3">
          <span className="hidden text-[11px] text-ink-tertiary sm:inline">
            Ctrl + Enter
          </span>

          <button
            type="button"
            onClick={handleGenerateQuery}
            disabled={!question.trim() || loading}
            className="flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-medium text-white transition hover:bg-primary-hover disabled:bg-surface-3 disabled:text-ink-tertiary disabled:hover:bg-surface-3"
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

      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger/10 p-3 text-[12px] text-[#ff7b72]">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="run-thread mt-7">
          <section className="run-node">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="text-[12px] font-medium text-ink">
                Generated SQL
              </h2>

              <button
                type="button"
                onClick={handleCopySql}
                className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] text-ink-subtle transition hover:bg-surface-2 hover:text-ink"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <pre className="overflow-x-auto rounded-md border border-hairline bg-canvas px-4 py-3 font-mono text-[11.5px] leading-6 text-ink-muted">
              <code>{result.generatedSQL}</code>
            </pre>
          </section>

          <section className="run-node mt-5">
            <h2 className="text-[12px] font-medium text-ink">Checked</h2>

            <p className="mt-1 text-[11.5px] leading-5 text-ink-subtle">
              Read-only statement on an allowed table. Results are capped
              at 100 rows.
            </p>
          </section>

          <section className="run-node mt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h2 className="text-[12px] font-medium text-ink">
                  Results
                </h2>

                <span className="font-mono text-[10.5px] text-ink-tertiary">
                  {result.rowCount} rows in {result.executionTimeMs} ms
                </span>
              </div>

              {rows.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] text-ink-subtle transition hover:bg-surface-2 hover:text-ink"
                >
                  <Download size={12} />
                  Download CSV
                </button>
              )}
            </div>

            {rows.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12px]">
                  <thead>
                    <tr>
                      {columns.map((column) => (
                        <th
                          key={column}
                          className={`border-b border-hairline pb-2 font-normal text-[10.5px] text-ink-tertiary ${
                            numericColumns.has(column)
                              ? "text-right"
                              : "pr-6"
                          }`}
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-hairline">
                    {rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {columns.map((column) => (
                          <td
                            key={column}
                            className={`py-2.5 ${
                              numericColumns.has(column)
                                ? "text-right font-mono text-[11px] tabular-nums text-ink-muted"
                                : "pr-6 text-ink-muted"
                            }`}
                          >
                            {row[column] === null ? (
                              <span className="text-ink-tertiary">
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
            ) : (
              <p className="text-[12px] text-ink-subtle">
                Query ran successfully, but no rows were found.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
