import { Link } from "@tanstack/react-router";
import { cn } from "@khanect/ui";
import type { FileRouteTypes } from "../../routeTree.gen";

type AppTo = FileRouteTypes["to"];

/**
 * Accessible primary card hit-target using TanStack Router client navigation.
 */
export function DashboardPrimaryLink({
  href,
  "aria-label": ariaLabel,
  className,
}: {
  href: string;
  "aria-label": string;
  className?: string;
}) {
  return (
    <Link
      to={href as AppTo}
      data-dashboard-primary-link
      aria-label={ariaLabel}
      className={cn(className)}
    />
  );
}
