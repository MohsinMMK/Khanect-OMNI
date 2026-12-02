import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import {
  CommandMenuDialog,
  CommandPalette,
  rankCommandGroups,
  type CommandMenuGroup,
} from "./CommandPalette";
import { CommandPaletteProvider, useCommandPaletteOverride } from "./CommandPaletteProvider";

const PLACEHOLDER = "Type a command or search...";

function item(label: string, extra: Partial<CommandMenuGroup["items"][number]> = {}) {
  return { value: label.toLowerCase().replace(/\W+/g, "-"), label, onSelect: vi.fn(), ...extra };
}

/** A small shell-like command set: nav routes, actions and a persona switch. */
function shellGroups(): CommandMenuGroup[] {
  return [
    {
      value: "General",
      label: "General",
      items: [
        item("Dashboard", { shortcut: "G D" }),
        item("Patients", { shortcut: "G P" }),
        item("Schedule"),
        item("Billing"),
        item("Audit Logs"),
      ],
    },
    {
      value: "Actions",
      label: "Actions",
      items: [item("New Patient"), item("New Appointment", { keywords: ["booking"] })],
    },
    { value: "Personas", label: "Personas", items: [item("Switch to Provider")] },
  ];
}

function findItem(groups: CommandMenuGroup[], label: string) {
  const found = groups.flatMap((g) => g.items).find((i) => i.label === label);
  if (!found) throw new Error(`no item ${label}`);
  return found;
}

function renderDialog(groups: CommandMenuGroup[], props: { label?: string } = {}) {
  render(<CommandMenuDialog open onOpenChange={vi.fn()} groups={groups} {...props} />);
  return screen.findByRole("combobox");
}

const optionNames = () => screen.getAllByRole("option").map((el) => el.textContent);

describe("CommandPalette (shell surface)", () => {
  function renderShell(children?: ReactNode) {
    const groups = shellGroups();
    render(
      <CommandPaletteProvider>
        <CommandPalette groups={groups} />
        {children}
      </CommandPaletteProvider>,
    );
    return groups;
  }

  it.each([
    ["Cmd+K", "{Meta>}k{/Meta}"],
    ["Ctrl+K", "{Control>}k{/Control}"],
    ["Ctrl+Shift+K (upper-case key)", "{Control>}{Shift>}K{/Shift}{/Control}"],
  ])("opens on %s and closes on a second press", async (_name, keys) => {
    const user = userEvent.setup();
    renderShell();

    expect(screen.queryByPlaceholderText(PLACEHOLDER)).not.toBeInTheDocument();
    await user.keyboard(keys);
    expect(await screen.findByRole("dialog", { name: "Command palette" })).toBeInTheDocument();

    await user.keyboard(keys);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("runs the selected command and closes", async () => {
    const user = userEvent.setup();
    const groups = renderShell();

    await user.keyboard("{Control>}k{/Control}");
    await user.click(await screen.findByRole("option", { name: "Billing" }));

    expect(findItem(groups, "Billing").onSelect).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.keyboard("{Control>}k{/Control}");
    await screen.findByPlaceholderText(PLACEHOLDER);
    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByPlaceholderText(PLACEHOLDER)).not.toBeInTheDocument());
  });

  it("yields Cmd/Ctrl+K to an override surface while one is mounted", async () => {
    const user = userEvent.setup();

    function OverrideSurface() {
      const { open } = useCommandPaletteOverride();
      return open ? <div role="dialog" aria-label="Override palette" /> : null;
    }

    function Harness() {
      return (
        <CommandPaletteProvider>
          <CommandPalette groups={shellGroups()} />
          <OverrideSurface />
        </CommandPaletteProvider>
      );
    }

    render(<Harness />);
    await user.keyboard("{Control>}k{/Control}");

    expect(await screen.findByRole("dialog", { name: "Override palette" })).toBeInTheDocument();
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
  });
});

