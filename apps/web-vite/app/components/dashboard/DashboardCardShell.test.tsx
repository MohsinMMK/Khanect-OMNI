import { readFileSync } from "node:fs";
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

/**
 * Luma-era / hand-made surface classes the coss CardFrame replaces. Checked against the
 * source we author: rendered markup also carries coss's own CardFrame classes
 * (`before:bg-muted/72`, `*:data-[slot=card]:shadow-none`), which are the point.
 */
const BESPOKE_SURFACE = [
  /\brounded-(t-|b-)?4xl\b/,
  /\bbg-muted\/(20|30|40|50)\b/,
  /\bborder-border\/\d+/,
  /\bshadow-none\b/,
  /\bfont-mono\b/,
  /\buppercase\b/,
  /\btracking-/,
  /color-mix/,
  /text-\[1[01]px\]/,
];

function expectNoBespokeSurface(file: string) {
  const source = readFileSync(new URL(file, import.meta.url), "utf8");
  for (const pattern of BESPOKE_SURFACE) {
    expect(source, `${file} ${String(pattern)}`).not.toMatch(pattern);
  }
}

function childSlots(element: Element): (string | null)[] {
  return Array.from(element.children).map(
    (child) => child.getAttribute("data-slot") ?? (child.hasAttribute("data-dashboard-primary-link") ? "link" : null),
  );
}

function renderShell(ui: React.ReactElement, isEditing = false) {
  return render(<DashboardModeProvider isEditing={isEditing}>{ui}</DashboardModeProvider>);
}

