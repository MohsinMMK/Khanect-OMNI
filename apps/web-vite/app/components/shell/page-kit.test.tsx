import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { render } from "@testing-library/react";
import { Card, CardHeader, CardPanel, CardTitle } from "@khanect/ui";
import {
  ContentCard,
  DataCard,
  PageHeader,
  PageSection,
  PageSurface,
  StatCard,
  StatCardGrid,
} from "./page-kit";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("official page kit", () => {
  it("exports dashboard-01 style primitives from page-kit", () => {
    const source = readFileSync(path.join(__dirname, "page-kit.tsx"), "utf8");
    expect(source).toContain("StatCard");
    expect(source).toContain("StatCardGrid");
    expect(source).toContain("ContentCard");
    expect(source).toContain("DataCard");
    expect(source).toContain("from-primary/5");
    expect(source).toContain("shadow-xs");
    expect(source).toContain("tabular-nums");
    expect(source).not.toContain("space-y-");
  });

  it("PageSurface re-exports the kit for legacy imports", () => {
    const source = readFileSync(path.join(__dirname, "PageSurface.tsx"), "utf8");
    expect(source).toContain('from "./page-kit"');
    expect(source).toContain("StatCard");
  });

  it("renders StatCard with official SectionCards slots", () => {
    const html = renderToStaticMarkup(
      <StatCard
        title="Total Patients"
        value="1,234"
        trend="+12.5%"
        footerPrimary="Trending up this month"
        footerSecondary="Registered patients"
      />,
    );
    expect(html).toContain("Total Patients");
    expect(html).toContain("1,234");
    expect(html).toContain("+12.5%");
    expect(html).toContain("data-slot");
  });

  it("default StatCard keeps the stock coss Card surface", () => {
    const html = renderToStaticMarkup(<StatCard title="A" value="1" />);
    expect(html).toContain('data-appearance="default"');
    expect(html).toContain('data-kind="stat-card"');
    expect(html).toContain("shadow-xs/5");
    expect(html).not.toContain("shadow-none");
  });

  it("StatCard appearance=outline is flat and bordered", () => {
    const html = renderToStaticMarkup(
      <StatCard appearance="outline" title="A" value="1" />,
    );
    expect(html).toContain('data-appearance="outline"');
    // coss Card is always bordered; outline only removes the elevation.
    expect(html).toMatch(/class="[^"]*\bborder\b/);
    expect(html).toContain("shadow-none");
  });

  it("DataCard renders header slots and body without a size prop", () => {
    const html = renderToStaticMarkup(
      <DataCard title="Table" description="Rows" action={<button>Act</button>} contentClassName="p-0">
        <div>rows</div>
      </DataCard>,
    );
    expect(html).toContain('data-kind="data-card"');
    expect(html).toContain('data-slot="card-action"');
    expect(html).toContain('data-slot="card-panel"');
    expect(html).not.toContain("data-size");
  });

  it("StatCardGrid applies official surface modifiers", () => {
    const html = renderToStaticMarkup(
      <StatCardGrid>
        <StatCard title="A" value="1" />
      </StatCardGrid>,
    );
    expect(html).toContain("*:data-[slot=card]:from-primary/5");
    expect(html).toContain("*:data-[slot=card]:shadow-xs");
  });

  it("PageHeader uses medium heading weight (not marketing tracking)", () => {
    const html = renderToStaticMarkup(
      <PageHeader title="Patients" description="Manage records" />,
    );
    expect(html).toContain("Patients");
    expect(html).toContain("Manage records");
    expect(html).not.toContain("tracking-[0.2em]");
  });

  it("composes a full page stack without throwing", () => {
    const html = renderToStaticMarkup(
      <PageSurface>
        <PageHeader title="Dashboard" />
        <PageSection title="Overview">
          <StatCardGrid>
            <StatCard title="KPI" value="10" trend="5%" />
          </StatCardGrid>
        </PageSection>
        <ContentCard>
          <div>chart</div>
        </ContentCard>
        <DataCard title="Table" description="Rows">
          <div>rows</div>
        </DataCard>
      </PageSurface>,
    );
    expect(html).toContain("Dashboard");
    expect(html).toContain("Overview");
    expect(html).toContain("chart");
    expect(html).toContain("rows");
  });
});

