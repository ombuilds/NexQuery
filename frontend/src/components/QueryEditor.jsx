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
    <div className="space-y-6">
      {/* Query input */}
      <div className="rounded-2xl border border-white/10 bg-[#111116] p-5 shadow-2xl shadow-black/20">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles size={17} className="text-violet-400" />

          <span className="text-sm font-medium text-zinc-200">
            Ask your database
          </span>

          <span className="ml-auto rounded-full border border-violet-400/20 bg-violet-500/10 px-2.5 py-1 text-[10px] text-violet-300">
            AI POWERED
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
          className="w-full resize-none bg-transparent text-sm leading-7 text-white outline-none placeholder:text-zinc-600 disabled:opacity-50"
        />

        <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs text-zinc-500">
            Natural language to SQL · Ctrl + Enter to run
          </span>

          <button
            type="button"
            onClick={handleGenerateQuery}
            disabled={!question.trim() || loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <>
                <LoaderCircle size={15} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                Generate SQL
                <ArrowUp size={15} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Query results */}
      {result && (
        <div className="space-y-5">
          {/* Execution statistics */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#111116] p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Database size={15} className="text-violet-400" />
                Rows returned
              </div>
              <p className="mt-2 text-2xl font-semibold text-white">
                {result.rowCount}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#111116] p-4">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <Clock3 size={15} className="text-violet-400" />
                Execution time
              </div>
              <p className="mt-2 text-2xl font-semibold text-white">
                {result.executionTimeMs} ms
              </p>
            </div>
          </div>

          {/* Generated SQL */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111116]">
            <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
              <Code2 size={17} className="text-violet-400" />
              <h3 className="text-sm font-medium">Generated SQL</h3>

              <button
                type="button"
                onClick={handleCopySql}
                className="ml-auto flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <pre className="overflow-x-auto p-5 text-sm leading-7 text-emerald-300">
              <code>{result.generatedSQL}</code>
            </pre>
          </div>

          {/* Dynamic results table */}
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111116]">
            <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
              <Table2 size={17} className="text-violet-400" />
              <h3 className="text-sm font-medium">Query results</h3>

              <div className="ml-auto flex items-center gap-3">
                <span className="text-xs text-zinc-500">
                  {result.rowCount} rows
                </span>

                {result.results?.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-white"
                  >
                    <Download size={14} />
                    CSV
                  </button>
                )}
              </div>
            </div>

            {result.results?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-xs text-zinc-400">
                    <tr>
                      {Object.keys(result.results[0]).map((column) => (
                        <th
                          key={column}
                          className="whitespace-nowrap px-5 py-3 font-medium"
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
                        className="border-t border-white/5 transition hover:bg-white/[0.03]"
                      >
                        {Object.keys(result.results[0]).map((column) => (
                          <td
                            key={column}
                            className="whitespace-nowrap px-5 py-3 text-zinc-300"
                          >
                            {row[column] === null
                              ? "NULL"
                              : String(row[column])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="p-6 text-sm text-zinc-500">
                Query executed successfully, but no records were found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
