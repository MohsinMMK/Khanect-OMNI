import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "@/test/utils";
import { AuthErrorComponent } from "./error-components";

const mockNavigate = vi.fn();
const mockInvalidate = vi.fn();

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual("@tanstack/react-router");
  return {
    ...actual,
    useRouter: () => ({
      navigate: mockNavigate,
      invalidate: mockInvalidate,
    }),
  };
});

vi.mock("@khanect/ui", () => ({
  cn: (...classes: (string | undefined | null | false)[]) => classes.filter(Boolean).join(" "),
}));

describe("AuthErrorComponent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to login for recoverable auth transport failures", async () => {
    renderWithProviders(
      <AuthErrorComponent error={new Error("Unauthorized: No valid session found")} />,
    );

    expect(screen.getByText("Redirecting to login")).toBeInTheDocument();

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith({ to: "/login" });
    });
  });

  it("keeps generic server-function transport failures on the page", () => {
    renderWithProviders(
      <AuthErrorComponent
        error={new Error("Invariant failed: expected content-type header to be set")}
      />,
    );

    expect(screen.getByText("Page data could not be loaded")).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("keeps configuration errors on the page", () => {
    renderWithProviders(
      <AuthErrorComponent error={new Error("Supabase configuration missing. Set env vars.")} />,
    );

    expect(screen.getByText("Configuration Error")).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
