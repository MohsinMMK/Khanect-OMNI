import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";

const uploadAvatar = vi.hoisted(() => vi.fn());
/**
 * A server failure is returned outside the spy: a vi.fn whose result is a rejected promise
 * fails the test even though the mutation handles the rejection.
 */
const serverFailure = vi.hoisted(() => ({ error: null as Error | null, profileError: null as Error | null }));

vi.mock("../../lib/server-fns/settings", () => ({
  updateProfileServerFn: () =>
    serverFailure.profileError ? Promise.reject(serverFailure.profileError) : Promise.resolve({}),
  uploadAvatarServerFn: (input: unknown) =>
    serverFailure.error ? Promise.reject(serverFailure.error) : uploadAvatar(input),
}));

afterEach(() => {
  serverFailure.error = null;
  serverFailure.profileError = null;
  vi.restoreAllMocks();
});

import { AccountSettings } from "./AccountSettings";

const PROFILE = { fullName: "Asha Rao", email: "asha@example.test", avatarUrl: null };

function renderSettings() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AccountSettings profile={PROFILE} />
    </QueryClientProvider>,
  );
}

describe("AccountSettings", () => {
  it("changes the avatar through a coss Button that opens the hidden file input", async () => {
    const user = userEvent.setup();
    const { container } = renderSettings();

    const change = screen.getByRole("button", { name: "Change avatar" });
    expect(change).toHaveAttribute("data-slot", "button");
    expect(change).toHaveAttribute("type", "button");
    expect(screen.getByText("AR")).toBeInTheDocument();

    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    expect(fileInput).toHaveAccessibleName("Upload avatar");
    const click = vi.spyOn(fileInput, "click");
    await user.click(change);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it("shows upload progress on the Button and disables it while uploading", async () => {
    const user = userEvent.setup();
    uploadAvatar.mockReturnValue(new Promise(() => {}));
    const { container } = renderSettings();
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;

    await user.upload(fileInput, new File(["x"], "me.png", { type: "image/png" }));
    const change = screen.getByRole("button", { name: /Change avatar/ });
    expect(change).toBeDisabled();
    expect(change).toHaveAttribute("data-loading");
    await vi.waitFor(() => expect(uploadAvatar).toHaveBeenCalledTimes(1));
  });

  it("shows the email as a read-only coss Field with its hint", () => {
    renderSettings();
    const email = screen.getByLabelText("Email");
    expect(email).toHaveValue("asha@example.test");
    expect(email).toHaveAttribute("readonly");
    expect(email.closest('[data-slot="field"]')).not.toBeNull();
    expect(email).toHaveAccessibleDescription("Email cannot be changed. Contact support to update.");
    expect(email.className).not.toMatch(/\bbg-muted\b|opacity-70/);
  });

  it("stacks the page and form with flex gaps (gap-y on a block does nothing)", () => {
    const { container } = renderSettings();
    const root = container.firstElementChild as HTMLElement;
    expect(root.classList).toContain("flex");
    expect(root.classList).toContain("gap-6");
    const form = container.querySelector("form")!;
    expect(form.classList).toContain("flex");
    expect(form.classList).toContain("gap-4");
  });

  it("toasts a fixed message, never the server's text, when the avatar upload fails", async () => {
    const user = userEvent.setup();
    serverFailure.error = new Error('new row violates row-level security policy for table "objects"');
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const { container } = renderSettings();
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')!;

    await user.upload(fileInput, new File(["x"], "me.png", { type: "image/png" }));

    await vi.waitFor(() =>
      expect(addToast).toHaveBeenCalledWith({
        type: "error",
        title: "Couldn't upload the avatar. Try again.",
      }),
    );
    expect(addToast).not.toHaveBeenCalledWith(
      expect.objectContaining({ title: expect.stringContaining("row-level security") }),
    );
  });

  it("toasts a fixed message when saving the profile fails, without an unhandled rejection", async () => {
    const user = userEvent.setup();
    serverFailure.profileError = new Error('duplicate key value violates unique constraint "profiles_pkey"');
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderSettings();

    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    await vi.waitFor(() =>
      expect(addToast).toHaveBeenCalledWith({ type: "error", title: "Couldn't save your profile. Try again." }),
    );
    expect(addToast).not.toHaveBeenCalledWith(
      expect.objectContaining({ title: expect.stringContaining("profiles_pkey") }),
    );
  });
});
