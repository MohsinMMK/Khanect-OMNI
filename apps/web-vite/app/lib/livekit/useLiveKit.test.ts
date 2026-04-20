import { describe, it, expect, vi, beforeEach } from "vite-plus/test";

// Mock React's useState and useCallback
const mockSetState = vi.fn();
const mockUseState = vi.fn(() => [{}, mockSetState]);
const mockUseCallback = vi.fn((fn) => fn);

vi.mock("react", () => ({
  useState: mockUseState,
  useCallback: mockUseCallback,
}));

// Mock React Query
const mockMutateAsync = vi.fn();
const mockUseMutation = vi.fn(() => ({
  mutateAsync: mockMutateAsync,
  isPending: false,
}));

vi.mock("@tanstack/react-query", () => ({
  useMutation: mockUseMutation,
}));

// Mock server functions
vi.mock("../server-fns/livekit", () => ({
  requestLiveKitTokenServerFn: vi.fn(),
  endLiveKitSessionServerFn: vi.fn(),
}));

describe("useLiveKit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("module imports correctly", async () => {
    const { useLiveKit } = await import("./useLiveKit");
    expect(typeof useLiveKit).toBe("function");
  });
});
