import type { ReactNode } from "react";
import { vi } from "vitest";

function MockResponsiveGridLayout({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-testid="react-grid-layout" className={className}>
      {children}
    </div>
  );
}

function MockWidthProvider(Component: typeof MockResponsiveGridLayout) {
  return Component;
}

export const Responsive = MockResponsiveGridLayout;
export const WidthProvider = MockWidthProvider;

vi.mock("react-grid-layout", async () => {
  return {
    Responsive: MockResponsiveGridLayout,
    WidthProvider: MockWidthProvider,
  };
});
