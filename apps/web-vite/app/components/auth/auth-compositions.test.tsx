import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { AuthCard } from "./AuthCard";
import { PasswordInput } from "./PasswordInput";
import { VerificationCodeField } from "./VerificationCodeField";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children?: React.ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

describe("AuthCard (p-card-2 + p-card-3)", () => {
  it("renders the title as the page h1, Bold 24px, with the description", () => {
    render(
      <AuthCard title="Sign in" description="Enter your credentials">
        <p>body</p>
      </AuthCard>,
    );
    const heading = screen.getByRole("heading", { level: 1, name: "Sign in" });
    expect(heading.className.split(/\s+/)).toEqual(
      expect.arrayContaining(["text-2xl", "font-bold"]),
    );
    expect(heading.className).not.toMatch(/tracking-/);
    expect(screen.getByText("Enter your credentials")).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });

  it("renders the header action and the footer only when given", () => {
    const { container, rerender } = render(
      <AuthCard title="Sign in">
        <p>body</p>
      </AuthCard>,
    );
    expect(container.querySelector('[data-slot="card-action"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-footer"]')).toBeNull();

    rerender(
      <AuthCard
        title="Sign in"
        action={<a href="/signup">Sign up</a>}
        footer="Encrypted in transit"
      >
        <p>body</p>
      </AuthCard>,
    );
    expect(container.querySelector('[data-slot="card-action"]')).toHaveTextContent("Sign up");
    expect(container.querySelector('[data-slot="card-footer"]')).toHaveTextContent(
      "Encrypted in transit",
    );
  });

  it("separates the header and footer with borders (p-card-3)", () => {
    const { container } = render(
      <AuthCard title="T" footer="F">
        <p>body</p>
      </AuthCard>,
    );
    expect(container.querySelector('[data-slot="card-header"]')?.className).toMatch(/\bborder-b\b/);
    expect(container.querySelector('[data-slot="card-footer"]')?.className).toMatch(/\bborder-t\b/);
  });
});

describe("PasswordInput (p-input-9)", () => {
  it("hides the password until the toggle is pressed", async () => {
    const user = userEvent.setup();
    render(<PasswordInput aria-label="Password" placeholder="Enter your password" />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("drops a false aria-invalid (InputGroup would style its mere presence as an error)", () => {
    const { rerender } = render(<PasswordInput aria-label="Password" aria-invalid={false} />);
    expect(screen.getByLabelText("Password")).not.toHaveAttribute("aria-invalid");
    rerender(<PasswordInput aria-label="Password" aria-invalid />);
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
  });

  it("passes input props through and never submits the form from the toggle", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const onChange = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <PasswordInput
          id="pw"
          name="password"
          autoComplete="new-password"
          aria-label="Password"
          onChange={onChange}
        />
      </form>,
    );
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("name", "password");
    expect(input).toHaveAttribute("autocomplete", "new-password");
    expect(input).toHaveAttribute("id", "pw");

    await user.type(input, "abc");
    expect(onChange).toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

function ControlledCode(props: { error?: string; onValueComplete?: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <VerificationCodeField
      value={value}
      onValueChange={setValue}
      {...props}
      description="Check your email"
    />
  );
}

describe("VerificationCodeField (p-otp-field-3 + p-otp-field-7)", () => {
  it("renders six labelled slots in two groups of three", () => {
    const { container } = render(<ControlledCode />);
    const slots = container.querySelectorAll('[data-slot="otp-field-input"]');
    expect(slots).toHaveLength(6);
    expect(screen.getByLabelText("Character 2 of 6")).toBeInTheDocument();
    expect(screen.getByLabelText("Character 6 of 6")).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="otp-field"] [data-slot="separator"]'),
    ).not.toBeNull();
    expect(screen.getByText("Verification code")).toBeInTheDocument();
    expect(screen.getByText("Check your email")).toBeInTheDocument();
  });

  it("fills every slot from typing and reports the complete code", async () => {
    const user = userEvent.setup();
    const onValueComplete = vi.fn();
    const { container } = render(<ControlledCode onValueComplete={onValueComplete} />);
    const first = container.querySelector<HTMLInputElement>('[data-slot="otp-field-input"]')!;
    await user.click(first);
    await user.keyboard("482913");
    await waitFor(() => expect(onValueComplete).toHaveBeenCalledWith("482913"));
  });

  it("accepts a pasted code", async () => {
    const onValueComplete = vi.fn();
    const { container } = render(<ControlledCode onValueComplete={onValueComplete} />);
    const first = container.querySelector<HTMLInputElement>('[data-slot="otp-field-input"]')!;
    first.focus();
    fireEvent.paste(first, { clipboardData: { getData: () => "135790" } });
    await waitFor(() => expect(onValueComplete).toHaveBeenCalledWith("135790"));
  });

  it("marks every slot invalid and shows the error instead of the description", () => {
    const { container } = render(<ControlledCode error="That code is invalid or has expired." />);
    const slots = [...container.querySelectorAll('[data-slot="otp-field-input"]')];
    expect(slots.every((slot) => slot.getAttribute("aria-invalid") === "true")).toBe(true);
    expect(screen.getByText("That code is invalid or has expired.")).toBeInTheDocument();
    expect(screen.queryByText("Check your email")).toBeNull();
  });
});
