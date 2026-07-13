import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  cn,
} from "@khanect/ui";

import type { HugeiconsCompatibilityIcon } from "@/components/icons/hugeicons";
import { dashboardControlClass } from "./DashboardCardShell";

type DashboardEmptyStateProps = {
  title: string;
  description?: string;
  icon?: HugeiconsCompatibilityIcon;
  compact?: boolean;
  className?: string;
};

/** Compact dashboard composition of stock shadcn Empty. */
export function DashboardEmptyState({
  title,
  description,
  icon: Icon,
  compact = false,
  className,
}: DashboardEmptyStateProps) {
  return (
    <Empty
      className={cn(
        dashboardControlClass,
        "min-h-0 border-0",
        compact ? "gap-1 p-1" : "gap-2 p-3",
        className,
      )}
    >
      {!compact && Icon ? (
        <EmptyMedia variant="icon" className="mb-0 size-8 rounded-lg">
          <Icon aria-hidden="true" />
        </EmptyMedia>
      ) : null}
      <EmptyHeader className={cn("gap-0.5", compact && "max-w-none")}>
        <EmptyTitle className={cn("font-medium", compact ? "text-xs" : "text-sm")}>
          {title}
        </EmptyTitle>
        {!compact && description ? (
          <EmptyDescription className="text-xs/relaxed">{description}</EmptyDescription>
        ) : null}
      </EmptyHeader>
    </Empty>
  );
}
