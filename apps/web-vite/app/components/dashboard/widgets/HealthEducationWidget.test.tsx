import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";

import { HealthEducationWidget } from "./HealthEducationWidget";

describe("HealthEducationWidget", () => {
  it("renders each article as a coss Card inside the dashboard CardFrame", () => {
    const { container } = render(<HealthEducationWidget />);

    expect(container.querySelector('[data-kind="dashboard-card"]')?.getAttribute("data-slot")).toBe(
      "card-frame",
    );
    const article = screen.getByText("Understanding Type 2 Diabetes: A Patient Guide");
    expect(article.closest('[data-slot="card"]')?.parentElement?.closest('[data-slot="card"]')).not.toBeNull();
  });

  it("searches through a coss InputGroup and filters the list", async () => {
    const user = userEvent.setup();
    render(<HealthEducationWidget />);

    const search = screen.getByPlaceholderText("Search articles...");
    expect(search.closest('[data-slot="input-group"]')).not.toBeNull();

    await user.type(search, "glucose");
    expect(screen.getByText("Blood Sugar Monitoring: Best Practices at Home")).toBeInTheDocument();
    expect(screen.queryByText("Understanding Type 2 Diabetes: A Patient Guide")).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, "zzz-no-match");
    expect(screen.getByText("No education articles found")).toBeInTheDocument();
  });

  it("filters by category chip", async () => {
    const user = userEvent.setup();
    render(<HealthEducationWidget />);

    await user.click(screen.getByRole("button", { name: "Pregnancy" }));
    expect(screen.getByText("Prenatal Care: Your First Trimester Checklist")).toBeInTheDocument();
    expect(screen.queryByText("Balanced Nutrition for Busy Professionals")).not.toBeInTheDocument();
  });

  it("uses coss parts for the article meta: a small outline Badge and a link Button", () => {
    render(<HealthEducationWidget />);
    const article = screen
      .getByText("Understanding Type 2 Diabetes: A Patient Guide")
      .closest('[data-slot="card"]') as HTMLElement;

    const badge = within(article).getByText("Diabetes");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).not.toMatch(/text-\[\d+px\]|bg-primary\/|bg-chart/);

    const readMore = within(article).getByRole("button", { name: "Read more" });
    expect(readMore).toHaveAttribute("data-slot", "button");
    expect(readMore).toHaveAttribute("type", "button");
    expect(within(article).getByText("5 min").className).not.toMatch(/text-\[\d+px\]/);
  });
});
