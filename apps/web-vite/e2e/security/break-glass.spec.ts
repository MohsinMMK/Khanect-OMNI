import { test, expect } from "@playwright/test";

test.describe("Security / Break-Glass Emergency Access", () => {
  test("emergency access endpoint returns error when not configured", async ({ request }) => {
    // The emergency access API is public but requires EMERGENCY_ACCESS_TOKEN env var.
    // In most test environments this is not configured, so we expect a permission denied response.
    const response = await request.post("/api/auth/emergency/access", {
      data: {
        token: "some-random-token",
        user_id: "00000000-0000-0000-0000-000000000001",
      },
    });

    // Should not crash — expect either 403 (not configured) or 401/404 depending on middleware
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);

    const body = await response.text();
    // Should not expose stack traces or internal implementation details
    const hasLeak =
      body.includes("at ") || // stack trace
      body.includes("encore.dev") || // internal framework
      body.includes("runtime.gopanic") || // Go panic
      body.includes("goroutine ") || // Go runtime
      body.includes("services/backend"); // source path

    expect(hasLeak).toBe(false);
  });

  test("emergency access endpoint rejects empty payload", async ({ request }) => {
    const response = await request.post("/api/auth/emergency/access", {
      data: {},
    });

    // Should return a 4xx error, not 500
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);
  });

  test("emergency access endpoint rejects GET requests", async ({ request }) => {
    const response = await request.get("/api/auth/emergency/access");

    // POST-only endpoint should reject GET
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.status()).toBeLessThan(500);
  });
});
