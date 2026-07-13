import type { ReactNode } from "react";
import { vi } from "vite-plus/test";

function MockResponsiveGridLayout({
  children,
  className,
  rowHeight,
}: {
  children: ReactNode;
  className?: string;
  rowHeight?: number;
}) {
  return (
    <div data-testid="react-grid-layout" className={className} data-row-height={rowHeight}>
      {children}
    </div>
  );
}

function MockWidthProvider(Component: typeof MockResponsiveGridLayout) {
  return Component;
}

export const Responsive = MockResponsiveGridLayout;
export const WidthProvider = MockWidthProvider;
export const useContainerWidth = () => ({
  width: 1200,
  containerRef: { current: null },
  mounted: true,
  measureWidth: vi.fn(),
});

vi.mock("react-grid-layout", async () => {
  return {
    Responsive: MockResponsiveGridLayout,
    WidthProvider: MockWidthProvider,
    useContainerWidth: () => ({
      width: 1200,
      containerRef: { current: null },
      mounted: true,
      measureWidth: vi.fn(),
    }),
  };
});
