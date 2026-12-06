import { describe, expect, it } from "vitest";
import {
  buildSchemaDetails,
  buildSchemaText,
} from "../services/schemaService.js";

const columns = [
  {
    TABLE_NAME: "products",
    COLUMN_NAME: "product_id",
    DATA_TYPE: "int",
    COLUMN_KEY: "PRI",
    IS_NULLABLE: "NO",
    COLUMN_DEFAULT: null,
    EXTRA: "auto_increment",
  },
  {
    TABLE_NAME: "products",
    COLUMN_NAME: "product_name",
    DATA_TYPE: "varchar",
    COLUMN_KEY: "",
    IS_NULLABLE: "NO",
    COLUMN_DEFAULT: null,
    EXTRA: "",
  },
];

const relationships = [
  {
    TABLE_NAME: "order_items",
    COLUMN_NAME: "product_id",
    REFERENCED_TABLE_NAME: "products",
    REFERENCED_COLUMN_NAME: "product_id",
  },
];

describe("schema builders", () => {
  it("builds a schema string with tables, keys and relationships", () => {
    const schema = buildSchemaText(
      columns,
      relationships,
      "querycraft_demo"
    );

    expect(schema).toContain("Database: querycraft_demo");
    expect(schema).toContain("Table: products");
    expect(schema).toContain("[PRIMARY KEY]");
    expect(schema).toContain(
      "order_items.product_id references products.product_id"
    );
  });

  it("does not repeat a table heading for every column", () => {
    const schema = buildSchemaText(
      columns,
      relationships,
      "querycraft_demo"
    );

    expect(schema.match(/Table: products/g)).toHaveLength(1);
  });

  it("builds structured schema details", () => {
    const details = buildSchemaDetails(
      columns,
      relationships,
      "querycraft_demo"
    );

    expect(details.totalTables).toBe(1);
    expect(details.totalColumns).toBe(2);
    expect(details.tables[0].columns[0]).toMatchObject({
      name: "product_id",
      key: "PRI",
      nullable: false,
    });
    expect(details.relationships[0]).toMatchObject({
      fromTable: "order_items",
      toTable: "products",
    });
  });
});
