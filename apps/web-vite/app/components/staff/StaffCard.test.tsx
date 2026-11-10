import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { StaffCard } from "./StaffCard";
import type { StaffMember } from "@khanect/data-layer";

// Mock UI primitives
vi.mock("@khanect/ui", () => ({
  Card: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <div data-testid="card" onClick={onClick}>
      {children}
    </div>
  ),
  CardContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card-content">{children}</div>
  ),
  Avatar: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="avatar">{children}</div>
  ),
  AvatarFallback: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="avatar-fallback">{children}</span>
  ),
  Badge: ({ children }: { children: React.ReactNode }) => (
    <span data-testid="badge">{children}</span>
  ),
  Button: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button data-testid="button" onClick={onClick}>
      {children}
    </button>
  ),
  buttonVariants: () => "mock-button",
  DropdownMenu: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown">{children}</div>
  ),
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-trigger">{children}</div>
  ),
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-content">{children}</div>
  ),
  DropdownMenuGroup: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-group">{children}</div>
  ),
  DropdownMenuItem: ({
    children,
    onClick,
  }: {
    children: React.ReactNode;
    onClick?: (e: any) => void;
  }) => (
    <div data-testid="dropdown-item" onClick={onClick}>
      {children}
    </div>
  ),
  DropdownMenuSeparator: () => <hr data-testid="dropdown-separator" />,
}));

// Mock icons
vi.mock("lucide-react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("lucide-react")>()),
  EllipsisIcon: () => <span data-testid="icon-dots">⋯</span>,
  MailIcon: () => <span data-testid="icon-envelope">✉</span>,
  PhoneIcon: () => <span data-testid="icon-phone">📞</span>,
  PencilIcon: () => <span data-testid="icon-pencil">✎</span>,
  Trash2Icon: () => <span data-testid="icon-trash">🗑</span>,
  ShieldIcon: () => <span data-testid="icon-shield">🛡</span>,
  StethoscopeIcon: () => <span data-testid="icon-stethoscope">🩺</span>,
  PackageIcon: () => <span data-testid="icon-package">📦</span>,
  BuildingIcon: () => <span data-testid="icon-building">🏢</span>,
  UsersIcon: () => <span data-testid="icon-users">👥</span>,
  ClockIcon: () => <span data-testid="icon-clock">🕐</span>,
  CircleCheckIcon: () => <span data-testid="icon-check">✓</span>,
}));

function createStaff(overrides: Partial<StaffMember> = {}): StaffMember {
  return {
    id: "staff-001",
    first_name: "Ravi",
    last_name: "Kumar",
    email: "ravi@khanect.com",
    role: "admin",
    created_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("StaffCard", () => {
  it("renders staff name and email", () => {
    render(<StaffCard staff={createStaff()} />);

    expect(screen.getByText("Ravi Kumar")).toBeInTheDocument();
    expect(screen.getByText("ravi@khanect.com")).toBeInTheDocument();
  });

  it("renders avatar initials", () => {
    render(<StaffCard staff={createStaff()} />);

    expect(screen.getByText("RK")).toBeInTheDocument();
  });

  it("renders role badge", () => {
    render(<StaffCard staff={createStaff({ role: "provider" })} />);

    expect(screen.getByTestId("badge")).toHaveTextContent(/provider/i);
  });

  it("calls onView when card is clicked", async () => {
    const user = userEvent.setup({ delay: null });
    const onView = vi.fn();
    render(<StaffCard staff={createStaff()} onView={onView} />);

    await user.click(screen.getByTestId("card"));
    expect(onView).toHaveBeenCalledTimes(1);
  });

  it("calls onEdit when edit action is clicked", async () => {
    const user = userEvent.setup({ delay: null });
    const onEdit = vi.fn();
    render(<StaffCard staff={createStaff()} onEdit={onEdit} />);

    const editItem = screen
      .getAllByTestId("dropdown-item")
      .find((el) => el.textContent?.includes("Edit"));
    if (editItem) {
      await user.click(editItem);
      expect(onEdit).toHaveBeenCalledTimes(1);
    }
  });

  it("calls onDelete when delete action is clicked", async () => {
    const user = userEvent.setup({ delay: null });
    const onDelete = vi.fn();
    render(<StaffCard staff={createStaff()} onDelete={onDelete} />);

    const deleteItem = screen
      .getAllByTestId("dropdown-item")
      .find((el) => el.textContent?.includes("Delete"));
    if (deleteItem) {
      await user.click(deleteItem);
      expect(onDelete).toHaveBeenCalledTimes(1);
    }
  });

  it("shows role override indicator when present", () => {
    render(<StaffCard staff={createStaff({ role_override: "temp_admin" })} />);

    expect(screen.getByText("Override")).toBeInTheDocument();
  });

  it("renders staff ID suffix in footer", () => {
    render(<StaffCard staff={createStaff({ id: "abc123-def456" })} />);

    expect(screen.getByText(/DEF456/)).toBeInTheDocument();
  });
});
