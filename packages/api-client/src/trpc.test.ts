import { describe, expect, it } from "vite-plus/test";
import { TRPC_ENDPOINT_PATH, buildTrpcUrl } from "./trpc.js";

describe("api-client trpc helpers", () => {
  it("builds default tRPC endpoint from an absolute base URL", () => {
    expect(buildTrpcUrl("https://omni.khanect.com")).toBe(
      `https://omni.khanect.com${TRPC_ENDPOINT_PATH}`,
    );
  });

  it("normalizes base URLs with a trailing slash", () => {
    expect(buildTrpcUrl("https://omni.khanect.com/")).toBe(
      `https://omni.khanect.com${TRPC_ENDPOINT_PATH}`,
    );
  });

  it("supports custom endpoint paths", () => {
    expect(buildTrpcUrl("https://omni.khanect.com/app/", "/api/custom")).toBe(
      "https://omni.khanect.com/api/custom",
    );
  });
});
