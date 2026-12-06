import { beforeEach, describe, expect, it, vi } from "vitest";
import { processQuestion } from "../services/queryService.js";

describe("processQuestion", () => {
  let deps;

  beforeEach(() => {
    deps = {
      getDatabaseSchema: vi.fn().mockResolvedValue("Database: querycraft_demo"),
      getAllowedTableNames: vi
        .fn()
        .mockResolvedValue(["products"]),
      generateSQL: vi.fn().mockResolvedValue("SELECT * FROM products"),
      validateSQL: vi.fn().mockReturnValue({
        valid: true,
        sql: "SELECT * FROM products LIMIT 100",
      }),
      executeSQL: vi.fn().mockResolvedValue({
        rows: [{ product_id: 1 }],
        rowCount: 1,
        executionTimeMs: 12,
      }),
      saveHistory: vi.fn().mockResolvedValue({}),
    };
  });

  it("generates, validates, executes and saves a successful query", async () => {
    const result = await processQuestion(
      "show products",
      "user-1",
      deps
    );

    expect(result).toMatchObject({
      question: "show products",
      generatedSQL: "SELECT * FROM products",
      validatedSQL: "SELECT * FROM products LIMIT 100",
      rowCount: 1,
      executionTimeMs: 12,
    });
    expect(deps.executeSQL).toHaveBeenCalledWith(
      "SELECT * FROM products LIMIT 100"
    );
    expect(deps.saveHistory).toHaveBeenCalledWith(
      expect.objectContaining({
        user: "user-1",
        status: "success",
        rowCount: 1,
      })
    );
  });

  it("saves a failed history record when validation rejects the SQL", async () => {
    deps.validateSQL.mockReturnValue({
      valid: false,
      error: "Access to table 'users' is not allowed",
    });

    await expect(
      processQuestion("show users", "user-1", deps)
    ).rejects.toThrow(/rejected/i);

    expect(deps.executeSQL).not.toHaveBeenCalled();
    expect(deps.saveHistory).toHaveBeenCalledWith(
      expect.objectContaining({
        user: "user-1",
        status: "failed",
        errorMessage: expect.stringMatching(/rejected/i),
      })
    );
  });

  it("rejects empty and overly long questions", async () => {
    await expect(
      processQuestion("   ", "user-1", deps)
    ).rejects.toThrow(/valid question/i);

    await expect(
      processQuestion("a".repeat(501), "user-1", deps)
    ).rejects.toThrow(/500 characters/i);
  });
});
