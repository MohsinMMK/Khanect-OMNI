import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { FulfillmentQueueItem } from "@khanect/data-layer";
import { Badge, badgeVariants, cn, type BadgeProps } from "@khanect/ui";
import {
  FilterToggleGroup,
  PriorityBadge,
  QueueItemRow,
  QueueItemSheet,
  STATUS_LABELS,
  StatusBadge,
  TYPE_FILTERS,
  TYPE_LABELS,
  TypeIcon,
  timeAgo,
} from "./queue-parts";

const NOW = Date.parse("2026-11-10T12:00:00.000Z");
const minutesBefore = (mins: number) => new Date(NOW - mins * 60_000).toISOString();

function makeItem(overrides: Partial<FulfillmentQueueItem> = {}): FulfillmentQueueItem {
  return {
    id: "q-1",
    type: "pharmacy",
    patient_name: "Asha Rao",
    description: "Paracetamol 500mg × 10",
    status: "pending",
    priority: "stat",
    created_at: new Date(Date.now() - 5 * 60_000).toISOString(),
    ...overrides,
  };
}

/** The exact class list of a stock coss Badge variant: no hand-built tint layered on top. */
const stockBadge = (variant: NonNullable<BadgeProps["variant"]>) => cn(badgeVariants({ variant }));

describe("timeAgo", () => {
  it.each([
    [0, "just now"],
    [0.5, "just now"],
    [1, "1m ago"],
    [59, "59m ago"],
    [60, "1h ago"],
    [119, "1h ago"],
    [23 * 60 + 59, "23h ago"],
    [24 * 60, "1d ago"],
    [3 * 24 * 60 + 5, "3d ago"],
  ])("%s minutes ago reads %j", (mins, expected) => {
    expect(timeAgo(minutesBefore(mins), NOW)).toBe(expected);
  });

  it("treats a timestamp in the future as just now", () => {
    expect(timeAgo(minutesBefore(-10), NOW)).toBe("just now");
  });

  it("defaults to the current clock", () => {
    expect(timeAgo(new Date(Date.now() - 2 * 60 * 60_000).toISOString())).toBe("2h ago");
  });
});

describe("labels", () => {
  it("labels every queue item type plus the all filter", () => {
    expect(TYPE_LABELS).toEqual({
      all: "All",
      pharmacy: "Pharmacy",
      lab: "Lab",
      diagnostic: "Diagnostic",
      service: "Service",
      prescription: "Prescription",
      requisition: "Requisition",
    });
  });

  it("offers the four work types as type filters, all first", () => {
    expect(TYPE_FILTERS).toEqual(["all", "pharmacy", "lab", "diagnostic", "service"]);
  });

  it("labels every status plus the all filter", () => {
    expect(STATUS_LABELS).toEqual({
      all: "All",
      pending: "Pending",
      in_progress: "In Progress",
      completed: "Completed",
      cancelled: "Cancelled",
    });
  });
});

describe("TypeIcon", () => {
  it.each([
    ["pharmacy", "lucide-package"],
    ["prescription", "lucide-package"],
    ["lab", "lucide-droplet"],
    ["diagnostic", "lucide-stethoscope"],
    ["service", "lucide-wrench"],
    ["requisition", "lucide-wrench"],
  ] as const)("renders %s as %s", (type, iconClass) => {
    const { container } = render(<TypeIcon type={type} className="size-4" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveClass(iconClass);
    expect(svg).toHaveClass("size-4");
  });
});

describe("PriorityBadge", () => {
  it.each([
    ["stat", "STAT", "destructive"],
    ["urgent", "Urgent", "outline"],
    ["routine", "Routine", "secondary"],
  ] as const)("renders %s as a stock coss %3$s Badge", (priority, label, variant) => {
    render(<PriorityBadge priority={priority} />);
    const badge = screen.getByText(label);
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).toBe(stockBadge(variant));
  });
});

