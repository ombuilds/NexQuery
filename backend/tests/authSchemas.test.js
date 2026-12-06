import { describe, expect, it } from "vitest";
import {
  historyQuerySchema,
  idParamsSchema,
  questionSchema,
  registerSchema,
} from "../validators/schemas.js";

describe("request validators", () => {
  it("normalizes registration input", () => {
    const result = registerSchema.parse({
      name: "  Ada Lovelace  ",
      email: "  ADA@Example.com ",
      password: "password123",
    });

    expect(result.name).toBe("Ada Lovelace");
    expect(result.email).toBe("ada@example.com");
  });

  it("rejects weak passwords and invalid emails", () => {
    expect(
      registerSchema.safeParse({
        name: "Ada",
        email: "not-an-email",
        password: "password123",
      }).success
    ).toBe(false);

    expect(
      registerSchema.safeParse({
        name: "Ada",
        email: "ada@example.com",
        password: "short",
      }).success
    ).toBe(false);
  });

  it("enforces question length limits", () => {
    expect(questionSchema.safeParse({ question: "hi" }).success).toBe(
      false
    );
    expect(
      questionSchema.safeParse({ question: "a".repeat(501) }).success
    ).toBe(false);
    expect(
      questionSchema.safeParse({ question: "Show top products" }).success
    ).toBe(true);
  });

  it("coerces and defaults history pagination", () => {
    const result = historyQuerySchema.parse({
      page: "2",
      limit: "5",
    });

    expect(result).toEqual({
      page: 2,
      limit: 5,
      search: "",
    });
  });

  it("validates Mongo identifiers", () => {
    expect(
      idParamsSchema.safeParse({ id: "507f1f77bcf86cd799439011" }).success
    ).toBe(true);
    expect(idParamsSchema.safeParse({ id: "bad-id" }).success).toBe(false);
  });
});
