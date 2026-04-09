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
      <div data-slot="bar-chart">
        {children}
        <div>
          {data.map((entry) => (
            <div key={`${entry.month}-${entry.value}`}>
              <span>{entry.month}</span>
              <span>{entry.value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    Bar: ({ children }: { children?: ReactNode }) => <div data-slot="bar">{children}</div>,
    AreaChart: ({ children }: { children?: ReactNode }) => (
      <div data-slot="area-chart">{children}</div>
    ),
    Area: () => null,
    Cell: () => null,
    LabelList: () => null,
    Tooltip: ({ content }: { content?: ReactNode }) => <div data-slot="tooltip">{content}</div>,
    Legend: () => null,
  };
}
