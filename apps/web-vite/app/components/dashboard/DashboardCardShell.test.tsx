import { describe, expect, it, vi } from "vite-plus/test";
import { renderToStaticMarkup } from "react-dom/server";
import { render } from "@testing-library/react";

import { DashboardCardShell } from "./DashboardCardShell";
import { DashboardModeProvider } from "./dashboard-mode-context";
import { KpiMetricCard } from "./widgets/KpiMetricCard";
import { KpiMiniBars } from "./KpiMiniBars";

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    className,
    ...rest
  }: {
    to: string;
    children?: React.ReactNode;
    className?: string;
    "aria-label"?: string;
    "data-dashboard-primary-link"?: string;
  }) => (
    <a href={to} className={className} {...rest}>
      {children}
    </a>
  ),
}));

describe("DashboardCardShell", () => {
  it("renders muted outer panel, inset content, and TanStack primary link", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell title="Active Alerts" href="/alert-rules">
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );

    expect(html).toContain('data-slot="dashboard-card"');
    expect(html).toContain("bg-muted/30");
    expect(html).toContain("bg-card");
    // Outer + inset stock base-luma Card radius (rounded-4xl).
    expect(html).toContain("rounded-4xl");
    expect(html).toContain("rounded-t-4xl");
    expect(html).toContain("rounded-[inherit]");
    // Inset surface utility carries stock radius + hairline.
    expect(html).toContain("border-border/40");
    // Outer shell → inset gap is 2px token spacing (mx-0.5 / mb-0.5).
    expect(html).toContain("mx-0.5");
    expect(html).toContain("mb-0.5");
    // Outer: no elevation; shell-canvas border via data-slot CSS. Inset hairline unchanged.
    expect(html).toContain("shadow-none");
    expect(html).toContain("border-border/40");
    expect(html).not.toContain("hover:border-foreground");
    expect(html).not.toContain("hover:shadow");
    expect(html).not.toContain("border-t ");
    expect(html).not.toContain('border-t"');
    expect(html).toContain("data-dashboard-primary-link");
    expect(html).toContain('href="/alert-rules"');
    expect(html).toContain("Active Alerts");
    expect(html).toContain("Body");
    expect(html).not.toContain("shadow-md");
    expect(html).not.toContain("bg-linear-to-t");
  });

  it("uses compact mono uppercase title in a fixed 36px single-row header", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell title="Recent Activity" href="/activity">
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );

    expect(html).toContain("font-mono");
    expect(html).toContain("uppercase");
    expect(html).toContain("tracking-[0.06em]");
    expect(html).toContain("items-center");
    // Fixed 36px header (h-9), grid track fills + content vertically centered.
    expect(html).toContain('data-slot="card-header"');
    expect(html).toContain("h-9");
    expect(html).toContain("max-h-9");
    expect(html).toContain("min-h-9");
    expect(html).toContain("flex-none");
    expect(html).toContain("grid-rows-1");
    expect(html).toContain("content-center");
    // 14px horizontal content inset (px-3.5).
    expect(html).toContain("px-3.5");
    expect(html).not.toContain("px-2.5");
    // No fake info affordance without a description.
    expect(html).not.toContain('data-slot="dashboard-card-info"');
    expect(html).not.toContain('data-slot="card-description"');
  });

  it("uses the same fixed 36px header classes with and without description/info", () => {
    const without = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell title="Recent Activity">
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );
    const withDesc = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell title="Department Occupancy" description="Live bed utilization">
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );

    for (const html of [without, withDesc]) {
      expect(html).toContain("h-9");
      expect(html).toContain("max-h-9");
      expect(html).toContain("min-h-9");
      expect(html).toContain("flex-none");
      expect(html).toContain("overflow-hidden");
      expect(html).toContain("py-0");
      expect(html).toContain("grid-rows-1");
      expect(html).toContain("content-center");
      expect(html).toContain("items-center");
    }
    expect(without).not.toContain('data-slot="dashboard-card-info"');
    expect(withDesc).toContain('data-slot="dashboard-card-info"');
  });

  it("replaces description subtitle with info icon + accessible tooltip copy", () => {
    const description = "Live bed utilization across wards";
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell
          title="Department Occupancy"
          description={description}
          href="/facilities"
        >
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );

    expect(html).toContain('data-slot="dashboard-card-info"');
    expect(html).toContain(`aria-label="${description}"`);
    // Exact description remains accessible (sr-only and/or tooltip content).
    expect(html).toContain(description);
    expect(html).toContain("sr-only");
    // No visible CardDescription subtitle slot.
    expect(html).not.toContain('data-slot="card-description"');
    // Outer header is title + info only (no filter/dropdown action slot).
    expect(html).not.toContain('data-slot="card-action"');
  });

  it("keeps filters out of the outer header (title + info only)", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell title="Inpatient Trend" description="Monthly admissions by source">
          <div data-slot="dashboard-inset-toolbar" className="justify-end">
            <button type="button">Weekly</button>
          </div>
          <div>Chart</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );

    const headerStart = html.indexOf('data-slot="card-header"');
    const contentStart = html.indexOf('data-slot="card-panel"');
    expect(headerStart).toBeGreaterThan(-1);
    expect(contentStart).toBeGreaterThan(headerStart);
    const headerHtml = html.slice(headerStart, contentStart);
    expect(headerHtml).not.toContain("Weekly");
    expect(headerHtml).not.toContain('data-slot="card-action"');
    expect(headerHtml).toContain("Inpatient Trend");
    expect(headerHtml).toContain('data-slot="dashboard-card-info"');
    // Filter lives in inset content.
    expect(html.slice(contentStart)).toContain("Weekly");
    expect(html).toContain('data-slot="dashboard-inset-toolbar"');
  });

  it("suppresses primary link while dashboard is editing", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={true}>
        <DashboardCardShell title="Active Alerts" href="/alert-rules">
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );

    expect(html).not.toContain("data-dashboard-primary-link");
  });
});