describe("CommandMenuDialog", () => {
  it("renders group labels, unlabeled groups without a heading, and an accessible name", async () => {
    await renderDialog(
      [{ value: "unlabeled", items: [item("Alpha")] }, ...shellGroups()],
      { label: "Jump menu" },
    );

    const dialog = screen.getByRole("dialog", { name: "Jump menu" });
    for (const label of ["General", "Actions", "Personas"]) {
      expect(within(dialog).getByRole("group", { name: label })).toBeInTheDocument();
    }
    expect(dialog.querySelectorAll('[data-slot="command-group"]')).toHaveLength(4);
    expect(dialog.querySelectorAll('[data-slot="command-group-label"]')).toHaveLength(3);
    // Separators go between groups only, never after the last one.
    expect(dialog.querySelectorAll('[data-slot="command-separator"]')).toHaveLength(3);
  });

  it("renders a shortcut as its exact key sequence in the shortcut slot", async () => {
    await renderDialog(shellGroups());

    const dashboard = screen.getByRole("option", { name: /Dashboard/ });
    const shortcut = dashboard.querySelector('[data-slot="command-shortcut"]');
    expect(shortcut).not.toBeNull();
    const keys = within(shortcut as HTMLElement)
      .getAllByText(/./, { selector: "kbd" })
      .map((kbd) => kbd.textContent);
    expect(keys).toEqual(["G", "D"]);
  });

  it("renders meta text after the label and keeps it searchable", async () => {
    const user = userEvent.setup();
    const input = await renderDialog([
      {
        value: "record",
        label: "In this record",
        items: [item("Hypertension", { meta: "I10" }), item("Diabetes", { meta: "E11" })],
      },
    ]);

    expect(within(screen.getByRole("option", { name: /Hypertension/ })).getByText("I10")).toBeVisible();
    await user.type(input, "i10");
    expect(optionNames()).toEqual(["HypertensionI10"]);
  });

  it("calls onSelect on click", async () => {
    const user = userEvent.setup();
    const groups = shellGroups();
    await renderDialog(groups);

    await user.click(screen.getByRole("option", { name: "Schedule" }));
    expect(findItem(groups, "Schedule").onSelect).toHaveBeenCalledTimes(1);
  });

  it("uses a custom placeholder", async () => {
    render(<CommandMenuDialog open onOpenChange={vi.fn()} groups={[]} placeholder="Jump to..." />);

    expect(await screen.findByPlaceholderText("Jump to...")).toBeInTheDocument();
  });

  describe("filtering (cmdk parity)", () => {
    it("drops groups without a match", async () => {
      const user = userEvent.setup();
      await renderDialog(shellGroups());

      await user.type(screen.getByRole("combobox"), "billing");

      expect(optionNames()).toEqual(["Billing"]);
      expect(screen.queryByRole("group", { name: "Actions" })).not.toBeInTheDocument();
    });

    it.each([
      ["pt", "Patients"],
      ["nwpat", "New Patient"],
      ["new appt", "New Appointment"],
      ["sw prov", "Switch to Provider"],
      ["AUDIT", "Audit Logs"],
      ["logs audit", "Audit Logs"],
    ])("matches the abbreviated / multi-word query %j and ranks %s first", async (query, top) => {
      const user = userEvent.setup();
      const groups = shellGroups();
      await renderDialog(groups);

      await user.type(screen.getByRole("combobox"), query);

      // Accessible name is the label, then any shortcut keys ("Patients G P").
      expect(screen.getAllByRole("option")[0]).toHaveAccessibleName(new RegExp(`^${top}( |$)`));
      await user.keyboard("{Enter}");
      expect(findItem(groups, top).onSelect).toHaveBeenCalledTimes(1);
    });

    it("ranks the best match first even when a weaker match is declared earlier", async () => {
      const user = userEvent.setup();
      const groups: CommandMenuGroup[] = [
        { value: "first", label: "First", items: [item("Prescribe medication tab")] },
        { value: "second", label: "Second", items: [item("Patients")] },
      ];
      await renderDialog(groups);

      await user.type(screen.getByRole("combobox"), "pat");

      expect(optionNames()).toEqual(["Patients", "Prescribe medication tab"]);
      await user.keyboard("{Enter}");
      expect(findItem(groups, "Patients").onSelect).toHaveBeenCalledTimes(1);
    });

    it("matches keywords that are not displayed", async () => {
      const user = userEvent.setup();
      await renderDialog(shellGroups());

      await user.type(screen.getByRole("combobox"), "booking");

      expect(optionNames()).toEqual(["New Appointment"]);
    });

    it("matches shortcut keys, as cmdk matched the row text", async () => {
      const user = userEvent.setup();
      await renderDialog(shellGroups());

      await user.type(screen.getByRole("combobox"), "g p");

      expect(screen.getAllByRole("option")[0]).toHaveAccessibleName(/^Patients/);
    });

    it("shows the empty state when nothing matches", async () => {
      const user = userEvent.setup();
      await renderDialog(shellGroups());

      await user.type(screen.getByRole("combobox"), "zzzzzz");

      expect(screen.getByText("No results found.")).toBeInTheDocument();
      expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    it("resets the query each time the dialog opens", async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <CommandMenuDialog open onOpenChange={vi.fn()} groups={shellGroups()} />,
      );
      await user.type(await screen.findByRole("combobox"), "billing");

      rerender(<CommandMenuDialog open={false} onOpenChange={vi.fn()} groups={shellGroups()} />);
      await waitFor(() => expect(screen.queryByRole("combobox")).not.toBeInTheDocument());
      rerender(<CommandMenuDialog open onOpenChange={vi.fn()} groups={shellGroups()} />);

      expect(await screen.findByRole("combobox")).toHaveValue("");
      expect(screen.getAllByRole("option").length).toBeGreaterThan(1);
    });
  });
});

describe("rankCommandGroups", () => {
  it("returns the groups untouched for an empty or blank query", () => {
    const groups = shellGroups();
    expect(rankCommandGroups(groups, "")).toBe(groups);
    expect(rankCommandGroups(groups, "   ")).toBe(groups);
  });

  it("ignores case, accents and punctuation", () => {
    const groups: CommandMenuGroup[] = [
      { value: "g", items: [item("Visits & Orders"), item("Café Menu")] },
    ];
    expect(rankCommandGroups(groups, "visits orders")[0]?.items.map((i) => i.label)).toEqual([
      "Visits & Orders",
    ]);
    expect(rankCommandGroups(groups, "CAFE")[0]?.items.map((i) => i.label)).toEqual(["Café Menu"]);
  });

  it("requires every token to match", () => {
    expect(rankCommandGroups(shellGroups(), "audit zebra")).toEqual([]);
  });

  it("orders groups by their best item", () => {
    const ranked = rankCommandGroups(shellGroups(), "new");
    expect(ranked.map((g) => g.value)).toEqual(["Actions"]);
    const byGroup = rankCommandGroups(shellGroups(), "pa");
    expect(byGroup[0]?.items[0]?.label).toBe("Patients");
  });
});
