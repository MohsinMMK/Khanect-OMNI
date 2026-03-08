import type { ReactNode } from "react";

import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { ResponsiveChartContainer } from "./responsive-chart-container";

const responsiveContainerSpy = vi.fn<
  (props: {
    children?: ReactNode;
    width?: string | number;
    height?: string | number;
    minWidth?: string | number;
    minHeight?: string | number;
  }) => ReactNode
>();

vi.mock("recharts", () => ({
  ResponsiveContainer: (props: {
    children?: ReactNode;
    width?: string | number;
    height?: string | number;
    minWidth?: string | number;
    minHeight?: string | number;
  }) => {
    responsiveContainerSpy(props);
    return <div data-testid="responsive-container">{props.children}</div>;
  },
}));

describe("ResponsiveChartContainer", () => {
  it("renders ResponsiveContainer with stable minimum dimensions", () => {
    render(
      <ResponsiveChartContainer>
        <div>Chart</div>
      </ResponsiveChartContainer>,
    );

    expect(responsiveContainerSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 1,
      }),
    );
  });

  it("does not render ResponsiveContainer during server render", () => {
    const markup = renderToString(
      <ResponsiveChartContainer>
        <div>Chart</div>
      </ResponsiveChartContainer>,
    );

    expect(markup).not.toContain("responsive-container");
  });
});