/*
 * coss Card spaces its parts with ancestor selectors keyed on data-slot="card":
 *   CardHeader  in-[[data-slot=card]:has(>[data-slot=card-panel])]:pb-4
 *   CardPanel   in-[[data-slot=card]:has(>[data-slot=card-header]:not(.border-b))]:pt-0
 * Tailwind compiles `in-[X]:u` to `X *`, so these are the exact selectors the
 * browser evaluates. page-kit cards must keep data-slot="card" for them to match.
 */
const HEADER_PB4 = "[data-slot=card]:has(>[data-slot=card-panel]) *";
const PANEL_PT0 = "[data-slot=card]:has(>[data-slot=card-header]:not(.border-b)) *";

function cardParts(container: HTMLElement) {
  const header = container.querySelector<HTMLElement>('[data-slot="card-header"]');
  const panel = container.querySelector<HTMLElement>('[data-slot="card-panel"]');
  if (!header || !panel) throw new Error("expected card-header and card-panel");
  return { root: header.parentElement!, header, panel };
}

function classTokens(el: Element): string[] {
  return Array.from(el.classList);
}

describe("page-kit cards keep the coss Card slot contract", () => {
  it("control: stock coss Card header/panel match the spacing selectors", () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Stock</CardTitle>
        </CardHeader>
        <CardPanel>body</CardPanel>
      </Card>,
    );
    const { header, panel } = cardParts(container);
    expect(header.matches(HEADER_PB4)).toBe(true);
    expect(panel.matches(PANEL_PT0)).toBe(true);
  });

  it("DataCard keeps data-slot=card so header pb-4 / panel pt-0 apply", () => {
    const { container } = render(
      <DataCard title="Patients" description="All rows" contentClassName="px-0">
        <div>rows</div>
      </DataCard>,
    );
    const { root, header, panel } = cardParts(container);
    expect(root.getAttribute("data-slot")).toBe("card");
    expect(root.getAttribute("data-kind")).toBe("data-card");
    expect(header.matches(HEADER_PB4)).toBe(true);
    expect(panel.matches(PANEL_PT0)).toBe(true);
  });

  it("ContentCard keeps data-slot=card so composed header/panel spacing applies", () => {
    const { container } = render(
      <ContentCard>
        <CardHeader>
          <CardTitle>Chart</CardTitle>
        </CardHeader>
        <CardPanel>plot</CardPanel>
      </ContentCard>,
    );
    const { root, header, panel } = cardParts(container);
    expect(root.getAttribute("data-slot")).toBe("card");
    expect(root.getAttribute("data-kind")).toBe("content-card");
    expect(header.matches(HEADER_PB4)).toBe(true);
    expect(panel.matches(PANEL_PT0)).toBe(true);
  });

  it("StatCard keeps data-slot=card so StatCardGrid surface modifiers reach it", () => {
    const { container } = render(
      <StatCardGrid>
        <StatCard title="KPI" value="10" />
      </StatCardGrid>,
    );
    const grid = container.querySelector<HTMLElement>('[data-slot="stat-card-grid"]')!;
    const stat = grid.firstElementChild as HTMLElement;
    expect(stat.getAttribute("data-slot")).toBe("card");
    expect(stat.getAttribute("data-kind")).toBe("stat-card");
    // `*:data-[slot=card]:x` compiles to `:is(.grid > *)[data-slot=card]`.
    expect(stat.matches('[data-slot="stat-card-grid"] > [data-slot=card]')).toBe(true);
  });

  it("DataCard replaces the coss shadow-xs/5 with its own shadow-xs", () => {
    const { container } = render(
      <DataCard title="T">
        <div>rows</div>
      </DataCard>,
    );
    const tokens = classTokens(cardParts(container).root);
    expect(tokens).toContain("shadow-xs");
    expect(tokens).not.toContain("shadow-xs/5");
  });

  it("ContentCard replaces the coss shadow-xs/5 with its own shadow-xs", () => {
    const { container } = render(
      <ContentCard>
        <div>chart</div>
      </ContentCard>,
    );
    const root = container.firstElementChild as HTMLElement;
    const tokens = classTokens(root);
    expect(tokens).toContain("shadow-xs");
    expect(tokens).not.toContain("shadow-xs/5");
  });

  it("default StatCard keeps the stock coss shadow-xs/5 (no override)", () => {
    const { container } = render(<StatCard title="A" value="1" />);
    const tokens = classTokens(container.firstElementChild as HTMLElement);
    expect(tokens).toContain("shadow-xs/5");
    expect(tokens).not.toContain("shadow-xs");
    expect(tokens).not.toContain("shadow-none");
  });
});
