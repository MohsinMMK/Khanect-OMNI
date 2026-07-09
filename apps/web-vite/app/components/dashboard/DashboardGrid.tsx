import { useCallback, useMemo, useRef, useState } from "react";
import type { Layout } from "react-grid-layout";
import { Responsive, useContainerWidth } from "react-grid-layout";
import "react-grid-layout/css/styles.css";

import { cn } from "@khanect/ui";
import type { DashboardLayoutValue } from "@khanect/data-layer";
import { useReducedMotion } from "../../lib/a11y/useReducedMotion";
import { DashboardGridItem } from "./DashboardGridItem";
import { WIDGET_MAP } from "./widgets/registry";

/** KPI widgets use official dashboard-01 SectionCards surface treatment. */
const KPI_WIDGET_IDS = new Set([
  "patient-count",
  "staff-count",
  "appointments-today",
  "bed-availability",
]);

interface DashboardGridProps {
  layout: DashboardLayoutValue;
  isEditing: boolean;
  onLayoutChange: (value: DashboardLayoutValue) => void;
  widgetProps: Record<string, unknown>;
}

export function DashboardGrid({
  layout,
  isEditing,
  onLayoutChange,
  widgetProps,
}: DashboardGridProps) {
  const reducedMotion = useReducedMotion();
  const { width, containerRef } = useContainerWidth();
  const [liveMessage, setLiveMessage] = useState<string>("");
  const timeoutRef = useRef<number | null>(null);
  const [lastUpdated] = useState<Date>(() => new Date());

  const layouts = useMemo(() => {
    return {
      lg: layout.layouts.lg,
      md: layout.layouts.md ?? layout.layouts.lg,
      sm: layout.layouts.sm ?? layout.layouts.lg,
    };
  }, [layout.layouts]);

  const marginY = 16;

  // Taller rows so official SectionCards (description + value + footer) fit cleanly.
  const rowHeight = useMemo(() => {
    if (width < 768) return 176;
    if (width < 1024) return 184;
    return 196;
  }, [width]);

  const visibleWidgets = layout.visibleWidgets;

  const announce = useCallback((message: string) => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    setLiveMessage(message);
    timeoutRef.current = window.setTimeout(() => {
      setLiveMessage("");
    }, 1000);
  }, []);

  const handleLayoutChange = useCallback(
    (currentLayout: Layout, allLayouts: Partial<Record<string, Layout>>) => {
      const next: DashboardLayoutValue = {
        ...layout,
        layouts: {
          lg: allLayouts.lg as DashboardLayoutValue["layouts"]["lg"],
          md: allLayouts.md as DashboardLayoutValue["layouts"]["md"],
          sm: allLayouts.sm as DashboardLayoutValue["layouts"]["sm"],
        },
      };
      onLayoutChange(next);

      const lgLayout = layouts.lg;
      const moved = currentLayout.find((item) => {
        const original = lgLayout.find((l) => l.i === item.i);
        return original && (original.x !== item.x || original.y !== item.y);
      });
      if (moved) {
        const def = WIDGET_MAP.get(moved.i);
        announce(`${def?.title ?? moved.i} moved to row ${moved.y + 1}, column ${moved.x + 1}`);
      }
    },
    [layout, layouts, onLayoutChange, announce],
  );

  const handleRemove = useCallback(
    (widgetId: string) => {
      const def = WIDGET_MAP.get(widgetId);
      const nextVisible = visibleWidgets.filter((id) => id !== widgetId);
      const nextLayouts: DashboardLayoutValue["layouts"] = {
        lg: layout.layouts.lg.filter((item) => item.i !== widgetId),
        md: layout.layouts.md?.filter((item) => item.i !== widgetId),
        sm: layout.layouts.sm?.filter((item) => item.i !== widgetId),
      };
      onLayoutChange({
        ...layout,
        layouts: nextLayouts,
        visibleWidgets: nextVisible,
      });
      announce(`${def?.title ?? widgetId} removed`);
    },
    [layout, visibleWidgets, onLayoutChange, announce],
  );

  const handleNudge = useCallback(
    (widgetId: string, direction: "up" | "down" | "left" | "right") => {
      const updateItems = (items: DashboardLayoutValue["layouts"]["lg"]) => {
        return items.map((item) => {
          if (item.i !== widgetId) return item;
          const dx = direction === "left" ? -1 : direction === "right" ? 1 : 0;
          const dy = direction === "up" ? -1 : direction === "down" ? 1 : 0;
          return { ...item, x: Math.max(0, item.x + dx), y: Math.max(0, item.y + dy) };
        });
      };

      const next: DashboardLayoutValue = {
        ...layout,
        layouts: {
          lg: updateItems(layout.layouts.lg),
          md: layout.layouts.md ? updateItems(layout.layouts.md) : undefined,
          sm: layout.layouts.sm ? updateItems(layout.layouts.sm) : undefined,
        },
      };
      onLayoutChange(next);
    },
    [layout, onLayoutChange],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-2 pr-1" data-dashboard-grid-scroll>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveMessage}
      </div>
      <div ref={containerRef} className="min-h-0 flex-1">
        <Responsive
          className={cn("layout", reducedMotion && "rgl-no-animate")}
          width={width}
          layouts={layouts}
          breakpoints={{ lg: 1024, md: 768, sm: 0 }}
          cols={{ lg: 4, md: 2, sm: 1 }}
          rowHeight={rowHeight}
          margin={[16, marginY]}
          containerPadding={[0, 0]}
          dragConfig={{ enabled: isEditing, handle: ".drag-handle" }}
          resizeConfig={{ enabled: isEditing, handles: ["se"] }}
          onLayoutChange={handleLayoutChange}
        >
          {visibleWidgets.map((widgetId) => {
            const def = WIDGET_MAP.get(widgetId);
            if (!def) return null;
            const Widget = def.component;
            const props = widgetProps[widgetId] ?? {};
            const isKpi = KPI_WIDGET_IDS.has(widgetId);
            return (
              <div key={widgetId}>
                <DashboardGridItem
                  title={def.title}
                  isEditing={isEditing}
                  onRemove={() => handleRemove(widgetId)}
                  onNudge={(dir) => handleNudge(widgetId, dir)}
                  lastUpdated={lastUpdated}
                  variant={isKpi ? "kpi" : "default"}
                >
                  <Widget {...props} />
                </DashboardGridItem>
              </div>
            );
          })}
        </Responsive>
      </div>
    </div>
  );
}
