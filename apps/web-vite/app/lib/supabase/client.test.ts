import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock @supabase/ssr before importing the module under test
const mockCreateBrowserClient = vi.fn();
vi.mock("@supabase/ssr", () => ({
  createBrowserClient: (...args: unknown[]) => mockCreateBrowserClient(...args),
}));

// Import after mocking
import { createSupabaseBrowserClient } from "./client";

describe("createSupabaseBrowserClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock successful client creation
    mockCreateBrowserClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      },
    });
  });

  it("should throw error when Supabase URL is missing", () => {
    // Arrange
    const originalUrl = import.meta.env.VITE_SUPABASE_URL;
    import.meta.env.VITE_SUPABASE_URL = "";
    
    // Act & Assert
    expect(() => createSupabaseBrowserClient()).toThrow("Supabase configuration missing");
    
    // Cleanup
    import.meta.env.VITE_SUPABASE_URL = originalUrl;
  });

  it("should throw error when Supabase key is missing", () => {
    // Arrange
    const originalKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    import.meta.env.VITE_SUPABASE_ANON_KEY = "";
    
    // Act & Assert
    expect(() => createSupabaseBrowserClient()).toThrow("Supabase configuration missing");
    
    // Cleanup
    import.meta.env.VITE_SUPABASE_ANON_KEY = originalKey;
  });

  it("should create client with cookies configuration (root cause fix)", () => {
    // Act
    createSupabaseBrowserClient();
    
    // Assert
    expect(mockCreateBrowserClient).toHaveBeenCalledTimes(1);
    
    const callArgs = mockCreateBrowserClient.mock.calls[0];
    const options = callArgs[2];
    
    // ROOT CAUSE FIX: Verify cookies configuration exists
    // Without cookies, @supabase/ssr throws "Invariant failed: expected content-type header to be set"
    expect(options).toBeDefined();
    expect(options.cookies).toBeDefined();
    expect(typeof options.cookies.getAll).toBe("function");
    expect(typeof options.cookies.setAll).toBe("function");
    
    // Verify auth configuration
    expect(options.auth).toEqual({
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    });
  });
});
