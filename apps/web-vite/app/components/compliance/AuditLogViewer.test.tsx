import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import type { DataLayerRuntime } from "@khanect/data-layer";

const mockUseAuditLog = vi.fn();

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    useAuditLog: (...args: unknown[]) => mockUseAuditLog(...args),
  };
});

import { AuditLogViewer } from "./AuditLogViewer";

const mockRuntime = {} as DataLayerRuntime;

const mockEntries = [
  {
    id: "audit-1",
    event_type: "data_access",
    action: "read",
    resource_type: "patient_record",
    resource_id: "res-uuid-001",
    created_at: "2026-04-20T10:30:00Z",
    ip_address: "192.168.1.1",
  },
  {
    id: "audit-2",
    event_type: "data_modification",
    action: "update",
    resource_type: "billing_invoice",
    resource_id: "res-uuid-002",
    created_at: "2026-04-19T14:15:00Z",
    ip_address: null,
  },
  {
    id: "audit-3",
    event_type: "login",
    action: "authenticate",
    resource_type: "user_session",
    resource_id: null,
    created_at: "2026-04-18T09:00:00Z",
    ip_address: "10.0.0.5",
  },
  {
    id: "audit-4",
    event_type: "unknown_event",
    action: "custom",
    resource_type: "system",
    resource_id: "res-uuid-004",
    created_at: "2026-04-17T16:45:00Z",
    ip_address: "172.16.0.1",
  },
];

describe("AuditLogViewer with entries", () => {
  beforeEach(() => {
    mockUseAuditLog.mockReturnValue({
      data: { entries: mockEntries },
      isLoading: false,
      error: null,
    });
  });

  it("renders audit log card title", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText("Audit Log")).toBeInTheDocument();
  });

  it("renders all audit entries", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText("Data Access")).toBeInTheDocument();
    expect(screen.getByText("Data Modified")).toBeInTheDocument();
    expect(screen.getByText("Login")).toBeInTheDocument();
    expect(screen.getByText("unknown_event")).toBeInTheDocument();
  });

  it("renders action badges for each entry", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText("read")).toBeInTheDocument();
    expect(screen.getByText("update")).toBeInTheDocument();
    expect(screen.getByText("authenticate")).toBeInTheDocument();
    expect(screen.getByText("custom")).toBeInTheDocument();
  });

  it("renders resource type and truncated resource id", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText(/patient_record/)).toBeInTheDocument();
    expect(screen.getByText(/billing_invoice/)).toBeInTheDocument();
  });

  it("renders date and IP when present", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText(/192\.168\.1\.1/)).toBeInTheDocument();
    expect(screen.getByText(/10\.0\.0\.5/)).toBeInTheDocument();
  });

  it("handles entries without IP address gracefully", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    // The update entry has null ip_address; it should still render without crashing
    expect(screen.getByText("Data Modified")).toBeInTheDocument();
  });

  it("falls back to event_type text for unknown event types", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText("unknown_event")).toBeInTheDocument();
  });
});

describe("AuditLogViewer empty state", () => {
  beforeEach(() => {
    mockUseAuditLog.mockReturnValue({
      data: { entries: [] },
      isLoading: false,
      error: null,
    });
  });

  it("shows empty state when no audit entries found", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText("No audit entries found.")).toBeInTheDocument();
  });
});

describe("AuditLogViewer coss composition", () => {
  beforeEach(() => {
    mockUseAuditLog.mockReturnValue({ data: { entries: mockEntries }, isLoading: false, error: null });
  });

  it("filters by event type with a coss toggle group", async () => {
    const user = userEvent.setup();
    render(<AuditLogViewer runtime={mockRuntime} />);

    const group = screen.getByRole("group", { name: "Filter by event type" });
    expect(within(group).getByRole("button", { name: "all" })).toHaveAttribute("aria-pressed", "true");

    const login = within(group).getByRole("button", { name: "login" });
    await user.click(login);
    expect(login).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Data Access")).not.toBeInTheDocument();
    expect(screen.getByText("authenticate")).toBeInTheDocument();

    // Pressing the selected option again keeps the filter.
    await user.click(login);
    expect(login).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("Data Access")).toBeInTheDocument();
  });

  it("lists entries as coss Frame panels with outline action Badges", () => {
    render(<AuditLogViewer runtime={mockRuntime} />);

    const entry = screen.getByText("Data Access").closest('[data-slot="frame-panel"]');
    expect(entry).not.toBeNull();
    expect(entry!.closest('[data-slot="frame"]')).not.toBeNull();
    expect(screen.getByText("read")).toHaveAttribute("data-slot", "badge");
  });
});

describe("AuditLogViewer empty state (coss)", () => {
  it("shows the empty state in coss Empty", () => {
    mockUseAuditLog.mockReturnValue({ data: { entries: [] }, isLoading: false, error: null });
    render(<AuditLogViewer runtime={mockRuntime} />);

    expect(screen.getByText("No audit entries found.").closest('[data-slot="empty"]')).not.toBeNull();
  });
});
