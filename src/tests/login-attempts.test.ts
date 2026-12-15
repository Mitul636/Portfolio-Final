import { afterEach, describe, expect, it } from "vitest";

import { clearLoginAttempts, consumeLoginAttempt } from "@/server/rate-limit/login-attempts";

describe("login attempt limiter", () => {
  afterEach(() => {
    clearLoginAttempts("test-address");
  });

  it("blocks attempts after the configured limit", () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(consumeLoginAttempt("test-address").allowed).toBe(true);
    }

    const blocked = consumeLoginAttempt("test-address");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("clears attempts after successful authentication", () => {
    consumeLoginAttempt("test-address");
    clearLoginAttempts("test-address");

    expect(consumeLoginAttempt("test-address").allowed).toBe(true);
  });
});
