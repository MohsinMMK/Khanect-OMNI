import { describe, expect, it } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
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
    expect(html).toContain('data-slot="stat-card"');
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
    expect(html).toContain('data-slot="data-card"');
    expect(html).toContain('data-slot="card-action"');
    expect(html).toContain('data-slot="card-panel"');
    expect(html).toContain("shadow-xs");
    expect(html).not.toContain("data-size");
  });

  it("StatCardGrid applies official surface modifiers", () => {
    const html = renderToStaticMarkup(
      <StatCardGrid>
        <StatCard title="A" value="1" />
      </StatCardGrid>,
    );
    expect(html).toContain("from-primary/5");
    expect(html).toContain("shadow-xs");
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
