/**
 * Token Refresh Tests - Phase 11 Implementation
 * Unit tests for token refresh functionality
 */

import { describe, test, expect, vi, beforeEach } from "vitest";
import type { RefreshRequest, RefreshResponse } from "./refresh";

// Mock Supabase client
const mockRefreshSession = vi.fn();
const mockSignOut = vi.fn();

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      refreshSession: mockRefreshSession,
      admin: {
        signOut: mockSignOut,
      },
    },
  }),
}));

describe("Token Refresh", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns new tokens on valid refresh", async () => {
    const mockResponse = {
      data: {
        session: {
          access_token: "new-access-token",
          refresh_token: "new-refresh-token",
          expires_in: 3600,
          id: "session-123",
        },
        user: {
          id: "user-123",
          email: "test@khanect.health",
          app_metadata: {
            role: "provider",
          },
        },
      },
      error: null,
    };

    mockRefreshSession.mockResolvedValue(mockResponse);

    const request: RefreshRequest = {
      refresh_token: "valid-refresh-token",
      device_id: "device-123",
    };

    // Import after mock setup
    const { refreshToken } = await import("./refresh");
    const response = await refreshToken(request);

    expect(response.access_token).toBe("new-access-token");
    expect(response.refresh_token).toBe("new-refresh-token");
    expect(response.token_type).toBe("Bearer");
    expect(response.expires_in).toBe(3600);
    expect(response.user.id).toBe("user-123");
  });

  test("rejects invalid refresh token", async () => {
    mockRefreshSession.mockResolvedValue({
      data: { session: null },
      error: { message: "Invalid refresh token" },
    });

    const { refreshToken } = await import("./refresh");
    
    await expect(
      refreshToken({ refresh_token: "invalid-token" })
    ).rejects.toThrow("Invalid or expired refresh token");
  });

  test("requires refresh token", async () => {
    const { refreshToken } = await import("./refresh");
    
    await expect(
      refreshToken({ refresh_token: "" })
    ).rejects.toThrow("Refresh token required");
  });

  test("logs refresh event with device ID", async () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    mockRefreshSession.mockResolvedValue({
      data: {
        session: {
          access_token: "token",
          refresh_token: "refresh",
          expires_in: 3600,
          id: "session-123",
        },
        user: {
          id: "user-123",
          email: "test@khanect.health",
          app_metadata: { role: "provider" },
        },
      },
      error: null,
    });

    const { refreshToken } = await import("./refresh");
    await refreshToken({
      refresh_token: "valid-token",
      device_id: "device-456",
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      "Token refreshed",
      expect.objectContaining({
        user_id: "user-123",
        device_id: "device-456",
        session_id: "session-123",
      })
    );

    consoleSpy.mockRestore();
  });
});

describe("Logout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("returns success on logout", async () => {
    mockSignOut.mockResolvedValue({ error: null });

    const { logout } = await import("./refresh");
    const result = await logout({ refresh_token: "token-to-revoke" });

    expect(result.success).toBe(true);
    expect(mockSignOut).toHaveBeenCalledWith("token-to-revoke");
  });

  test("returns success even on error (client clears local state)", async () => {
    mockSignOut.mockRejectedValue(new Error("Network error"));

    const { logout } = await import("./refresh");
    const result = await logout({ refresh_token: "token" });

    expect(result.success).toBe(true);
  });

  test("handles missing refresh token", async () => {
    const { logout } = await import("./refresh");
    const result = await logout({});

    expect(result.success).toBe(true);
    expect(mockSignOut).not.toHaveBeenCalled();
  });
});
