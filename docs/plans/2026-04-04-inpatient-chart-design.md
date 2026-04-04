# Inpatient Chart Design

**Date:** 2026-04-04

**Goal:** Replace the admin dashboard's existing patient overview chart with a single inpatient-focused bar chart that visually approximates the provided reference image.

## Context

The current dashboard route renders a standard Recharts comparison chart with total and hospitalized bars. The requested change is visual, not data-model driven: keep the existing dashboard context, remove the old chart from the admin dashboard page, and replace it with a custom-styled inpatient chart card that looks closer to the supplied reference.

## Chosen Design

- Keep the chart on the admin dashboard page in the same high-level card slot.
- Narrow the chart to one series: inpatient counts only.
- Extract the chart into its own dashboard component so the UI can be tested independently of route-level data fetching.
- Use Recharts for the bars and axis, but add custom SVG label pills, striped fills, and rounded bars to approximate the reference.
- Keep the existing route data series rather than switching to the screenshot's hardcoded `K` values.
- Add a prominent summary metric and supporting caption inside the card.

## Acceptance Criteria

- The admin dashboard no longer renders the old two-series patient overview chart.
- The page shows a single inpatient chart card with a large positive summary metric.
- Bars use rounded styling and mixed dark/blue/light fills inspired by the reference image.
- Value pills render above each bar.
- A component-level test covers the main visible content for the new chart.
