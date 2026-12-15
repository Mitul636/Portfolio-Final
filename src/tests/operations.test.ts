import { describe, expect, it } from "vitest";

import { buildHealthPayload } from "@/domain/health/health-payload";
import { buildLogPayload, sanitizeLogContext } from "@/lib/logger";

describe("logging helpers", () => {
  it("redacts sensitive values", () => {
    const sanitized = sanitizeLogContext({
      apiKey: "super-secret",
      authorization: "Bearer token",
      message: "private contact body",
      reason: "upload failed",
    });

    expect(sanitized.apiKey).toBe("[redacted]");
    expect(sanitized.authorization).toBe("[redacted]");
    expect(sanitized.message).toBe("[redacted]");
    expect(sanitized.reason).toBe("upload failed");
  });

  it("truncates long values", () => {
    const sanitized = sanitizeLogContext({ detail: "x".repeat(500) });

    expect(String(sanitized.detail).length).toBeLessThanOrEqual(201);
  });

  it("builds a structured payload", () => {
    const payload = buildLogPayload("error", "media_upload_failed", { mimeType: "image/png" });

    expect(payload.level).toBe("error");
    expect(payload.event).toBe("media_upload_failed");
    expect(payload.mimeType).toBe("image/png");
    expect(typeof payload.timestamp).toBe("string");
  });
});

describe("health payload", () => {
  it("reports ok when the environment and database are available", () => {
    const payload = buildHealthPayload({
      environmentConfigured: true,
      databaseStatus: "reachable",
      timestamp: "2026-01-01T00:00:00.000Z",
    });

    expect(payload.status).toBe("ok");
    expect(payload.checks.database).toBe("reachable");
  });

  it("reports degraded when the database is unreachable", () => {
    const payload = buildHealthPayload({
      environmentConfigured: true,
      databaseStatus: "unreachable",
      timestamp: "2026-01-01T00:00:00.000Z",
    });

    expect(payload.status).toBe("degraded");
  });

  it("reports degraded when the environment is missing", () => {
    const payload = buildHealthPayload({
      environmentConfigured: false,
      databaseStatus: "not_configured",
      timestamp: "2026-01-01T00:00:00.000Z",
    });

    expect(payload.status).toBe("degraded");
    expect(payload.checks.environment).toBe("missing");
  });
});
