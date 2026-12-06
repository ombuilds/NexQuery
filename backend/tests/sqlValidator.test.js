import { describe, expect, it } from "vitest";
import { validateSQL } from "../utils/sqlValidator.js";

describe("validateSQL", () => {
  it("allows a simple SELECT on an allowed table", () => {
    const result = validateSQL("SELECT * FROM products");

    expect(result.valid).toBe(true);
    expect(result.sql).toContain("LIMIT 100");
    expect(result.sql).toContain("MAX_EXECUTION_TIME");
  });

  it("allows joins and subqueries using allowed tables", () => {
    const result = validateSQL(
      "SELECT c.customer_name, o.order_id FROM customers c " +
        "JOIN orders o ON o.customer_id = c.customer_id " +
        "WHERE o.order_id IN (SELECT order_id FROM order_items)"
    );

    expect(result.valid).toBe(true);
  });

  it("rejects non-SELECT statements", () => {
    expect(validateSQL("DELETE FROM customers").valid).toBe(false);
    expect(validateSQL("UPDATE products SET price = 0").valid).toBe(false);
    expect(validateSQL("DROP TABLE products").valid).toBe(false);
  });

  it("rejects multiple statements", () => {
    const result = validateSQL(
      "SELECT * FROM products; DELETE FROM customers"
    );

    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/Multiple SQL statements/i);
  });

  it("rejects tables outside the allowlist", () => {
    expect(validateSQL("SELECT * FROM unknown_table").valid).toBe(false);
    expect(
      validateSQL("SELECT * FROM information_schema.tables").valid
    ).toBe(false);
  });

  it("rejects other databases", () => {
    const result = validateSQL(
      "SELECT * FROM other_database.products"
    );

    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/database/i);
  });

  it("allows the configured database prefix", () => {
    const result = validateSQL(
      "SELECT * FROM querycraft_demo.products",
      { database: "querycraft_demo" }
    );

    expect(result.valid).toBe(true);
  });

  it("rejects dangerous functions", () => {
    expect(validateSQL("SELECT SLEEP(10)").valid).toBe(false);
    expect(validateSQL("SELECT BENCHMARK(1000000, MD5('x'))").valid).toBe(
      false
    );
    expect(validateSQL("SELECT LOAD_FILE('/etc/passwd')").valid).toBe(
      false
    );
  });

  it("rejects locking reads and CTEs", () => {
    expect(validateSQL("SELECT * FROM products FOR UPDATE").valid).toBe(
      false
    );
    expect(
      validateSQL(
        "WITH recent AS (SELECT * FROM products) SELECT * FROM recent"
      ).valid
    ).toBe(false);
  });

  it("supports a custom table allowlist", () => {
    const allowed = validateSQL("SELECT * FROM sales", {
      allowedTables: ["sales"],
    });

    const rejected = validateSQL("SELECT * FROM products", {
      allowedTables: ["sales"],
    });

    expect(allowed.valid).toBe(true);
    expect(rejected.valid).toBe(false);
  });
});