describe("StatusBadge", () => {
  it.each([
    ["pending", "Pending", "outline"],
    ["in_progress", "In Progress", "default"],
    ["completed", "Completed", "default"],
    ["cancelled", "Cancelled", "destructive"],
  ] as const)("renders %s as a stock coss %3$s Badge", (status, label, variant) => {
    render(<StatusBadge status={status} />);
    const badge = screen.getByText(label);
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).toBe(stockBadge(variant));
  });
});

describe("FilterToggleGroup", () => {
  function Harness({ onChange }: { onChange: (value: string) => void }) {
    const [value, setValue] = useState<(typeof TYPE_FILTERS)[number]>("all");
    return (
      <FilterToggleGroup
        label="Filter by type"
        options={TYPE_FILTERS}
        labels={TYPE_LABELS}
        counts={{ all: 3, pharmacy: 2, lab: 1, diagnostic: 0, service: 0 }}
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  }

  it("shows each option with its count and marks the selected one pressed", () => {
    render(<Harness onChange={vi.fn()} />);
    const group = screen.getByRole("group", { name: "Filter by type" });

    expect(within(group).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "All 3",
      "Pharmacy 2",
      "Lab 1",
      "Diagnostic 0",
      "Service 0",
    ]);
    expect(within(group).getByRole("button", { name: "All 3" })).toHaveAttribute("aria-pressed", "true");
  });

  it("selects another option and keeps the selection when the selected one is pressed again", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const group = screen.getByRole("group", { name: "Filter by type" });

    const lab = within(group).getByRole("button", { name: "Lab 1" });
    await user.click(lab);
    expect(onChange).toHaveBeenLastCalledWith("lab");
    expect(lab).toHaveAttribute("aria-pressed", "true");

    onChange.mockClear();
    await user.click(lab);
    expect(onChange).not.toHaveBeenCalled();
    expect(lab).toHaveAttribute("aria-pressed", "true");
  });
});

describe("QueueItemRow", () => {
  it("renders the item as a keyboard-operable coss Frame panel", () => {
    render(<QueueItemRow item={makeItem()} onOpen={vi.fn()} />);
    const row = screen.getByRole("button", { name: /Asha Rao/ });

    expect(row).toHaveAttribute("data-slot", "frame-panel");
    expect(row).toHaveAttribute("tabindex", "0");
    expect(within(row).getByText("Paracetamol 500mg × 10")).toBeInTheDocument();
    expect(within(row).getByText("STAT")).toHaveAttribute("data-slot", "badge");
    expect(within(row).getByText("5m ago").tagName).toBe("TIME");
    expect(row.querySelector("svg")).toHaveClass("lucide-package");
  });

  it("renders the route-specific badges between the priority and the time", () => {
    render(
      <QueueItemRow
        item={makeItem()}
        onOpen={vi.fn()}
        badges={<Badge variant="outline">Pharmacy</Badge>}
      />,
    );
    const row = screen.getByRole("button", { name: /Asha Rao/ });
    const meta = within(row).getByText("STAT").parentElement as HTMLElement;

    expect(Array.from(meta.children).map((el) => el.textContent)).toEqual(["STAT", "Pharmacy", "5m ago"]);
  });

  it("opens on click, Enter and Space but not on other keys", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const item = makeItem();
    render(<QueueItemRow item={item} onOpen={onOpen} />);
    const row = screen.getByRole("button", { name: /Asha Rao/ });

    await user.click(row);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenLastCalledWith(item);

    row.focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onOpen).toHaveBeenCalledTimes(3);

    await user.keyboard("a");
    await user.keyboard("{Tab}");
    expect(onOpen).toHaveBeenCalledTimes(3);
  });
});

