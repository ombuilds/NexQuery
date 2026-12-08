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
        <div className="mb-3 flex items-center gap-2 text-ink-tertiary">
          <Database size={14} />
          <span className="text-[11px] font-medium uppercase tracking-[0.14em]">
            Workspace / Database
          </span>
        </div>

        <h1 className="text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[40px]">
          Database schema
        </h1>

        <p className="mt-3 max-w-xl text-[13px] leading-6 text-ink-subtle">
          Explore the tables, columns, keys, and relationships that
          NexQuery can safely query.
        </p>
      </div>

      {loading ? (
        <div className="panel p-12 text-center text-[12px] text-ink-subtle">
          Loading database schema...
        </div>
      ) : error ? (
        <div className="rounded-lg border border-danger/20 bg-danger/10 p-8 text-center text-[12px] text-[#ff7b72]">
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
      ) : schema ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-[12px] text-ink-subtle">Tables</p>
                <Table2 size={16} className="text-ink-tertiary" />
              </div>
              <p className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {schema.totalTables}
              </p>
            </div>

            <div className="panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-[12px] text-ink-subtle">Columns</p>
                <KeyRound size={16} className="text-ink-tertiary" />
              </div>
              <p className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {schema.totalColumns}
              </p>
            </div>

            <div className="panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-[12px] text-ink-subtle">Relationships</p>
                <Link2 size={16} className="text-ink-tertiary" />
              </div>
              <p className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-ink">
                {schema.relationships.length}
              </p>
            </div>
          </div>

          <div className="panel flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-ink">
                {schema.database}
              </p>
              <p className="mt-1 text-[11px] text-ink-tertiary">
                Read-only demo database
              </p>
            </div>

            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-tertiary"
              />

              <input
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Find a table or column..."
                className="w-full rounded-lg border border-hairline bg-canvas py-2 pl-9 pr-3 text-[12px] text-ink outline-none transition placeholder:text-ink-tertiary focus:border-primary/60 focus:ring-2 focus:ring-primary/20 sm:w-72"
              />
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {filteredTables.map((table) => (
              <div
                key={table.tableName}
                className="panel overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <Table2 size={15} className="text-primary" />
                    <h2 className="font-mono text-[12.5px] font-medium text-ink">
                      {table.tableName}
                    </h2>
                  </div>

                  <span className="text-[11px] text-ink-tertiary">
                    {table.columns.length} columns
                  </span>
                </div>

                <div className="divide-y divide-hairline">
                  {table.columns.map((column) => (
                    <div
                      key={column.name}
                      className="flex flex-col gap-2 px-5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-mono text-[12px] text-ink-muted">
                            {column.name}
                          </p>

                          {column.key === "PRI" && (
                            <span className="rounded border border-primary/25 bg-primary/10 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-primary-hover">
                              PK
                            </span>
                          )}

                          {column.key === "UNI" && (
                            <span className="rounded border border-hairline bg-surface-2 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-ink-subtle">
                              Unique
                            </span>
                          )}

                          {column.nullable && (
                            <span className="rounded border border-hairline bg-surface-2 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.08em] text-ink-tertiary">
                              Nullable
                            </span>
                          )}
                        </div>

                        {column.defaultValue !== null &&
                          column.defaultValue !== undefined && (
                            <p className="mt-1 truncate text-[10px] text-ink-tertiary">
                              default: {String(column.defaultValue)}
                            </p>
                          )}
                      </div>

                      <span className="shrink-0 rounded-md border border-hairline bg-surface-2 px-2 py-0.5 font-mono text-[10px] text-ink-subtle">
                        {column.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {filteredTables.length === 0 && (
            <div className="panel p-10 text-center text-[12px] text-ink-subtle">
              No tables or columns match “{filter}”.
            </div>
          )}

          <div className="panel p-5">
            <div className="mb-4 flex items-center gap-2">
              <Link2 size={15} className="text-primary" />
              <h2 className="text-[13px] font-medium text-ink">
                Relationships
              </h2>
            </div>

            {filteredRelationships.length === 0 ? (
              <p className="text-[12px] text-ink-subtle">
                No relationships match your search.
              </p>
            ) : (
              <div className="space-y-1.5">
                {filteredRelationships.map((relationship) => (
                  <div
                    key={`${relationship.fromTable}.${relationship.fromColumn}-${relationship.toTable}.${relationship.toColumn}`}
                    className="flex flex-col gap-1 rounded-md border border-hairline bg-surface-2/60 px-4 py-2.5 text-[11px] text-ink-subtle sm:flex-row sm:items-center sm:gap-2"
                  >
                    <span className="font-mono text-ink-muted">
                      {relationship.fromTable}.{relationship.fromColumn}
                    </span>
                    <span className="text-ink-tertiary">→</span>
                    <span className="font-mono text-ink-muted">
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
