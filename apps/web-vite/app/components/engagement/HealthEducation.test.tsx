import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const { useHealthEducationMock } = vi.hoisted(() => ({
  useHealthEducationMock: vi.fn(),
}));

vi.mock("@khanect/data-layer", () => ({
  useHealthEducation: useHealthEducationMock,
}));

import { HealthEducation } from "./HealthEducation";

const runtime = {} as DataLayerRuntime;

function lastFilters() {
  const calls = useHealthEducationMock.mock.calls;
  return calls[calls.length - 1]?.[1];
}

describe("HealthEducation", () => {
  beforeEach(() => {
    useHealthEducationMock.mockReset();
    useHealthEducationMock.mockReturnValue({ data: { articles: [] } });
  });

  it("renders both filters as coss Selects showing the 'All' labels by default", () => {
    render(<HealthEducation runtime={runtime} />);

    const language = screen.getByRole("combobox", { name: "Filter by language" });
    const category = screen.getByRole("combobox", { name: "Filter by category" });

    expect(language).toHaveAttribute("data-slot", "select-trigger");
    expect(category).toHaveAttribute("data-slot", "select-trigger");
    expect(language).toHaveTextContent("All Languages");
    expect(category).toHaveTextContent("All Categories");
    expect(lastFilters()).toEqual({ language: undefined, category: undefined });
  });

  it("selects a language, shows its label and filters by the language value", async () => {
    const user = userEvent.setup();
    render(<HealthEducation runtime={runtime} />);

    const trigger = screen.getByRole("combobox", { name: "Filter by language" });
    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    for (const label of ["All Languages", "English", "Telugu", "Hindi"]) {
      expect(within(listbox).getByRole("option", { name: label })).toBeInTheDocument();
    }
    await user.click(within(listbox).getByRole("option", { name: "Telugu" }));

    expect(trigger).toHaveTextContent("Telugu");
    expect(trigger).not.toHaveTextContent(/^te$/);
    expect(lastFilters()).toEqual({ language: "te", category: undefined });
  });

  it("selects a category, shows its label and filters by the category value", async () => {
    const user = userEvent.setup();
    render(<HealthEducation runtime={runtime} />);

    const trigger = screen.getByRole("combobox", { name: "Filter by category" });
    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    expect(within(listbox).getAllByRole("option")).toHaveLength(9);
    await user.click(within(listbox).getByRole("option", { name: "Mental Health" }));

    expect(trigger).toHaveTextContent("Mental Health");
    expect(lastFilters()).toEqual({ language: undefined, category: "mental_health" });
  });

  it("resets a filter to undefined when 'All' is picked again", async () => {
    const user = userEvent.setup();
    render(<HealthEducation runtime={runtime} />);

    const trigger = screen.getByRole("combobox", { name: "Filter by language" });
    await user.click(trigger);
    await user.click(within(await screen.findByRole("listbox")).getByRole("option", { name: "Hindi" }));
    expect(lastFilters()).toEqual({ language: "hi", category: undefined });

    await user.click(trigger);
    await user.click(
      within(await screen.findByRole("listbox")).getByRole("option", { name: "All Languages" }),
    );

    expect(trigger).toHaveTextContent("All Languages");
    expect(lastFilters()).toEqual({ language: undefined, category: undefined });
  });

  it("renders article cards with category and language labels", () => {
    useHealthEducationMock.mockReturnValue({
      data: {
        articles: [
          {
            id: "a1",
            title: "Managing blood sugar",
            content: "Tips",
            category: "diabetes",
            language: "hi",
            read_time_minutes: 5,
            author: "Dr. Rao",
          },
        ],
      },
    });
    render(<HealthEducation runtime={runtime} />);

    const card = screen.getByText("Managing blood sugar").closest<HTMLElement>('[data-slot="card"]');
    expect(card).not.toBeNull();
    const inCard = within(card as HTMLElement);
    expect(inCard.getByText("Diabetes")).toBeInTheDocument();
    expect(inCard.getByText("Hindi")).toBeInTheDocument();
    expect(inCard.getByText("5 min")).toBeInTheDocument();
    expect(inCard.getByText("By Dr. Rao")).toBeInTheDocument();
    expect(screen.queryByText("No articles found for the selected filters.")).not.toBeInTheDocument();
  });

  it("shows the empty state when there are no articles", () => {
    render(<HealthEducation runtime={runtime} />);
    expect(screen.getByText("No articles found for the selected filters.")).toBeInTheDocument();
  });
});
