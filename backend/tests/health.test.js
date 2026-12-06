import { describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";
import healthRoutes from "../routes/healthRoutes.js";

const { createHealthRouter } = healthRoutes;

const buildApp = ({ mongoReadyState = 1, query = vi.fn() } = {}) => {
  const app = express();

  app.use(
    "/api/health",
    createHealthRouter({
      dbPool: { query },
      getMongoReadyState: () => mongoReadyState,
    })
  );

  return { app, query };
};

describe("GET /api/health", () => {
  it("reports healthy databases", async () => {
    const { app, query } = buildApp();
    query.mockResolvedValue([[]]);

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.databases).toEqual({
      mysql: "Connected",
      mongodb: "Connected",
    });
  });

  it("reports a degraded service when MongoDB is unavailable", async () => {
    const { app, query } = buildApp({ mongoReadyState: 0 });
    query.mockResolvedValue([[]]);

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body.databases.mongodb).toBe("Disconnected");
  });

  it("reports a failed check when MySQL is unavailable", async () => {
    const { app, query } = buildApp();
    query.mockRejectedValue(new Error("connection lost"));

    const response = await request(app).get("/api/health");

    expect(response.status).toBe(503);
    expect(response.body.databases.mysql).toBe("Disconnected");
  });
});