describe("QueueItemSheet", () => {
  it("renders nothing without an item", () => {
    const { container } = render(<QueueItemSheet item={null} open onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shows the item details as a description list", async () => {
    render(
      <QueueItemSheet
        item={makeItem({ type: "lab", status: "cancelled", priority: "urgent" })}
        open
        onClose={vi.fn()}
      />,
    );
    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });

    for (const term of ["Type", "Status", "Priority", "Received"]) {
      expect(within(dialog).getByText(term).tagName).toBe("DT");
    }
    expect(within(dialog).getByText("Lab")).toBeInTheDocument();
    expect(within(dialog).getByText("Cancelled").className).toBe(stockBadge("destructive"));
    expect(within(dialog).getByText("Urgent").className).toBe(stockBadge("outline"));
    expect(within(dialog).getByText("5m ago").tagName).toBe("TIME");
  });

  it("processes a pending item through onUpdateStatus", async () => {
    const user = userEvent.setup();
    const onUpdateStatus = vi.fn();
    render(<QueueItemSheet item={makeItem()} open onClose={vi.fn()} onUpdateStatus={onUpdateStatus} />);
    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });

    expect(within(dialog).queryByRole("button", { name: "Mark Complete" })).toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "Process Order" }));
    expect(onUpdateStatus).toHaveBeenCalledWith("q-1", "in_progress");
  });

  it("completes an in-progress item through onUpdateStatus", async () => {
    const user = userEvent.setup();
    const onUpdateStatus = vi.fn();
    render(
      <QueueItemSheet
        item={makeItem({ id: "q-2", status: "in_progress" })}
        open
        onClose={vi.fn()}
        onUpdateStatus={onUpdateStatus}
      />,
    );
    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });

    expect(within(dialog).queryByRole("button", { name: "Process Order" })).toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "Mark Complete" }));
    expect(onUpdateStatus).toHaveBeenCalledWith("q-2", "completed");
  });

  it("still shows the action without onUpdateStatus (board view) and clicking it is a no-op", async () => {
    const user = userEvent.setup();
    render(<QueueItemSheet item={makeItem()} open onClose={vi.fn()} />);
    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });

    await user.click(within(dialog).getByRole("button", { name: "Process Order" }));
    expect(screen.getByRole("dialog", { name: "Asha Rao" })).toBeInTheDocument();
  });

  it.each(["completed", "cancelled"] as const)("offers no action for a %s item", async (status) => {
    render(<QueueItemSheet item={makeItem({ status })} open onClose={vi.fn()} onUpdateStatus={vi.fn()} />);
    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });

    expect(within(dialog).queryByRole("button", { name: "Process Order" })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: "Mark Complete" })).toBeNull();
  });

  it("calls onClose from the footer Close button", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<QueueItemSheet item={makeItem()} open onClose={onClose} />);
    const dialog = await screen.findByRole("dialog", { name: "Asha Rao" });

    // The drawer's own corner X is also named "Close"; the footer button is the one that says it.
    const footerClose = within(dialog)
      .getAllByRole("button", { name: "Close" })
      .find((button) => button.textContent === "Close");
    await user.click(footerClose as HTMLElement);
    expect(onClose).toHaveBeenCalled();
  });
});

describe("row and sheet together", () => {
  function Board({ items }: { items: FulfillmentQueueItem[] }) {
    const [selected, setSelected] = useState<FulfillmentQueueItem | null>(null);
    const [open, setOpen] = useState(false);
    return (
      <>
        {items.map((item) => (
          <QueueItemRow
            key={item.id}
            item={item}
            onOpen={(next) => {
              setSelected(next);
              setOpen(true);
            }}
          />
        ))}
        <QueueItemSheet item={selected} open={open} onClose={() => setOpen(false)} />
      </>
    );
  }

  it("opens the sheet for the clicked row and closes it with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Board
        items={[makeItem(), makeItem({ id: "q-2", patient_name: "Vikram Shah", status: "in_progress" })]}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Vikram Shah/ }));
    const dialog = await screen.findByRole("dialog", { name: "Vikram Shah" });
    expect(within(dialog).getByText("In Progress")).toHaveAttribute("data-slot", "badge");

    await user.keyboard("{Escape}");
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
