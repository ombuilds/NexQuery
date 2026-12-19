import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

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
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow">Reference</p>

        <h1 className="mt-3 font-serif text-[38px] font-medium leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px]">
          Database schema
        </h1>

        <p className="mt-3 max-w-xl text-[14.5px] leading-7 text-ink-muted">
          Explore the tables, columns, keys, and relationships that
          NexQuery can safely query.
        </p>
      </header>

      {loading ? (
        <div className="panel p-12 text-center font-serif text-[15px] italic text-ink-subtle">
          Loading database schema...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-danger/25 bg-danger-soft p-8 text-center text-[13px] text-danger-ink">
          {error}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setReloadToken((value) => value + 1);
            }}
            className="ml-2 font-medium underline-offset-2 hover:underline"
          >
            Retry
          </button>
        </div>
      ) : schema ? (
        <div className="space-y-4">
          <div className="panel grid grid-cols-3 divide-x divide-hairline overflow-hidden">
            <div className="px-4 py-4 sm:px-6 sm:py-5">
              <p className="text-[11.5px] font-medium text-ink-subtle">
                Tables
              </p>
              <p className="mt-1.5 font-serif text-[28px] font-medium leading-none tabular-nums tracking-[-0.02em] text-ink sm:text-[32px]">
                {schema.totalTables}
              </p>
            </div>

            <div className="px-4 py-4 sm:px-6 sm:py-5">
              <p className="text-[11.5px] font-medium text-ink-subtle">
                Columns
              </p>
              <p className="mt-1.5 font-serif text-[28px] font-medium leading-none tabular-nums tracking-[-0.02em] text-ink sm:text-[32px]">
                {schema.totalColumns}
              </p>
            </div>

            <div className="px-4 py-4 sm:px-6 sm:py-5">
              <p className="text-[11.5px] font-medium text-ink-subtle">
                Relationships
              </p>
              <p className="mt-1.5 font-serif text-[28px] font-medium leading-none tabular-nums tracking-[-0.02em] text-ink sm:text-[32px]">
                {schema.relationships.length}
              </p>
            </div>
          </div>

          <div className="panel flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="font-mono text-[13px] text-ink">
                {schema.database}
              </p>
              <p className="mt-1 text-[11.5px] text-ink-tertiary">
                Read-only demo database
              </p>
            </div>

            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-tertiary"
              />

              <input
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Find a table or column..."
                className="w-full rounded-xl border border-hairline bg-surface-2/70 py-2.5 pl-9 pr-3 text-[13px] text-ink outline-none transition placeholder:text-ink-tertiary focus:border-primary-focus/60 focus:ring-4 focus:ring-accent-soft sm:w-72"
              />
            </div>
          </div>

          {filteredTables.length > 0 && (
            <div className="panel overflow-hidden">
              {filteredTables.map((table, tableIndex) => (
                <section
                  key={table.tableName}
                  className={
                    tableIndex > 0 ? "border-t border-hairline" : ""
                  }
                >
                  <div className="flex items-center justify-between gap-4 bg-surface-2/60 px-5 py-3 sm:px-6">
                    <h2 className="font-mono text-[13px] font-medium text-ink">
                      {table.tableName}
                    </h2>

                    <span className="text-[11px] text-ink-tertiary">
                      {table.columns.length} columns
                    </span>
                  </div>

                  <div className="divide-y divide-hairline border-t border-hairline">
                    {table.columns.map((column) => (
                      <div
                        key={column.name}
                        className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-mono text-[12.5px] text-ink">
                              {column.name}
                            </p>

                            {column.key === "PRI" && (
                              <span className="rounded-md border border-primary/25 bg-accent-soft px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-primary-text">
                                PK
                              </span>
                            )}

                            {column.key === "UNI" && (
                              <span className="rounded-md border border-hairline bg-surface-2 px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.08em] text-ink-subtle">
                                Unique
                              </span>
                            )}

                            {column.nullable && (
                              <span className="rounded-md border border-hairline bg-surface-2 px-1.5 py-0.5 text-[9.5px] uppercase tracking-[0.08em] text-ink-tertiary">
                                Nullable
                              </span>
                            )}
                          </div>

                          {column.defaultValue !== null &&
                            column.defaultValue !== undefined && (
                              <p className="mt-1 truncate text-[11px] text-ink-tertiary">
                                default: {String(column.defaultValue)}
                              </p>
                            )}
                        </div>

                        <span className="shrink-0 self-start rounded-md border border-hairline bg-surface-2 px-2 py-1 font-mono text-[10.5px] text-ink-subtle sm:self-auto">
                          {column.type}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          {filteredTables.length === 0 && (
            <div className="panel p-10 text-center font-serif text-[15px] italic text-ink-subtle">
              No tables or columns match “{filter}”.
            </div>
          )}

          <div className="panel overflow-hidden">
            <div className="border-b border-hairline px-5 py-4 sm:px-6">
              <p className="eyebrow">Graph</p>
              <h2 className="mt-1 font-serif text-[21px] font-medium tracking-[-0.015em] text-ink">
                Relationships
              </h2>
            </div>

            {filteredRelationships.length === 0 ? (
              <p className="p-5 text-[13px] italic text-ink-subtle sm:px-6">
                No relationships match your search.
              </p>
            ) : (
              <div className="divide-y divide-hairline">
                {filteredRelationships.map((relationship) => (
                  <div
                    key={`${relationship.fromTable}.${relationship.fromColumn}-${relationship.toTable}.${relationship.toColumn}`}
                    className="flex flex-col gap-1.5 px-5 py-3.5 text-[12px] sm:flex-row sm:items-center sm:gap-2.5 sm:px-6"
                  >
                    <span className="font-mono text-ink-muted">
                      {relationship.fromTable}.{relationship.fromColumn}
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden text-primary-text sm:inline"
                    >
                      →
                    </span>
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
