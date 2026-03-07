import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { proxy } from "./proxy";

import { createServerClient } from "@supabase/ssr";

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(),
}));

describe("proxy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows the landing page route without creating an auth client", async () => {
    vi.mocked(createServerClient).mockImplementation(() => {
      throw new Error("public root route should not initialize supabase auth");
    });

    const response = await proxy(
      new NextRequest("http://localhost:3000/"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(createServerClient).not.toHaveBeenCalled();
  });
});
