import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

import { DashboardSelect, optionsFromRecord } from "./DashboardSelect";

const OPTIONS = optionsFromRecord({
  a: "Alpha",
  b: "Bravo",
  c: "Charlie",
} as const);

describe("DashboardSelect", () => {
  it("shows the exact selected option label on the closed trigger (not raw value)", () => {
    render(
      <DashboardSelect
        value="b"
        onValueChange={vi.fn()}
        options={OPTIONS}
        aria-label="Demo select"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Demo select" });
    expect(trigger).toHaveAttribute("data-size", "sm");
    // coss SelectTrigger size="sm" variant classes are applied.
    expect(trigger.className).toContain("sm:min-h-7");
    expect(trigger).toHaveTextContent("Bravo");
    expect(trigger).not.toHaveTextContent("b");
    // Content-width: no fixed 8.5rem / 9.5rem.
    expect(trigger.className).not.toMatch(/w-\[8\.5rem\]|w-\[9\.5rem\]/);
    expect(trigger.className).toMatch(/max-w-full/);
    const classes = trigger.className.split(/\s+/);
    expect(classes).toContain("w-fit");
    expect(classes).not.toContain("w-full");
    expect(classes).not.toContain("min-w-36");
  });

  it("lists every option with matching popup labels and selects by pointer", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <DashboardSelect
        value="a"
        onValueChange={onValueChange}
        options={OPTIONS}
        aria-label="Demo select"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Demo select" });
    expect(trigger).toHaveTextContent("Alpha");

    await user.click(trigger);

    const listbox = await screen.findByRole("listbox");
    for (const opt of OPTIONS) {
      expect(within(listbox).getByRole("option", { name: opt.label })).toBeInTheDocument();
    }

    await user.click(within(listbox).getByRole("option", { name: "Charlie" }));
    expect(onValueChange).toHaveBeenCalledWith("c");
  });

  it("supports keyboard open, arrows, Enter, and Escape", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <DashboardSelect
        value="a"
        onValueChange={onValueChange}
        options={OPTIONS}
        aria-label="Demo select"
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Demo select" });
    trigger.focus();
    expect(trigger).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(await screen.findByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.keyboard("{Enter}");
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalled();
  });
});

describe("optionsFromRecord", () => {
  it("preserves value→label pairs in key order", () => {
    expect(optionsFromRecord({ x: "X label", y: "Y label" })).toEqual([
      { value: "x", label: "X label" },
      { value: "y", label: "Y label" },
    ]);
  });
});
