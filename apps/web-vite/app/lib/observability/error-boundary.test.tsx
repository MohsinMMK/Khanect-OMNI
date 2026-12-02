import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("./logging", () => ({
  createLogger: () => ({ error: vi.fn(() => "log-id"), warn: vi.fn(), info: vi.fn(), debug: vi.fn() }),
}));

import { ErrorBoundary } from "./error-boundary";

function Boom(): never {
  throw new Error("render exploded");
}

describe("ErrorBoundary default fallback", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a coss Card with an Empty layout instead of a hand-built panel", () => {
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    const heading = screen.getByRole("heading", { name: "Something went wrong" });
    const card = heading.closest('[data-slot="card"]') as HTMLElement;
    expect(card).not.toBeNull();
    expect(card.className).not.toMatch(/(^|\s)shadow-sm(\s|$)|rounded-xl/);
    expect(heading.closest('[data-slot="empty"]')).not.toBeNull();
  });

  it("shows the support reference in a coss Alert and offers reload and dashboard Buttons", () => {
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    const reference = screen.getByText(/^err_\d+_[a-z0-9]+$/);
    expect(reference.closest('[data-slot="alert"]')).toHaveTextContent("Reference ID");
    expect(screen.getByRole("button", { name: "Reload Page" })).toHaveAttribute("data-slot", "button");
    expect(screen.getByRole("button", { name: "Go to Dashboard" })).toHaveAttribute("data-slot", "button");
  });

  it("keeps the dev-only stack in a coss error Alert", () => {
    const { container } = render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    const details = container.querySelector("details");
    if (import.meta.env.DEV) {
      expect(details).not.toBeNull();
      expect(details!.closest('[data-slot="alert"]')).not.toBeNull();
      expect(details!.className).not.toMatch(/bg-destructive\/5|rounded-lg border/);
    } else {
      expect(details).toBeNull();
    }
  });

  it("uses a custom fallback when given", () => {
    render(
      <ErrorBoundary fallback={<p>custom</p>}>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByText("custom")).toBeInTheDocument();
  });
});

describe("route error components", () => {
  it("observability no longer ships a duplicate RouteErrorComponent (RouteErrorCard is the one)", async () => {
    const observability = await import("./index");
    const boundary = await import("./error-boundary");
    expect(Object.keys(observability)).not.toContain("RouteErrorComponent");
    expect(Object.keys(boundary)).not.toContain("RouteErrorComponent");
  });

  it("the facilities beds route renders the shared RouteErrorCard", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const route = readFileSync(
      resolve(import.meta.dirname, "../../routes/_authenticated._facilities.facilities_.beds.tsx"),
      "utf8",
    );
    expect(route).toContain('import { RouteErrorCard } from "../components/shell/error-components"');
    expect(route).toMatch(/errorComponent: BedsRouteError/);
    expect(route).toMatch(/<RouteErrorCard title="Could not load beds" error=\{error\} \/>/);
  });
});
