import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { HealthTimeline } from "./HealthTimeline";

/** The timeline filters its fixed events relative to "now"; pin it so the counts are stable. */
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-05-06T12:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("HealthTimeline", () => {
  it("offers the zoom levels as a coss toggle group with one pressed level", async () => {
    const user = userEvent.setup();
    render(<HealthTimeline />);

    const zoom = screen.getByRole("group", { name: "Zoom" });
    expect(zoom).toHaveAttribute("data-slot", "toggle-group");
    expect(within(zoom).getByRole("button", { name: "Year" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(zoom).getByRole("button", { name: "Week" }));
    expect(within(zoom).getByRole("button", { name: "Week" })).toHaveAttribute("aria-pressed", "true");
    expect(within(zoom).getByRole("button", { name: "Year" })).toHaveAttribute("aria-pressed", "false");

    // Pressing the active level again keeps it selected (a zoom is always set).
    await user.click(within(zoom).getByRole("button", { name: "Week" }));
    expect(within(zoom).getByRole("button", { name: "Week" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters by event type and never lets the last type be cleared", async () => {
    const user = userEvent.setup();
    render(<HealthTimeline />);

    const types = screen.getByRole("group", { name: "Event types" });
    expect(types).toHaveAttribute("data-slot", "toggle-group");
    for (const label of ["Visit", "Lab", "Medication", "Note"]) {
      await user.click(within(types).getByRole("button", { name: label }));
    }

    const vital = within(types).getByRole("button", { name: "Vital" });
    expect(vital).toHaveAttribute("aria-pressed", "true");
    expect(within(types).getByRole("button", { name: "Visit" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("button", { name: /Annual Physical Examination/ })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Vitals Check/ })).toBeInTheDocument();

    await user.click(vital);
    expect(vital).toHaveAttribute("aria-pressed", "true");
  });

  it("renders events as coss buttons that open the detail drawer by mouse and keyboard", async () => {
    const user = userEvent.setup();
    render(<HealthTimeline />);

    const event = screen.getByRole("button", { name: /Annual Physical Examination/ });
    expect(event).toHaveAttribute("data-slot", "button");

    await user.click(event);
    const drawer = await screen.findByRole("dialog");
    expect(within(drawer).getByText("Annual Physical Examination")).toBeInTheDocument();
    expect(within(drawer).getByText(/Blood pressure 128\/82/)).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await vi.waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    screen.getByRole("button", { name: /Complete Blood Count/ }).focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("dialog")).toHaveTextContent("Complete Blood Count (CBC)");
  });

  it("shows a coss Empty state when the zoom window has no events", async () => {
    const user = userEvent.setup();
    render(<HealthTimeline />);

    await user.click(screen.getByRole("button", { name: "Day" }));

    const empty = screen.getByText("No events match the selected filters.").closest("[data-slot=empty]");
    expect(empty).not.toBeNull();
  });
});