describe("DashboardCardShell (coss CardFrame)", () => {
  it("is a CardFrame: primary link, frame header, one inner Card holding a CardPanel", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Active Alerts" href="/alert-rules">
        <div>Body</div>
      </DashboardCardShell>,
    );

    const frame = container.firstElementChild!;
    expect(frame.getAttribute("data-slot")).toBe("card-frame");
    expect(frame.getAttribute("data-kind")).toBe("dashboard-card");
    expect(childSlots(frame)).toEqual(["link", "card-frame-header", "card"]);

    const header = frame.querySelector(':scope > [data-slot="card-frame-header"]')!;
    expect(header.querySelector('[data-slot="card-frame-title"]')?.textContent).toBe("Active Alerts");

    const card = frame.querySelector(':scope > [data-slot="card"]')!;
    expect(childSlots(card)).toEqual(["card-panel"]);
    expect(card.querySelector('[data-slot="card-panel"]')?.textContent).toBe("Body");

    const link = frame.querySelector("[data-dashboard-primary-link]")!;
    expect(link.getAttribute("href")).toBe("/alert-rules");
    expect(link.getAttribute("aria-label")).toBe("Open Active Alerts");
  });

  it("uses only coss surfaces: no Luma radius, washes, hairlines or mono uppercase title", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <DashboardCardShell
          title="Department Occupancy"
          description="Live bed utilization"
          href="/facilities"
          footer={<span>foot</span>}
        >
          <div>Body</div>
        </DashboardCardShell>
      </DashboardModeProvider>,
    );

    expectNoBespokeSurface("./DashboardCardShell.tsx");
    expect(html).not.toContain('data-slot="dashboard-card"');
  });

  it("keeps the stretched primary link under the content with its focus ring", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Active Alerts" href="/alert-rules" footer={<span>foot</span>}>
        <div>Body</div>
      </DashboardCardShell>,
    );
    const frame = container.firstElementChild!;
    const link = frame.querySelector<HTMLElement>("[data-dashboard-primary-link]")!;
    for (const cls of [
      "absolute",
      "inset-0",
      "z-[1]",
      "rounded-[inherit]",
      "focus-visible:ring-2",
      "focus-visible:ring-ring",
      "focus-visible:ring-offset-2",
    ]) {
      expect(link.classList, cls).toContain(cls);
    }

    // Header, inner Card and footer sit above the link but let clicks fall through to it.
    // The inner Card needs its own z-index: CardFrame clip-paths it, which makes it a
    // stacking context, so its z-[3] controls could not otherwise rise above the link.
    for (const slot of ["card-frame-header", "card", "card-frame-footer"]) {
      const part = frame.querySelector<HTMLElement>(`:scope > [data-slot="${slot}"]`)!;
      expect(part.classList, slot).toContain("z-[2]");
      expect(part.classList, slot).toContain("pointer-events-none");
      expect(part.classList, slot).toContain("relative");
    }
  });

  it("fills its react-grid-layout cell: frame h-full, inner Card and panel flex-1", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Recent Activity">
        <div>Body</div>
      </DashboardCardShell>,
    );
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.classList).toContain("h-full");
    expect(frame.classList).toContain("min-h-0");

    const card = frame.querySelector<HTMLElement>(':scope > [data-slot="card"]')!;
    expect(card.classList).toContain("flex-1");
    expect(card.classList).toContain("min-h-0");

    const panel = card.querySelector<HTMLElement>('[data-slot="card-panel"]')!;
    for (const cls of ["flex", "min-h-0", "flex-1", "flex-col", "overflow-hidden"]) {
      expect(panel.classList, cls).toContain(cls);
    }
    const header = frame.querySelector<HTMLElement>(':scope > [data-slot="card-frame-header"]')!;
    expect(header.classList).toContain("flex-none");
  });

  it("merges contentClassName onto the inner CardPanel", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Recent Activity" contentClassName="gap-2 p-3">
        <div>Body</div>
      </DashboardCardShell>,
    );
    const panel = container.querySelector<HTMLElement>('[data-slot="card-panel"]')!;
    expect(panel.classList).toContain("p-3");
    expect(panel.classList).toContain("gap-2");
    expect(panel.classList).not.toContain("p-6");
  });

  it("shows no info affordance without a description", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Recent Activity" href="/activity">
        <div>Body</div>
      </DashboardCardShell>,
    );
    expect(container.querySelector('[data-slot="dashboard-card-info"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-frame-description"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-description"]')).toBeNull();
  });

  it("puts the description behind an info tooltip in the frame header, with sr-only copy", () => {
    const description = "Live bed utilization across wards";
    const { container } = renderShell(
      <DashboardCardShell title="Department Occupancy" description={description} href="/facilities">
        <div>Body</div>
      </DashboardCardShell>,
    );

    const header = container.querySelector('[data-slot="card-frame-header"]')!;
    const info = header.querySelector<HTMLElement>('[data-slot="dashboard-card-info"]')!;
    expect(info).not.toBeNull();
    expect(info.getAttribute("aria-label")).toBe(description);
    // Above the stretched link so it stays hoverable / focusable.
    expect(info.classList).toContain("pointer-events-auto");
    expect(info.classList).toContain("z-[3]");
    // A coss ghost icon Button, not a hand-built round button.
    expect(info.tagName).toBe("BUTTON");
    expect(info.getAttribute("type")).toBe("button");
    for (const cls of ["hover:bg-accent", "border-transparent", "cursor-pointer"]) {
      expect(info.classList, cls).toContain(cls);
    }
    expect(info.classList).not.toContain("rounded-full");

    const srOnly = header.querySelector(".sr-only");
    expect(srOnly?.textContent).toBe(description);

    // No visible subtitle and no action slot in the frame header.
    expect(container.querySelector('[data-slot="card-frame-description"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-frame-action"]')).toBeNull();
    expect(container.querySelector('[data-slot="card-action"]')).toBeNull();
  });

  it("falls back to 'About <title>' for a non-string description", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Avg. Wait Time" description={<span>Average minutes</span>}>
        <div>Body</div>
      </DashboardCardShell>,
    );
    const info = container.querySelector('[data-slot="dashboard-card-info"]')!;
    expect(info.getAttribute("aria-label")).toBe("About Avg. Wait Time");
  });

  it("keeps filters inside the inner card, not in the frame header", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Inpatient Trend" description="Monthly admissions by source">
        <div data-slot="dashboard-inset-toolbar" className="justify-end">
          <button type="button">Weekly</button>
        </div>
        <div>Chart</div>
      </DashboardCardShell>,
    );

    const header = container.querySelector('[data-slot="card-frame-header"]')!;
    expect(header.textContent).toContain("Inpatient Trend");
    expect(header.textContent).not.toContain("Weekly");

    const toolbar = container.querySelector('[data-slot="dashboard-inset-toolbar"]')!;
    expect(toolbar.closest('[data-slot="card-panel"]')).not.toBeNull();
    expect(toolbar.closest('[data-slot="card"]')).not.toBeNull();
  });

  it("renders the footer as the CardFrameFooter after the inner card", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Census" footer={<span>foot</span>}>
        <div>Body</div>
      </DashboardCardShell>,
    );
    const frame = container.firstElementChild!;
    expect(childSlots(frame)).toEqual(["card-frame-header", "card", "card-frame-footer"]);
    expect(frame.querySelector('[data-slot="card-frame-footer"]')?.textContent).toBe("foot");
  });

  it("omits the footer when none is given", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Census">
        <div>Body</div>
      </DashboardCardShell>,
    );
    expect(container.querySelector('[data-slot="card-frame-footer"]')).toBeNull();
  });

  it("suppresses the primary link while the dashboard is editing", () => {
    const { container } = renderShell(
      <DashboardCardShell title="Active Alerts" href="/alert-rules">
        <div>Body</div>
      </DashboardCardShell>,
      true,
    );
    expect(container.querySelector("[data-dashboard-primary-link]")).toBeNull();
    expect(childSlots(container.firstElementChild!)).toEqual(["card-frame-header", "card"]);
  });
});