describe("KpiMetricCard anatomy", () => {
  it("renders inset metric panel, mini bars, compact footer, and client link", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <KpiMetricCard
          href="/patients"
          title="Total Patients"
          value="1,234"
          trend="+12.5%"
          trendTone="positive"
          footerPrimary="Trending up this month"
          footerSecondary="vs last month"
        />
      </DashboardModeProvider>,
    );

    expect(html).toContain('data-slot="dashboard-kpi-card"');
    expect(html).toContain("Total Patients");
    expect(html).toContain("1,234");
    expect(html).toContain("font-mono");
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("bg-muted-foreground/25");
    expect(html).toContain("bg-foreground");
    // Compact footer prioritizes trend + short period; long prose is accessible metadata.
    expect(html).toContain("+12.5%");
    expect(html).toContain("vs last month");
    expect(html).toContain("Trending up this month"); // title / aria metadata
    expect(html).toContain("data-dashboard-primary-link");
    expect(html).toContain('href="/patients"');
    // Outer + metric inset both stock base-luma rounded-4xl.
    expect(html).toContain("rounded-4xl");
    expect(html).toContain("rounded-[inherit]");
    // 2px outer→inset on top/left/right; zero bottom padding (kill Card py bottom).
    expect(html).toContain("px-0.5");
    expect(html).toContain("pt-0.5");
    expect(html).toContain("pb-0");
    expect(html).not.toMatch(/(?:^|[\s"'])p-1\.5(?:[\s"']|$)/);
    // Outer: shell-canvas border via data-slot CSS + shadow-none; inset hairline; hover tint-only.
    expect(html).toContain("shadow-none");
    expect(html).toContain("border-border/40");
    expect(html).not.toContain("hover:border-foreground");
    expect(html).not.toContain("hover:shadow");
  });

  it("places circular direction icon left and trend+period right in fixed 24px footer", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <KpiMetricCard
          href="/patients"
          title="Total Patients"
          value="1,234"
          trend="+12.5%"
          trendTone="positive"
          footerPrimary="Trending up this month"
          footerSecondary="vs last month"
        />
      </DashboardModeProvider>,
    );

    expect(html).toContain('data-slot="dashboard-kpi-footer"');
    expect(html).toContain("h-6");
    expect(html).toContain("min-h-6");
    expect(html).toContain("max-h-6");
    expect(html).toContain("flex-none");
    expect(html).toContain("overflow-hidden");
    // 14px horizontal inset both sides.
    const footerSlice = html.slice(html.indexOf('data-slot="dashboard-kpi-footer"'));
    expect(footerSlice).toContain("px-3.5");
    expect(footerSlice).not.toContain("px-1.5");
    expect(html).toContain("justify-between");
    expect(html).toContain('data-slot="dashboard-kpi-footer-start"');
    expect(html).toContain('data-slot="dashboard-kpi-footer-end"');
    expect(html).toContain('data-slot="dashboard-kpi-trend-icon"');
    expect(html).toContain("size-4");
    expect(html).toContain("size-2.5");
    expect(html).toContain("rounded-full");
    expect(html).toContain("bg-muted");
    expect(html).toContain('data-slot="dashboard-kpi-trend-meta"');
    // Footer meta must use leading-4 line box (not leading-none); value text may still use leading-none.
    expect(footerSlice).toContain("text-[11px]");
    expect(footerSlice).toContain("leading-4");
    expect(footerSlice).not.toContain("leading-none");
    expect(html).toContain("justify-end");
    expect(html).toContain("text-right");
    expect(html).toContain("truncate");
    expect(html).toContain("whitespace-nowrap");
    // No footer divider; verbose status stays accessible only.
    expect(html).not.toContain("border-t");
    expect(html).toContain("sr-only");
    // Icon before meta in markup (left → right).
    const iconIdx = html.indexOf('data-slot="dashboard-kpi-trend-icon"');
    const metaIdx = html.indexOf('data-slot="dashboard-kpi-trend-meta"');
    expect(iconIdx).toBeGreaterThan(-1);
    expect(metaIdx).toBeGreaterThan(iconIdx);
  });

  it("keeps fixed 24px footer classes across short and long trend/period copy", () => {
    const shortHtml = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <KpiMetricCard title="A" value="1" trend="+1%" footerSecondary="vs last month" />
      </DashboardModeProvider>,
    );
    const longHtml = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <KpiMetricCard
          title="B"
          value="999,999"
          trend="+12.5%"
          footerPrimary="Very long verbose status that must not expand footer"
          footerSecondary="vs last month with extra words that fail period match"
        />
      </DashboardModeProvider>,
    );

    for (const html of [shortHtml, longHtml]) {
      expect(html).toContain("h-6");
      expect(html).toContain("max-h-6");
      expect(html).toContain("min-h-6");
      expect(html).toContain("flex-none");
      expect(html).toContain("overflow-hidden");
      expect(html).toContain("text-[11px]");
      expect(html).toContain("leading-4");
      expect(html).toContain("pb-0");
    }
  });

  it("zeros KPI card bottom padding so composite footer region is not Card pb + footer", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <KpiMetricCard title="Total Patients" value="1" trend="+1%" footerSecondary="vs last month" />
      </DashboardModeProvider>,
    );

    // Root KPI card class string; coss Card may emit class before or after data-slot.
    const rootMatch = html.match(
      /<div(?=[^>]*data-slot="dashboard-kpi-card")[^>]*class="([^"]*)"/,
    );
    expect(rootMatch).not.toBeNull();
    const rootClass = rootMatch![1];
    // Explicit zero bottom padding override for inherited py-(--card-spacing).
    expect(rootClass).toContain("pb-0");
    expect(rootClass).toContain("pt-0.5");
    expect(rootClass).toContain("px-0.5");
    // Footer child remains fixed 24px token height.
    expect(html).toContain('data-slot="dashboard-kpi-footer"');
    expect(html).toContain("h-6");
    expect(html).toContain("max-h-6");
    expect(html).toContain("min-h-6");
  });

  it("applies semantic destructive tone for negative trends", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <KpiMetricCard
          title="No-shows"
          value="12"
          trend="-4.2%"
          trendTone="negative"
          footerSecondary="vs last week"
        />
      </DashboardModeProvider>,
    );

    expect(html).toContain("text-destructive");
    expect(html).toContain("-4.2%");
    expect(html).toContain("vs last week");
  });

  it("disables KPI navigation in edit mode", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={true}>
        <KpiMetricCard href="/patients" title="Total Patients" value="0" trend="+1%" />
      </DashboardModeProvider>,
    );
    expect(html).not.toContain("data-dashboard-primary-link");
  });
});

