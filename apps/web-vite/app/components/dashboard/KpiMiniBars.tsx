import { cn } from "@khanect/ui";

/** Decorative motif only — no data, chart, or tooltips. */
const BAR_PATTERN = [0.4, 0.55, 0.7, 1, 0.6, 0.45] as const;

export function KpiMiniBars({
  activeIndex = 3,
  className,
}: {
  /** Which bar is “active” (foreground); others muted. */
  activeIndex?: number;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-7 items-end gap-px", className)}
    >
      {BAR_PATTERN.map((height, index) => (
        <span
          key={index}
          className={cn(
            "w-0.5 rounded-[1px] sm:w-1",
            index === activeIndex ? "bg-foreground" : "bg-muted-foreground/25",
          )}
          style={{ height: `${Math.round(height * 100)}%` }}
        />
      ))}
    </div>
  );
}
