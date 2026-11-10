import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";
import { Table, TableBody, TableCell, TableRow } from "@khanect/ui";
import {
  ContentCard,
  DataCard,
  PageHeader,
  PageSection,
  PageSurface,
  SettingsSection,
  StatCard,
  StatCardGrid,
} from "./page-kit";

/** Class list of the first element matching `selector`-like tag/slot in static markup. */
function classOf(html: string, marker: RegExp): string {
  const tag = html.match(marker)?.[0] ?? "";
  return tag.match(/class="([^"]*)"/)?.[1] ?? "";
}

describe("page kit (coss compositions)", () => {
  describe("PageHeader (coss AppHeader pattern)", () => {
    const html = renderToStaticMarkup(
      <PageHeader title="Patients" description="Manage patient records" actions={<button type="button">New</button>} />,
    );

    it("renders the title as a Cal Sans Bold 24px h1 with no letter-spacing", () => {
      const h1 = classOf(html, /<h1[^>]*>/);
      expect(h1.split(/\s+/)).toEqual(expect.arrayContaining(["font-heading", "font-bold", "text-2xl"]));
      expect(h1).not.toMatch(/\btracking-/);
    });

    it("renders the description as muted 14px body copy at 150% line height", () => {
      expect(html).toMatch(/<p class="[^"]*\btext-sm\/normal\b[^"]*\btext-muted-foreground\b[^"]*">Manage patient records<\/p>/);
    });

    it("keeps the actions in a row beside the title", () => {
      expect(html).toContain("New</button>");
      expect(classOf(html, /<header[^>]*>/)).toMatch(/\bjustify-between\b/);
    });
  });

  it("PageSection titles use the heading font without letter-spacing", () => {
    const html = renderToStaticMarkup(<PageSection title="Recent">x</PageSection>);
    const h2 = classOf(html, /<h2[^>]*>/);
    expect(h2).toMatch(/\bfont-heading\b/);
    expect(h2).not.toMatch(/\btracking-/);
  });

  it("PageSurface stacks sections with the coss AppHeader spacing", () => {
    expect(classOf(renderToStaticMarkup(<PageSurface>x</PageSurface>), /<div[^>]*>/)).toMatch(/\bgap-6\b/);
  });

  describe("DataCard (coss CardFrame)", () => {
    it("frames a header and a Card panel body", () => {
      const html = renderToStaticMarkup(
        <DataCard title="Invoices" description="This month" action={<button type="button">Export</button>}>
          body
        </DataCard>,
      );
      for (const slot of ["card-frame", "card-frame-header", "card-frame-title", "card-frame-description", "card-frame-action", "card", "card-panel"]) {
        expect(html).toContain(`data-slot="${slot}"`);
      }
    });

    it("panel body is a direct Card child that grows to fill a stretched frame", () => {
      // Equal-height grids (e.g. /platform `md:grid-cols-2`) stretch the frame; the inner Card
      // must grow with it, or the frame's muted `before:` layer shows as a strip below it.
      const { container } = render(
        <DataCard title="Quick Actions" contentClassName="gap-3">
          body
        </DataCard>,
      );
      const frame = container.querySelector('[data-slot="card-frame"]');
      const card = frame?.querySelector(':scope > [data-slot="card"]');
      expect(card, "inner Card must be a direct child of the frame").not.toBeNull();
      expect(card!.className.split(/\s+/)).toContain("flex-1");
      const panel = card!.querySelector(':scope > [data-slot="card-panel"]');
      expect(panel?.className.split(/\s+/)).toContain("gap-3");
      expect(panel?.textContent).toBe("body");
    });

    it("layout=table puts the card table directly in the frame, with no Card panel", () => {
      const { container } = render(
        <DataCard title="Staff" layout="table">
          <Table variant="card">
            <TableBody>
              <TableRow>
                <TableCell>Row</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </DataCard>,
      );
      const frame = container.querySelector('[data-slot="card-frame"]');
      const tableContainer = container.querySelector('[data-slot="table-container"]');
      expect(frame).not.toBeNull();
      expect(tableContainer).not.toBeNull();
      // CardFrame's `*:data-[slot=table-container]` selectors only match a direct child.
      expect(tableContainer!.parentElement).toBe(frame);
      expect(container.querySelector('[data-slot="card-panel"]')).toBeNull();
      expect(frame!.querySelector(':scope > [data-slot="card"]')).toBeNull();
    });

    it("adds no surface styling of its own", () => {
      const html = renderToStaticMarkup(<DataCard title="A">b</DataCard>);
      expect(classOf(html, /<div[^>]*data-slot="card-frame"[^>]*>/)).not.toMatch(/(^|\s)shadow-xs(\s|$)|bg-linear/);
    });
  });

  describe("StatCard / StatCardGrid (plain coss Card)", () => {
    it("renders title, value and trend in coss Card slots", () => {
      const html = renderToStaticMarkup(
        <StatCard title="Total Patients" value="1,234" trend="+12.5%" footerSecondary="Registered patients" />,
      );
      for (const text of ["Total Patients", "1,234", "+12.5%", "Registered patients"]) expect(html).toContain(text);
      for (const slot of ["card", "card-header", "card-title", "card-action", "card-footer"]) {
        expect(html).toContain(`data-slot="${slot}"`);
      }
    });

    it("keeps the stock coss Card surface: no gradient wash, shadow override or appearance prop", () => {
      const html = renderToStaticMarkup(
        <StatCardGrid>
          <StatCard title="A" value="1" />
        </StatCardGrid>,
      );
      expect(html).not.toMatch(/bg-linear-to-t|from-primary\/5|data-appearance|(^|\s)shadow-xs(\s|")|shadow-none/);
      expect(html).toContain("tabular-nums");
    });
  });

  describe("SettingsSection (coss Frame, particle p-frame-1)", () => {
    it("is a coss Frame identified by data-kind, not data-slot", () => {
      const { container } = render(<SettingsSection title="General">body</SettingsSection>);
      const frame = container.firstElementChild as HTMLElement;
      expect(frame).toHaveAttribute("data-slot", "frame");
      expect(frame).toHaveAttribute("data-kind", "settings-section");
    });

    it("renders the title as a level-2 heading in the frame header by default", () => {
      render(<SettingsSection title="Notifications">body</SettingsSection>);
      const heading = screen.getByRole("heading", { name: "Notifications", level: 2 });
      expect(heading).toHaveAttribute("data-slot", "frame-panel-title");
      expect(heading.closest('[data-slot="frame-panel-header"]')).not.toBeNull();
    });

    it("takes a heading level for sections nested under a page section heading", () => {
      render(
        <SettingsSection title="Theme" headingLevel={3}>
          body
        </SettingsSection>,
      );
      expect(screen.getByRole("heading", { name: "Theme", level: 3 })).toBeInTheDocument();
      expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
    });

    it("renders the description in the frame header when given", () => {
      render(
        <SettingsSection title="Security" description="Security and access settings">
          body
        </SettingsSection>,
      );
      const description = screen.getByText("Security and access settings");
      expect(description).toHaveAttribute("data-slot", "frame-panel-description");
      expect(description.closest('[data-slot="frame-panel-header"]')).not.toBeNull();
    });

    it("renders no description slot without a description", () => {
      const { container } = render(<SettingsSection title="Account">body</SettingsSection>);
      expect(container.querySelector('[data-slot="frame-panel-description"]')).toBeNull();
    });

    it("puts the icon inside the heading, before the title, without changing its name", () => {
      render(
        <SettingsSection title="Appearance" icon={<svg data-testid="section-icon" aria-hidden="true" />}>
          body
        </SettingsSection>,
      );
      const heading = screen.getByRole("heading", { name: "Appearance" });
      const icon = screen.getByTestId("section-icon");
      expect(heading.firstElementChild).toBe(icon);
      expect(heading.className.split(/\s+/)).toEqual(expect.arrayContaining(["flex", "items-center", "gap-2"]));
    });

    it("stacks the children in one frame panel with gap spacing", () => {
      const { container } = render(
        <SettingsSection title="General">
          <p>first</p>
          <p>second</p>
        </SettingsSection>,
      );
      const panels = container.querySelectorAll('[data-slot="frame-panel"]');
      expect(panels).toHaveLength(1);
      const panel = panels[0] as HTMLElement;
      expect(panel.parentElement).toBe(container.firstElementChild);
      expect(panel.textContent).toBe("firstsecond");
      expect(panel.className.split(/\s+/)).toEqual(expect.arrayContaining(["flex", "flex-col", "gap-4"]));
      expect(panel.className).not.toMatch(/\bspace-[xy]-/);
    });

    it("merges className onto the frame root", () => {
      const { container } = render(
        <SettingsSection title="General" className="max-w-2xl">
          body
        </SettingsSection>,
      );
      expect((container.firstElementChild as HTMLElement).className.split(/\s+/)).toContain("max-w-2xl");
    });
  });

  it("ContentCard is a stock coss Card", () => {
    const html = renderToStaticMarkup(<ContentCard>c</ContentCard>);
    expect(html).toContain('data-slot="card"');
    expect(html).not.toMatch(/(^|\s)shadow-xs(\s|")/);
  });
});

it("PageSurface.tsx re-exports the kit for existing imports", async () => {
  const legacy = await import("./PageSurface");
  const kit = await import("./page-kit");
  for (const name of ["PageSurface", "PageHeader", "PageSection", "StatCard", "StatCardGrid"] as const) {
    expect(legacy[name]).toBe(kit[name]);
  }
});