describe("KpiMiniBars", () => {
  it("is presentational only", () => {
    const html = renderToStaticMarkup(<KpiMiniBars />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("bg-muted-foreground/25");
    expect(html).toContain("bg-foreground");
  });
});

describe("DashboardCardShell coss slot opt-out", () => {
  /*
   * Unlike page-kit cards, the dashboard shell deliberately replaces the coss
   * `data-slot="card"`: app/globals.css draws its shell-canvas hairline on
   * `[data-slot="dashboard-card"]`, and the shell sets its own header/panel
   * padding (fixed 36px header, 2px inset gap). The coss ancestor spacing
   * selectors must therefore NOT reach its parts.
   */
  it("keeps data-slot=dashboard-card so coss pb-4 / pt-0 never apply to its parts", () => {
    const { container } = render(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell title="Census" footer={<span>foot</span>}>
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );
    const header = container.querySelector<HTMLElement>('[data-slot="card-header"]')!;
    const panel = container.querySelector<HTMLElement>('[data-slot="card-panel"]')!;
    expect(header.parentElement?.getAttribute("data-slot")).toBe("dashboard-card");
    expect(header.matches("[data-slot=card]:has(>[data-slot=card-panel]) *")).toBe(false);
    expect(
      panel.matches("[data-slot=card]:has(>[data-slot=card-header]:not(.border-b)) *"),
    ).toBe(false);
    expect(Array.from(header.classList)).toContain("py-0");
  });
});
