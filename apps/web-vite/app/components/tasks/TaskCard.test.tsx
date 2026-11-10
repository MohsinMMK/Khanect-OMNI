import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";

import { TaskCard } from "./TaskCard";

const TASK = {
  id: "t1",
  title: "Review discharge summary",
  assignee: { name: "Dr. Iyer", initials: "DI" },
  priority: "high" as const,
  dueDate: new Date(),
  description: "Check medication reconciliation before sign-off.",
};

describe("TaskCard", () => {
  it("is a draggable coss Card holding a CardPanel", () => {
    render(<TaskCard {...TASK} />);
    const card = screen.getByText(TASK.title).closest('[data-slot="card"]') as HTMLElement;
    expect(card).not.toBeNull();
    expect(card).toHaveAttribute("draggable", "true");
    expect(card.querySelector('[data-slot="card-panel"]')).not.toBeNull();
    // Only coss Card surface classes (e.g. its own `shadow-xs/5`), no hand-set radius or shadow.
    expect(card.className).not.toMatch(/rounded-3xl|(^|\s)shadow-(xs|sm)(\s|$)/);
  });

  it("keeps high priority red with the coss error Badge; others gain no colour", () => {
    const { rerender } = render(<TaskCard {...TASK} />);
    const high = screen.getByText("High");
    expect(high).toHaveAttribute("data-slot", "badge");
    expect(high.className).toMatch(/\bbg-destructive\//);

    rerender(<TaskCard {...TASK} priority="low" />);
    const low = screen.getByText("Low");
    expect(low.className).not.toMatch(/destructive|success|warning|info|bg-primary/);

    rerender(<TaskCard {...TASK} priority="medium" />);
    expect(screen.getByText("Medium").className).not.toMatch(/destructive|success|warning|info/);
  });

  it("shows the due date and the assignee initials without arbitrary pixel sizes", () => {
    render(<TaskCard {...TASK} />);
    expect(screen.getByText("Today")).toBeInTheDocument();
    const initials = screen.getByText("DI");
    expect(initials.className).not.toMatch(/text-\[\d+px\]|bg-primary\//);
    expect(screen.getByText("Dr. Iyer")).toBeInTheDocument();
  });

  it("toggles the description on click", async () => {
    const user = userEvent.setup();
    render(<TaskCard {...TASK} />);
    expect(screen.queryByText(TASK.description)).toBeNull();
    await user.click(screen.getByText(TASK.title));
    expect(screen.getByText(TASK.description)).toBeInTheDocument();
    await user.click(screen.getByText(TASK.title));
    expect(screen.queryByText(TASK.description)).toBeNull();
  });
});
