import type * as React from "react";
import { cn } from "@khanect/ui/lib/utils";

/** Grow to fill the shell content area (parent must be a flex column). */
export const shellContentFillClass = "flex-1 min-h-0";

/** Fallback when the shell outlet is not flex-sized (TopNav h-14 + shell p-4). */
export const shellContentMinHeightClass = "min-h-[calc(100dvh-5.5rem)]";

interface PageSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
}

export function PageSurface({ children, className, ...props }: PageSurfaceProps) {
  return (
    <div className={cn("flex min-h-0 min-w-0 flex-col gap-6", className)} {...props}>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
      {...props}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </header>
  );
}
