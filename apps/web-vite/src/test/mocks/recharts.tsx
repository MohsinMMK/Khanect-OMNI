import type { ReactNode } from "react";

export function createRechartsMock() {
  return {
    ResponsiveContainer: ({ children }: { children: ReactNode }) => (
      <div data-slot="responsive-container">{children}</div>
    ),
    CartesianGrid: () => null,
    XAxis: () => null,
    YAxis: () => null,
    LineChart: ({ children }: { children?: ReactNode }) => (
      <div data-slot="line-chart">{children}</div>
    ),
    Line: () => null,
    BarChart: ({
      children,
      data = [],
    }: {
      children?: ReactNode;
      data?: Array<{ month?: string; value?: number }>;
    }) => (
      <svg data-slot="bar-chart">
        {children}
        <g>
          {data.map((entry, i) => (
            <text key={`bar-${i}`}>
              <tspan>{entry.month}</tspan>
              <tspan>{entry.value}</tspan>
            </text>
          ))}
        </g>
      </svg>
    ),
    Bar: ({ children }: { children?: ReactNode }) => <div data-slot="bar">{children}</div>,
    AreaChart: ({ children }: { children?: ReactNode }) => (
      <svg data-slot="area-chart">{children}</svg>
    ),
    Area: () => null,
    Cell: () => null,
    LabelList: () => null,
    Tooltip: ({ content }: { content?: ReactNode }) => <div data-slot="tooltip">{content}</div>,
    Legend: () => null,
  };
}