describe("KpiMetricCard (coss CardFrame)", () => {
  function renderKpi(props: Partial<React.ComponentProps<typeof KpiMetricCard>> = {}, isEditing = false) {
    return renderShell(
      <KpiMetricCard
        href="/patients"
        title="Total Patients"
        value="1,234"
        trend="+12.5%"
        trendTone="positive"
        footerPrimary="Trending up this month"
        footerSecondary="vs last month"
        {...props}
      />,
      isEditing,
    );
  }

  it("puts the label in the frame header, the value in the inner card, the trend in the footer", () => {
    const { container } = renderKpi();
    const frame = container.firstElementChild!;
    expect(frame.getAttribute("data-slot")).toBe("card-frame");
    expect(frame.getAttribute("data-kind")).toBe("dashboard-kpi-card");
    expect(childSlots(frame)).toEqual(["link", "card-frame-header", "card", "card-frame-footer"]);

    const title = frame.querySelector('[data-slot="card-frame-header"] [data-slot="card-frame-title"]');
    expect(title?.textContent).toBe("Total Patients");

    const card = frame.querySelector(':scope > [data-slot="card"]')!;
    const value = card.querySelector('[data-slot="dashboard-kpi-value"]')!;
    expect(value.textContent).toBe("1,234");
    // Mini bars sit next to the value inside the inner card.
    expect(card.querySelector('[aria-hidden="true"] .bg-foreground')).not.toBeNull();

    const footer = frame.querySelector(':scope > [data-slot="card-frame-footer"]')!;
    expect(footer.querySelector('[data-slot="dashboard-kpi-trend-icon"]')).not.toBeNull();
    expect(footer.querySelector('[data-slot="dashboard-kpi-trend-meta"]')?.textContent).toBe(
      "+12.5%vs last month",
    );
  });

  it("sets the value in Cal Sans (font-heading) with tabular numbers and no letter-spacing", () => {
    const { container } = renderKpi();
    const value = container.querySelector<HTMLElement>('[data-slot="dashboard-kpi-value"]')!;
    expect(value.classList).toContain("font-heading");
    expect(value.classList).toContain("tabular-nums");
    expect(value.className).not.toMatch(/tracking-|font-mono/);
  });

  it("uses only coss surfaces (no Luma radius, washes, hairlines, mono or uppercase)", () => {
    const html = renderToStaticMarkup(
      <DashboardModeProvider isEditing={false}>
        <KpiMetricCard href="/patients" title="Total Patients" value="1" trend="+1%" />
      </DashboardModeProvider>,
    );
    expectNoBespokeSurface("./widgets/KpiMetricCard.tsx");
    expectNoBespokeSurface("./KpiMiniBars.tsx");
    expect(html).not.toContain('data-slot="dashboard-kpi-card"');
  });

  it("keeps the stretched link below the header, inner card and footer", () => {
    const { container } = renderKpi();
    const frame = container.firstElementChild!;
    const link = frame.querySelector<HTMLElement>("[data-dashboard-primary-link]")!;
    expect(link.getAttribute("href")).toBe("/patients");
    expect(link.getAttribute("aria-label")).toBe(
      "Open Total Patients. Trending up this month. vs last month",
    );
    expect(link.classList).toContain("z-[1]");
    expect(link.classList).toContain("focus-visible:ring-2");
    for (const slot of ["card-frame-header", "card", "card-frame-footer"]) {
      const part = frame.querySelector<HTMLElement>(`:scope > [data-slot="${slot}"]`)!;
      expect(part.classList, slot).toContain("z-[2]");
      expect(part.classList, slot).toContain("pointer-events-none");
    }
  });

  it("fills its grid cell", () => {
    const { container } = renderKpi();
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.classList).toContain("h-full");
    expect(frame.classList).toContain("min-h-0");
    const card = frame.querySelector<HTMLElement>(':scope > [data-slot="card"]')!;
    expect(card.classList).toContain("flex-1");
    expect(card.classList).toContain("min-h-0");
  });

  it("places the direction icon before the trend meta, with long prose kept accessible", () => {
    const html = renderToStaticMarkup(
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
    const iconIdx = html.indexOf('data-slot="dashboard-kpi-trend-icon"');
    const metaIdx = html.indexOf('data-slot="dashboard-kpi-trend-meta"');
    expect(iconIdx).toBeGreaterThan(-1);
    expect(metaIdx).toBeGreaterThan(iconIdx);
    // Long secondary copy falls back to the short period in the footer...
    expect(html).toContain(">vs last month<");
    // ...and stays available to assistive tech.
    expect(html).toContain("Very long verbose status that must not expand footer");
    expect(html).toContain("sr-only");
    expect(html).toContain("truncate");
  });

  it("applies the destructive tone for negative trends", () => {
    const { container } = renderKpi({
      title: "No-shows",
      value: "12",
      trend: "-4.2%",
      trendTone: "negative",
      footerPrimary: undefined,
      footerSecondary: "vs last week",
    });
    const meta = container.querySelector<HTMLElement>('[data-slot="dashboard-kpi-trend-meta"]')!;
    expect(meta.classList).toContain("text-destructive");
    expect(meta.textContent).toBe("-4.2%vs last week");
    const icon = container.querySelector<HTMLElement>('[data-slot="dashboard-kpi-trend-icon"]')!;
    expect(icon.classList).toContain("text-destructive");
  });

  it("disables KPI navigation in edit mode", () => {
    const { container } = renderKpi({}, true);
    expect(container.querySelector("[data-dashboard-primary-link]")).toBeNull();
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
