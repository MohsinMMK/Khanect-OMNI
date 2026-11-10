import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import type {
  BedOccupancyForecast,
  RevenueLeakageReport,
  VoiceEscalationMetrics,
} from "@khanect/data-layer";
import { BedOccupancyForecastPanel } from "./BedOccupancyForecast";
import { RevenueLeakagePanel } from "./RevenueLeakagePanel";
import { VoiceEscalationMetricsPanel } from "./VoiceEscalationMetrics";

const forecast = {
  historical: Array.from({ length: 7 }, (_, i) => ({
    date: `2026-11-0${i + 1}`,
    occupancy_rate: 0.7,
  })),
  forecast: Array.from({ length: 7 }, (_, i) => ({
    date: `2026-11-1${i}`,
    predicted_rate: 0.8,
    lower_bound: 0.7,
    upper_bound: 0.9,
  })),
  accuracy_score: 0.91,
} as unknown as BedOccupancyForecast;

function leakage(overrides: Partial<RevenueLeakageReport> = {}) {
  return {
    generated_at: "2026-11-10T00:00:00Z",
    tenant_id: "t-1",
    period_start: "2026-11-03",
    period_end: "2026-11-10",
    total_patterns: 2,
    total_at_risk: 1250000,
    patterns: [
      {
        id: "p-1",
        pattern_type: "unbilled",
        severity: "critical",
        title: "Unbilled procedures",
        description: "Procedures without invoices",
        amount_at_risk: 1000000,
        count: 3,
        detected_at: "2026-11-09T00:00:00Z",
      },
      {
        id: "p-2",
        pattern_type: "discount",
        severity: "warning",
        title: "Excess discounts",
        description: "Discounts above policy",
        amount_at_risk: 250000,
        count: 1,
        detected_at: "2026-11-09T00:00:00Z",
      },
    ],
    patterns_by_type: {},
    ...overrides,
  } as RevenueLeakageReport;
}

const voice = {
  generated_at: "2026-11-10T00:00:00Z",
  tenant_id: "t-1",
  period_start: "2026-11-03",
  period_end: "2026-11-10",
  total_escalations: 12,
  avg_time_to_escalation_sec: 90,
  escalation_rate: 0.05,
  p0_cases_resolved: 10,
  p0_cases_open: 2,
  trend_vs_last_period: 4.5,
} as VoiceEscalationMetrics;

describe("BedOccupancyForecastPanel", () => {
  it("puts the accuracy Badge in the coss CardAction and the summary in a Frame panel", () => {
    render(<BedOccupancyForecastPanel data={forecast} />);

    expect(screen.getByText("Accuracy: 91%").closest('[data-slot="card-action"]')).not.toBeNull();
    const summary = screen.getByText("7-Day Avg Forecast").closest('[data-slot="frame-panel"]');
    expect(summary).not.toBeNull();
    expect(within(summary as HTMLElement).getByText("80.0%")).toBeInTheDocument();
  });
});

describe("RevenueLeakagePanel", () => {
  it("shows the amount at risk in a coss error Alert and patterns in Frame panels", () => {
    render(<RevenueLeakagePanel data={leakage()} />);

    const atRisk = screen.getByText("Total at Risk").closest('[data-slot="alert"]');
    expect(atRisk).not.toBeNull();
    expect(atRisk!.className).toMatch(/border-destructive/);
    expect(atRisk).toHaveTextContent("₹12,500.00");

    expect(screen.getByText("Unbilled procedures").closest('[data-slot="frame-panel"]')).not.toBeNull();
  });

  it("keeps red only on critical severity (stock Badge variants)", () => {
    render(<RevenueLeakagePanel data={leakage()} />);

    const critical = screen.getByText("Critical");
    expect(critical).toHaveAttribute("data-slot", "badge");
    expect(critical).toHaveClass("text-destructive-foreground");

    const warning = screen.getByText("Warning");
    expect(warning).toHaveClass("bg-secondary");
    expect(warning.className).not.toMatch(/destructive|bg-muted/);
  });

  it("shows no patterns in coss Empty", () => {
    render(<RevenueLeakagePanel data={leakage({ total_at_risk: 0, total_patterns: 0, patterns: [] })} />);

    expect(screen.getByText("No revenue leakage detected").closest('[data-slot="empty"]')).not.toBeNull();
    expect(screen.queryByText("Total at Risk")).not.toBeInTheDocument();
  });
});

describe("VoiceEscalationMetricsPanel", () => {
  it("groups the metrics in coss Frame panels and keeps a rising trend red", () => {
    render(<VoiceEscalationMetricsPanel data={voice} />);

    for (const label of ["Avg Time to Escalation", "Total", "Rate"]) {
      expect(screen.getByText(label).closest('[data-slot="frame-panel"]')).not.toBeNull();
    }
    expect(screen.getByText("2m")).toBeInTheDocument();
    expect(screen.getByText("+4.5% vs last week")).toHaveClass("text-destructive");
  });
});
