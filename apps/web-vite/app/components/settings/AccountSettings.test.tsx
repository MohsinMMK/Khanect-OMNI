import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

const uploadAvatar = vi.hoisted(() => vi.fn());

vi.mock("../../lib/server-fns/settings", () => ({
  updateProfileServerFn: vi.fn(),
  uploadAvatarServerFn: (input: unknown) => uploadAvatar(input),
}));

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
});
