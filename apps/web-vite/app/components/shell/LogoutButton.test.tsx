import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { LogoutButton } from "./LogoutButton";

const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useRouter: () => ({ navigate: mockNavigate }),
}));

vi.mock("lucide-react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("lucide-react")>()),
  LogOutIcon: (props: any) => <span data-testid="signout-icon" {...props} />,
}));

vi.mock("@khanect/ui", () => ({
  Button: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button data-testid="logout-btn" onClick={onClick}>
      {children}
    </button>
  ),
}));

vi.mock("../../lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { signOut: vi.fn().mockResolvedValue({}) },
  }),
}));

describe("LogoutButton", () => {
  it("renders logout text and icon", () => {
    render(<LogoutButton />);

    expect(screen.getByText("Log out")).toBeInTheDocument();
    expect(screen.getByTestId("signout-icon")).toBeInTheDocument();
  });

  it("navigates to login on click", async () => {
    const user = userEvent.setup({ delay: null });
    render(<LogoutButton />);

    await user.click(screen.getByTestId("logout-btn"));

    // Wait for async handleLogout
    await new Promise((r) => setTimeout(r, 50));

    expect(mockNavigate).toHaveBeenCalledWith({ to: "/login" });
  });
});
