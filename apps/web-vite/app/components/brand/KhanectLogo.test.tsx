import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import { KhanectLogo } from "./KhanectLogo";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children?: React.ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

describe("KhanectLogo", () => {
  it("links home with an accessible name", () => {
    render(<KhanectLogo />);
    expect(screen.getByRole("link", { name: "Khanect home" })).toHaveAttribute("href", "/");
  });

  it("shows the K mark (decorative) and the wordmark in coss tokens", () => {
    const { container } = render(<KhanectLogo />);
    const mark = container.querySelector('[aria-hidden="true"]');
    expect(mark).toHaveTextContent("K");
    expect(mark?.className).toMatch(/\bbg-primary\b/);
    expect(mark?.className).toMatch(/\btext-primary-foreground\b/);
    expect(screen.getByText("Khanect")).toBeInTheDocument();
    expect(container.innerHTML).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
