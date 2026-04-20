import type { ReactNode } from "react";
import { vi } from "vite-plus/test";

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
export const useContainerWidth = () => ({ width: 1200, containerRef: { current: null } });

vi.mock("react-grid-layout", async () => {
  return {
    Responsive: MockResponsiveGridLayout,
    WidthProvider: MockWidthProvider,
    useContainerWidth: () => ({ width: 1200, containerRef: { current: null } }),
  };
});
