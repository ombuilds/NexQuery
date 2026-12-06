import { useEffect, useMemo, useState } from "react";
import {
  Database,
  KeyRound,
  Link2,
  Search,
  Table2,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import api from "../services/api";

export default function SchemaExplorer() {
  const [schema, setSchema] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadSchema = async () => {
      try {
        const response = await api.get("/schema");

        if (!ignore) {
          setSchema(response.data.data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load the database schema."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadSchema();

    return () => {
      ignore = true;
    };
  }, [reloadToken]);

  const filteredTables = useMemo(() => {
    if (!schema) {
      return [];
    }

    const term = filter.trim().toLowerCase();

    if (!term) {
      return schema.tables;
    }

    return schema.tables
      .map((table) => {
        const tableMatches = table.tableName
          .toLowerCase()
          .includes(term);

        const matchingColumns = table.columns.filter((column) =>
          column.name.toLowerCase().includes(term)
        );

        if (!tableMatches && matchingColumns.length === 0) {
          return null;
        }

        return {
          ...table,
          columns: tableMatches ? table.columns : matchingColumns,
        };
      })
      .filter(Boolean);
  }, [schema, filter]);

  const filteredRelationships = useMemo(() => {
    if (!schema) {
      return [];
    }

    const term = filter.trim().toLowerCase();

    if (!term) {
      return schema.relationships;
    }

    return schema.relationships.filter(
      (relationship) =>
        relationship.fromTable.toLowerCase().includes(term) ||
        relationship.toTable.toLowerCase().includes(term) ||
        relationship.fromColumn.toLowerCase().includes(term) ||
        relationship.toColumn.toLowerCase().includes(term)
    );
  }, [schema, filter]);

  return (
    <AppLayout>
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2 text-violet-400">
          <Database size={17} />
          <span className="text-sm">WORKSPACE / DATABASE</span>
        </div>

        <h1 className="text-3xl font-semibold">Database schema</h1>

        <p className="mt-3 text-sm text-zinc-500">
          Explore the tables, columns, keys, and relationships that
          NexQuery can safely query.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#111116] p-12 text-center text-sm text-zinc-500">
          Loading database schema...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center text-sm text-red-400">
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
      ) : schema ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-[#111116] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-500">Tables</p>
                <Table2 size={17} className="text-violet-400" />
              </div>
              <p className="mt-3 text-2xl font-semibold">
                {schema.totalTables}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#111116] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-500">Columns</p>
                <KeyRound size={17} className="text-violet-400" />
              </div>
              <p className="mt-3 text-2xl font-semibold">
                {schema.totalColumns}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#111116] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-500">Relationships</p>
                <Link2 size={17} className="text-violet-400" />
              </div>
              <p className="mt-3 text-2xl font-semibold">
                {schema.relationships.length}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111116] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-200">
                {schema.database}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Read-only demo database
              </p>
            </div>

            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <input
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Find a table or column..."
                className="w-full rounded-lg border border-white/10 bg-[#09090b] py-2 pl-9 pr-3 text-xs text-zinc-200 outline-none transition placeholder:text-zinc-600 focus:border-violet-500/50 sm:w-72"
              />
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredTables.map((table) => (
              <div
                key={table.tableName}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#111116]"
              >
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Table2 size={16} className="text-violet-400" />
                    <h2 className="text-sm font-semibold">
                      {table.tableName}
                    </h2>
                  </div>

                  <span className="text-xs text-zinc-500">
                    {table.columns.length} columns
                  </span>
                </div>

                <div className="divide-y divide-white/5">
                  {table.columns.map((column) => (
                    <div
                      key={column.name}
                      className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm text-zinc-200">
                            {column.name}
                          </p>

                          {column.key === "PRI" && (
                            <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-300">
                              PK
                            </span>
                          )}

                          {column.key === "UNI" && (
                            <span className="rounded-full bg-sky-500/10 px-2 py-0.5 text-[10px] text-sky-300">
                              UNIQUE
                            </span>
                          )}

                          {column.nullable && (
                            <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-zinc-400">
                              NULLABLE
                            </span>
                          )}
                        </div>

                        {column.defaultValue !== null &&
                          column.defaultValue !== undefined && (
                            <p className="mt-1 truncate text-[11px] text-zinc-600">
                              default: {String(column.defaultValue)}
                            </p>
                          )}
                      </div>

                      <span className="shrink-0 rounded-lg bg-white/[0.03] px-2 py-1 font-mono text-[11px] text-zinc-400">
                        {column.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {filteredTables.length === 0 && (
            <div className="rounded-xl border border-white/10 bg-[#111116] p-10 text-center text-sm text-zinc-500">
              No tables or columns match “{filter}”.
            </div>
          )}

          <div className="rounded-xl border border-white/10 bg-[#111116] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Link2 size={17} className="text-violet-400" />
              <h2 className="text-sm font-semibold">Relationships</h2>
            </div>

            {filteredRelationships.length === 0 ? (
              <p className="text-sm text-zinc-500">
                No relationships match your search.
              </p>
            ) : (
              <div className="space-y-2">
                {filteredRelationships.map((relationship) => (
                  <div
                    key={`${relationship.fromTable}.${relationship.fromColumn}-${relationship.toTable}.${relationship.toColumn}`}
                    className="flex flex-col gap-1 rounded-lg bg-white/[0.02] px-4 py-3 text-xs text-zinc-400 sm:flex-row sm:items-center sm:gap-2"
                  >
                    <span className="font-mono text-zinc-300">
                      {relationship.fromTable}.{relationship.fromColumn}
                    </span>
                    <span className="text-zinc-600">→</span>
                    <span className="font-mono text-zinc-300">
                      {relationship.toTable}.{relationship.toColumn}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </AppLayout>
  );
}
