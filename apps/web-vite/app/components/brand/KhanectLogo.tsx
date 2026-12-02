import { Link } from "@tanstack/react-router";
import { cn } from "@khanect/ui";

/**
 * The Khanect mark ("K") and wordmark, linking home. One logo for the website nav,
 * the website footer and the auth layout, drawn in coss tokens only.
 */
export function KhanectLogo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      aria-label="Khanect home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-md bg-primary font-bold text-primary-foreground text-sm"
      >
        K
      </span>
      <span className="font-bold text-base">Khanect</span>
    </Link>
  );
}
