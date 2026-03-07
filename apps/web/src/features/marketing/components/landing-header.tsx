import Link from "next/link";

import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

const NAVIGATION_LINKS = [
  { href: "#platform", label: "Platform" },
  { href: "#workflows", label: "Workflows" },
  { href: "#security", label: "Security" },
] as const;

const NAVIGATION_LINK_CLASS_NAME =
  "inline-flex min-h-11 items-center rounded-md px-2 transition-colors hover:text-foreground";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-sm font-semibold tracking-tight text-foreground"
        >
          Khanect Omni Health
        </Link>

        <nav
          aria-label="Primary"
          className="flex w-full flex-wrap items-center gap-3 text-sm text-muted-foreground md:w-auto"
        >
          {NAVIGATION_LINKS.map((navigationLink) => (
            <Link
              key={navigationLink.href}
              href={navigationLink.href}
              className={NAVIGATION_LINK_CLASS_NAME}
            >
              {navigationLink.label}
            </Link>
          ))}
          <Link href="/login" className={NAVIGATION_LINK_CLASS_NAME}>
            Sign in
          </Link>
          <Link
            href="#contact-sales"
            className={cn(buttonVariants({ variant: "outline" }), "min-h-11")}
          >
            Contact sales
          </Link>
        </nav>
      </div>
    </header>
  );
}
