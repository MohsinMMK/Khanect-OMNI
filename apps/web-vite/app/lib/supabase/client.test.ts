import { describe, it, expect, vi, beforeEach } from "vite-plus/test";

// Mock @supabase/ssr before importing the module under test
const mockCreateBrowserClient = vi.fn();
vi.mock("@supabase/ssr", () => ({
  createBrowserClient: (...args: unknown[]) => mockCreateBrowserClient(...args),
}));

const mockOnAuthStateChange = vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } }));

// Import after mocking
import { createSupabaseBrowserClient, resetSupabaseBrowserClientForTests } from "./client";

describe("createSupabaseBrowserClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetSupabaseBrowserClientForTests();

    // Mock successful client creation
    mockCreateBrowserClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
        onAuthStateChange: mockOnAuthStateChange,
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

  it("should create client with package-default browser cookie handling", () => {
    // Act
    createSupabaseBrowserClient();

    // Assert
    expect(mockCreateBrowserClient).toHaveBeenCalledTimes(1);

    const callArgs = mockCreateBrowserClient.mock.calls[0];
    const options = callArgs[2];

    expect(options).toBeDefined();
    expect(options.cookies).toBeUndefined();

    // Verify auth configuration
    expect(options.auth).toEqual({
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    });
  });

  it("clears the previous user's cached data on SIGNED_OUT, wired once per client", async () => {
    const { queryClient } = await import("../query-client");
    queryClient.setQueryData(["patients", "list"], [{ id: "previous-user-patient" }]);

    createSupabaseBrowserClient();
    createSupabaseBrowserClient(); // cached: must not subscribe twice

    expect(mockOnAuthStateChange).toHaveBeenCalledTimes(1);
    const [[listener]] = mockOnAuthStateChange.mock.calls as unknown as [[(event: string) => void]];

    listener("TOKEN_REFRESHED");
    expect(queryClient.getQueryData(["patients", "list"])).toBeDefined();

    listener("SIGNED_OUT");
    expect(queryClient.getQueryData(["patients", "list"])).toBeUndefined();
  });
});
