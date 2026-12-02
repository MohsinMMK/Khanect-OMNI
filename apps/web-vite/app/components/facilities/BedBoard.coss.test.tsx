import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { BedCard, BedTile, WardBedsCard } from "./BedCard";
import { BedBoardView } from "./BedBoardView";

/**
 * Stage 5: bed boards are built from coss parts. Bed tiles are coss Buttons (keyboard reachable),
 * ward headers are coss Card parts, and only maintenance keeps a destructive tint.
 */

const bed = (overrides: Partial<{ id: string; bed_number: string; status: string }> = {}) => ({
  id: "bed-1",
  bed_number: "101",
  status: "available",
  ward_id: "icu",
  patient_id: null,
  ...overrides,
});

describe("BedCard (coss)", () => {
  it("is a coss Button that opens with the keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<BedCard bed={bed()} onClick={onClick} />);

    const button = screen.getByRole("button", { name: /101/ });
    expect(button).toHaveAttribute("data-slot", "button");
    button.focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("shows the status as a coss Badge without custom tint classes", () => {
    const { rerender } = render(<BedCard bed={bed()} onClick={vi.fn()} />);
    const available = screen.getByText("Available");
    expect(available).toHaveAttribute("data-slot", "badge");
    expect(available.className).not.toContain("bg-primary/10");

    rerender(<BedCard bed={bed({ status: "occupied" })} onClick={vi.fn()} patientName="John Doe" />);
    const occupied = screen.getByText("Occupied");
    expect(occupied).toHaveAttribute("data-slot", "badge");
    expect(occupied.className).not.toMatch(/px-1\.5|py-0/);
  });
});

describe("BedTile", () => {
  it("is a coss Button named by bed number and status", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<BedTile number="204" status="cleaning" onClick={onClick} />);

    const button = screen.getByRole("button", { name: /204.*Cleaning/ });
    expect(button).toHaveAttribute("data-slot", "button");
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps the destructive tint for maintenance only", () => {
    const { rerender, container } = render(<BedTile number="1" status="maintenance" onClick={vi.fn()} />);
    expect(container.querySelector("svg")?.getAttribute("class")).toContain("text-destructive");

    for (const status of ["available", "occupied", "cleaning"]) {
      rerender(<BedTile number="1" status={status} onClick={vi.fn()} />);
      expect(container.querySelector("svg")?.getAttribute("class")).not.toContain("destructive");
    }
  });

  it("treats unknown statuses as maintenance", () => {
    render(<BedTile number="9" status="blocked" onClick={vi.fn()} />);
    expect(screen.getByRole("button", { name: /9.*Maintenance/ })).toBeInTheDocument();
  });
});

/**
 * Height overrides must also override the coss `sm:` height, or tailwind-merge keeps `sm:h-8` and the
 * bed collapses to 32px above 640px. Beds without an onClick are read-only coss Cards, not dead buttons.
 */
const classTokens = (element: Element) => element.className.split(/\s+/);

describe("BedCard sizing and interactivity", () => {
  it("keeps its 120px height above the sm breakpoint when clickable", () => {
    render(<BedCard bed={bed()} onClick={vi.fn()} />);
    const tokens = classTokens(screen.getByRole("button", { name: /101/ }));

    expect(tokens).not.toContain("sm:h-8");
    expect(tokens).toEqual(expect.arrayContaining(["h-30", "sm:h-30"]));
  });

  it("is a read-only coss Card, out of the tab order, without an onClick", () => {
    const { container } = render(<BedCard bed={bed({ status: "occupied" })} patientName="Jane Roe" />);

    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("button, [tabindex]")).toBeNull();
    const card = screen.getByText("101").closest("[data-slot=card]") as HTMLElement;
    expect(card).not.toBeNull();
    expect(classTokens(card)).toContain("h-30");
    expect(screen.getByText("Occupied")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Jane Roe")).toBeInTheDocument();
  });
});

describe("BedTile sizing and interactivity", () => {
  it("keeps its content height above the sm breakpoint when clickable", () => {
    render(<BedTile number="7" status="available" onClick={vi.fn()} />);
    const tokens = classTokens(screen.getByRole("button", { name: /7.*Available/ }));

    expect(tokens).not.toContain("sm:h-8");
    expect(tokens).toEqual(expect.arrayContaining(["h-auto", "sm:h-auto", "min-h-24"]));
  });

  it("is a read-only coss Card, out of the tab order, without an onClick", () => {
    const { container } = render(<BedTile number="7" status="cleaning" />);

    expect(screen.queryByRole("button")).toBeNull();
    expect(container.querySelector("button, [tabindex]")).toBeNull();
    const card = screen.getByText("7").closest("[data-slot=card]") as HTMLElement;
    expect(card).not.toBeNull();
    expect(classTokens(card)).toContain("min-h-24");
    expect(screen.getByText("Cleaning")).toBeInTheDocument();
  });
});

describe("WardBedsCard", () => {
  it("is a coss Card with the occupancy in the card action", () => {
    render(
      <WardBedsCard name="Ward A" description="ICU" occupancy={75}>
        <span>beds</span>
      </WardBedsCard>,
    );

    const title = screen.getByText("Ward A");
    expect(title).toHaveAttribute("data-slot", "card-title");
    const card = title.closest("[data-slot=card]") as HTMLElement;
    const action = card.querySelector("[data-slot=card-action]") as HTMLElement;
    expect(action).not.toBeNull();
    expect(within(action).getByText("75%")).toBeInTheDocument();
    expect(within(action).getByText("Occupancy")).toBeInTheDocument();
  });
});

describe("BedBoardView", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("renders every bed as a coss Button and keeps the bed alert", async () => {
    const user = userEvent.setup();
    const alertSpy = vi.fn();
    vi.stubGlobal("alert", alertSpy);
    render(<BedBoardView />);

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(12 + 12 + 12);
    for (const button of buttons) expect(button).toHaveAttribute("data-slot", "button");

    await user.click(screen.getByRole("button", { name: /^101/ }));
    expect(alertSpy).toHaveBeenCalledWith("Bed 101\nPatient: Patient 1\nStatus: Occupied");

    await user.click(screen.getByRole("button", { name: /^112/ }));
    expect(alertSpy).toHaveBeenLastCalledWith("Bed 112\nStatus: Available");
  });
});
