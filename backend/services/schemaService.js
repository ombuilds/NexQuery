
const { pool } = require("../config/mysql");

const getDatabaseSchema = async () => {
  const database = process.env.MYSQL_DATABASE;

  // Retrieve actual tables and columns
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

  // Retrieve actual foreign-key relationships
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

  let schema = `Database: ${database}\n\n`;

  for (const column of columns) {
    const tableName = column.TABLE_NAME;

    let table = schema.includes(`Table: ${tableName}`);

    if (!table) {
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


const getDatabaseSchemaDetails = async () => {
  const database = process.env.MYSQL_DATABASE;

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


module.exports = {
  getDatabaseSchema,
  getDatabaseSchemaDetails,
};