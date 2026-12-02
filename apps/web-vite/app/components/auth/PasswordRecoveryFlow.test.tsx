import { render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { RECOVERY_MESSAGES, type RecoveryAuthClient } from "../../lib/auth/password-recovery";
import { PasswordRecoveryFlow } from "./PasswordRecoveryFlow";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children?: React.ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

function makeClient(overrides: Record<string, unknown> = {}) {
  const auth = {
    resetPasswordForEmail: vi.fn().mockResolvedValue({ data: {}, error: null }),
    verifyOtp: vi.fn().mockResolvedValue({ data: {}, error: null }),
    updateUser: vi.fn().mockResolvedValue({ data: {}, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    ...overrides,
  };
  return { client: { auth } as unknown as RecoveryAuthClient, auth };
}

function setup(
  options: {
    client?: RecoveryAuthClient;
    cooldown?: number;
    getClient?: () => RecoveryAuthClient;
  } = {},
) {
  const { client, auth } = makeClient();
  const onComplete = vi.fn();
  const user = userEvent.setup();
  const utils = render(
    <PasswordRecoveryFlow
      getClient={options.getClient ?? (() => options.client ?? client)}
      onComplete={onComplete}
      resendCooldownSeconds={options.cooldown ?? 60}
    />,
  );
  return { ...utils, auth, onComplete, user };
}

async function submitEmail(
  user: ReturnType<typeof userEvent.setup>,
  email = "dr.rao@hospital.com",
) {
  await user.type(screen.getByLabelText("Email"), email);
  await user.click(screen.getByRole("button", { name: "Send code" }));
}

function firstSlot(container: HTMLElement) {
  return container.querySelector<HTMLInputElement>('[data-slot="otp-field-input"]')!;
}

describe("PasswordRecoveryFlow", () => {
  it("starts on the email step inside the coss auth card", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1, name: "Reset password" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to sign in" })).toHaveAttribute("href", "/login");
  });

  it("validates the email before calling Supabase", async () => {
    const { user, auth } = setup();
    await user.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.click(screen.getByRole("button", { name: "Send code" }));
    expect(await screen.findByText("Enter a valid email")).toBeInTheDocument();
    expect(auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it("sends a code and moves to the code step with the neutral message", async () => {
    const { user, auth } = setup();
    await submitEmail(user, "  Dr.Rao@Hospital.com ");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Enter your code" }),
    ).toBeInTheDocument();
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith("dr.rao@hospital.com");
    expect(screen.getByText(RECOVERY_MESSAGES.codeSent)).toBeInTheDocument();
    expect(screen.getByText("Dr.Rao@Hospital.com")).toBeInTheDocument();
  });

  it("shows the same code step for an unknown email (no account enumeration)", async () => {
    const { client } = makeClient({
      resetPasswordForEmail: vi
        .fn()
        .mockResolvedValue({ data: null, error: { status: 400, code: "user_not_found" } }),
    });
    const { user } = setup({ client });
    await submitEmail(user);
    expect(
      await screen.findByRole("heading", { level: 1, name: "Enter your code" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/user_not_found/)).toBeNull();
  });

  it("stays on the email step with a safe message when Supabase is not configured", async () => {
    const { user } = setup({
      getClient: () => {
        throw new Error("Supabase configuration missing. Set the local public Supabase env values");
      },
    });
    await submitEmail(user);
    expect(await screen.findByText(RECOVERY_MESSAGES.unreachable)).toBeInTheDocument();
    expect(screen.queryByText(/configuration missing/)).toBeNull();
    expect(screen.getByRole("heading", { level: 1, name: "Reset password" })).toBeInTheDocument();
  });

  it("verifies the code as soon as all six digits are in", async () => {
    const { user, auth, container } = setup();
    await submitEmail(user);
    await screen.findByRole("heading", { name: "Enter your code" });
    await user.click(firstSlot(container));
    await user.keyboard("482913");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Choose a new password" }),
    ).toBeInTheDocument();
    expect(auth.verifyOtp).toHaveBeenCalledTimes(1);
    expect(auth.verifyOtp).toHaveBeenCalledWith({
      email: "dr.rao@hospital.com",
      token: "482913",
      type: "recovery",
    });
  });

  it("shows the invalid-code error on the slots and lets the user retry", async () => {
    const { client, auth } = makeClient({
      verifyOtp: vi
        .fn()
        .mockResolvedValueOnce({
          data: {},
          error: { status: 403, code: "otp_expired", message: "Token has expired" },
        })
        .mockResolvedValue({ data: {}, error: null }),
    });
    const { user, container } = setup({ client });
    await submitEmail(user);
    await screen.findByRole("heading", { name: "Enter your code" });
    await user.click(firstSlot(container));
    await user.keyboard("111111");
    expect(await screen.findByText(RECOVERY_MESSAGES.invalidCode)).toBeInTheDocument();
    expect(screen.queryByText("Token has expired")).toBeNull();
    expect(firstSlot(container)).toHaveAttribute("aria-invalid", "true");
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it("disables resend during the cooldown", async () => {
    const { user } = setup({ cooldown: 60 });
    await submitEmail(user);
    expect(await screen.findByRole("button", { name: /Resend code in \d+s/ })).toBeDisabled();
  });

  it("resends a code once the cooldown is over", async () => {
    const { user, auth } = setup({ cooldown: 0 });
    await submitEmail(user);
    await user.click(await screen.findByRole("button", { name: "Resend code" }));
    await waitFor(() => expect(auth.resetPasswordForEmail).toHaveBeenCalledTimes(2));
  });

  it("goes back to the email step to use a different email", async () => {
    const { user } = setup();
    await submitEmail(user);
    await user.click(await screen.findByRole("button", { name: "Use a different email" }));
    expect(screen.getByRole("heading", { level: 1, name: "Reset password" })).toBeInTheDocument();
  });

  async function reachPasswordStep(
    user: ReturnType<typeof userEvent.setup>,
    container: HTMLElement,
  ) {
    await submitEmail(user);
    await screen.findByRole("heading", { name: "Enter your code" });
    await user.click(firstSlot(container));
    await user.keyboard("482913");
    await screen.findByRole("heading", { name: "Choose a new password" });
  }

  it("checks length and match before updating the password", async () => {
    const { user, auth, container } = setup();
    await reachPasswordStep(user, container);

    await user.type(screen.getByLabelText("New password"), "short");
    await user.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByText("Password must be at least 6 characters")).toBeInTheDocument();

    await user.clear(screen.getByLabelText("New password"));
    await user.type(screen.getByLabelText("New password"), "long-enough");
    await user.type(screen.getByLabelText("Confirm new password"), "different-one");
    await user.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByText("The passwords do not match")).toBeInTheDocument();
    expect(auth.updateUser).not.toHaveBeenCalled();
  });

  it("updates the password, signs out everywhere and completes", async () => {
    const { user, auth, container, onComplete } = setup();
    await reachPasswordStep(user, container);
    await user.type(screen.getByLabelText("New password"), "n3w-Password");
    await user.type(screen.getByLabelText("Confirm new password"), "n3w-Password");
    await user.click(screen.getByRole("button", { name: "Update password" }));
    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "n3w-Password" });
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "global" });
  });

  it("shows a safe message for a weak password and stays on the step", async () => {
    const { client } = makeClient({
      updateUser: vi
        .fn()
        .mockResolvedValue({
          data: {},
          error: { status: 422, code: "weak_password", message: "raw" },
        }),
    });
    const { user, container, onComplete } = setup({ client });
    await reachPasswordStep(user, container);
    await user.type(screen.getByLabelText("New password"), "password");
    await user.type(screen.getByLabelText("Confirm new password"), "password");
    await user.click(screen.getByRole("button", { name: "Update password" }));
    expect(await screen.findByText(RECOVERY_MESSAGES.weakPassword)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("ends the recovery session when the user leaves before setting a password", async () => {
    const { user, auth, container, unmount } = setup();
    await reachPasswordStep(user, container);
    unmount();
    await waitFor(() => expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" }));
  });

  it("does not sign out on leave when no code was verified", async () => {
    const { user, auth, unmount } = setup();
    await submitEmail(user);
    await screen.findByRole("heading", { name: "Enter your code" });
    unmount();
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});
