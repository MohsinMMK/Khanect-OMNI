import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/utils";
import {
  AuthErrorComponent,
  NotFoundComponent,
  RootErrorComponent,
  RouteErrorCard,
} from "./error-components";

const mockNavigate = vi.fn();
const mockInvalidate = vi.fn();
const mockBack = vi.fn();

vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual("@tanstack/react-router");
  return {
    ...actual,
    useRouter: () => ({
      navigate: mockNavigate,
      invalidate: mockInvalidate,
      history: { back: mockBack },
    }),
  };
});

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

  it("never shows the raw error text in production builds (SafeMessage)", () => {
    vi.stubEnv("DEV", false);
    try {
      renderWithProviders(
        <AuthErrorComponent error={new Error("relation tenant_users does not exist (SQLSTATE 42P01)")} />,
      );
      expect(screen.getByText("Session could not be loaded")).toBeInTheDocument();
      expect(screen.queryByText(/SQLSTATE/)).toBeNull();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("shows the raw error text in development to help debugging", () => {
    vi.stubEnv("DEV", true);
    try {
      renderWithProviders(
        <AuthErrorComponent error={new Error("relation tenant_users does not exist (SQLSTATE 42P01)")} />,
      );
      expect(screen.getByText(/SQLSTATE 42P01/)).toBeInTheDocument();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("keeps configuration errors on the page", () => {
    renderWithProviders(
      <AuthErrorComponent error={new Error("Supabase configuration missing. Set env vars.")} />,
    );

    expect(screen.getByText("Configuration Error")).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});

describe("AuthErrorComponent (coss Empty)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lays the failure out as a coss Empty with the detail and a Try again Button", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(
      <AuthErrorComponent error={new Error("Supabase configuration missing. Set env vars.")} />,
    );
    const empty = container.querySelector('[data-slot="empty"]');
    expect(empty).not.toBeNull();
    expect(empty!.querySelector('[data-slot="empty-title"]')?.textContent).toBe("Configuration Error");
    expect(screen.getByText("Supabase configuration missing. Set env vars.")).toBeInTheDocument();

    const retry = screen.getByRole("button", { name: "Try again" });
    expect(retry).toHaveAttribute("data-slot", "button");
    await user.click(retry);
    expect(mockInvalidate).toHaveBeenCalledTimes(1);
  });

  it("shows the login redirect as a coss Empty too", () => {
    const { container } = renderWithProviders(
      <AuthErrorComponent error={new Error("Unauthorized: No valid session found")} />,
    );
    expect(container.querySelector('[data-slot="empty"]')).not.toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("RootErrorComponent", () => {
  it("is a coss Empty with a correlation id and a Reload page Button", () => {
    const { container } = renderWithProviders(<RootErrorComponent />);
    expect(container.querySelector('[data-slot="empty"]')).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    expect(screen.getByText(/^ID: err_\d+_[a-z0-9]+$/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toHaveAttribute("data-slot", "button");
  });
});

describe("NotFoundComponent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("is a coss Empty whose Button goes to the dashboard", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<NotFoundComponent />);
    expect(container.querySelector('[data-slot="empty"]')).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Go to dashboard" }));
    expect(mockNavigate).toHaveBeenCalledWith({ to: "/dashboard" });
  });
});

describe("RouteErrorCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("is a coss error Alert with a Go back action", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RouteErrorCard error={new Error("Patient not found")} title="Could not load patient" />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert).toHaveTextContent("Could not load patient");
    expect(alert.className).not.toMatch(/rounded-2xl|bg-destructive\/5|border-destructive\/20/);

    const back = screen.getByRole("button", { name: "Go back" });
    expect(back.closest('[data-slot="alert-action"]')).not.toBeNull();
    await user.click(back);
    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it("shows a fixed message, never the error's own text (SafeMessage)", () => {
    const raw = 'permission denied for table patients (SQLSTATE 42501)';
    renderWithProviders(<RouteErrorCard error={new Error(raw)} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Error loading content");
    expect(alert).toHaveTextContent("Refresh the page or try again later.");
    expect(alert).not.toHaveTextContent(raw);
  });

  it("shows the same fixed message when the error has no text", () => {
    renderWithProviders(<RouteErrorCard error={new Error("")} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Refresh the page or try again later.");
  });
});
