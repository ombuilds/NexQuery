const { pool } = require("../config/mysql");

const CACHE_TTL_MS = 5 * 60 * 1000;

let schemaCache = null;
let detailsCache = null;
let tablesCache = null;

const isFresh = (entry) => entry && entry.expiresAt > Date.now();

const clearSchemaCache = () => {
  schemaCache = null;
  detailsCache = null;
  tablesCache = null;
};

const getDatabase = () => {
  const database = process.env.MYSQL_DATABASE;

  if (!database) {
    throw new Error("MYSQL_DATABASE is not configured");
  }

  return database;
};

const buildSchemaText = (columns, relationships, database) => {
  let schema = `Database: ${database}\n\n`;
  const seenTables = new Set();

  for (const column of columns) {
    const tableName = column.TABLE_NAME;

    if (!seenTables.has(tableName)) {
      seenTables.add(tableName);
      schema += `\nTable: ${tableName}\n`;
    }

    schema += `- ${column.COLUMN_NAME} (${column.DATA_TYPE})`;

    if (column.COLUMN_KEY === "PRI") {
      schema += " [PRIMARY KEY]";
    }

    schema += "\n";
  }

  if (relationships.length > 0) {
    schema += "\nRelationships:\n";

    for (const relation of relationships) {
      schema +=
        `- ${relation.TABLE_NAME}.${relation.COLUMN_NAME} ` +
        `references ${relation.REFERENCED_TABLE_NAME}.` +
        `${relation.REFERENCED_COLUMN_NAME}\n`;
    }
  }

  return schema;
};

const buildSchemaDetails = (columns, relationships, database) => {
  const tables = {};

  for (const column of columns) {
    const tableName = column.TABLE_NAME;

    if (!tables[tableName]) {
      tables[tableName] = {
        tableName,
        columns: [],
      };
    }

    tables[tableName].columns.push({
      name: column.COLUMN_NAME,
      type: column.DATA_TYPE,
      key: column.COLUMN_KEY,
      nullable: column.IS_NULLABLE === "YES",
      defaultValue: column.COLUMN_DEFAULT,
      extra: column.EXTRA,
    });
  }

  return {
    database,
    totalTables: Object.keys(tables).length,
    totalColumns: columns.length,
    tables: Object.values(tables),
    relationships: relationships.map((relation) => ({
      fromTable: relation.TABLE_NAME,
      fromColumn: relation.COLUMN_NAME,
      toTable: relation.REFERENCED_TABLE_NAME,
      toColumn: relation.REFERENCED_COLUMN_NAME,
    })),
  };
};

const getDatabaseSchema = async () => {
  if (isFresh(schemaCache)) {
    return schemaCache.value;
  }

  const database = getDatabase();

  const [columns] = await pool.query(
    `SELECT
       TABLE_NAME,
       COLUMN_NAME,
       DATA_TYPE,
       COLUMN_KEY
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ?
     ORDER BY TABLE_NAME, ORDINAL_POSITION`,
    [database]
  );

  const [relationships] = await pool.query(
    `SELECT
       TABLE_NAME,
       COLUMN_NAME,
       REFERENCED_TABLE_NAME,
       REFERENCED_COLUMN_NAME
     FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = ?
       AND REFERENCED_TABLE_NAME IS NOT NULL`,
    [database]
  );

  if (columns.length === 0) {
    throw new Error("No database tables or columns found");
  }

  const schema = buildSchemaText(columns, relationships, database);

  schemaCache = {
    value: schema,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return schema;
};

const getAllowedTableNames = async () => {
  if (isFresh(tablesCache)) {
    return tablesCache.value;
  }

  const database = getDatabase();

  const [rows] = await pool.query(
    `SELECT TABLE_NAME
     FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = ?
       AND TABLE_TYPE = 'BASE TABLE'
     ORDER BY TABLE_NAME`,
    [database]
  );

  const tableNames = rows
    .map((row) => row.TABLE_NAME)
    .filter(Boolean);

  tablesCache = {
    value: tableNames,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return tableNames;
};

const getDatabaseSchemaDetails = async () => {
  if (isFresh(detailsCache)) {
    return detailsCache.value;
  }

  const database = getDatabase();

  const [columns] = await pool.query(
    `SELECT
       TABLE_NAME,
       COLUMN_NAME,
       DATA_TYPE,
       COLUMN_KEY,
       IS_NULLABLE,
       COLUMN_DEFAULT,
       EXTRA
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ?
     ORDER BY TABLE_NAME, ORDINAL_POSITION`,
    [database]
  );

  const [relationships] = await pool.query(
    `SELECT
       TABLE_NAME,
       COLUMN_NAME,
       REFERENCED_TABLE_NAME,
       REFERENCED_COLUMN_NAME
     FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
     WHERE TABLE_SCHEMA = ?
       AND REFERENCED_TABLE_NAME IS NOT NULL`,
    [database]
  );

  const details = buildSchemaDetails(columns, relationships, database);

  detailsCache = {
    value: details,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return details;
};

module.exports = {
  getDatabaseSchema,
  getDatabaseSchemaDetails,
  getAllowedTableNames,
  clearSchemaCache,
  buildSchemaText,
  buildSchemaDetails,
};
