import type { ReactNode } from "react";
import { cn } from "@khanect/ui";

/**
 * Marketing typography and layout, set once per the Cal Sans typography guide:
 * Bold headings at 64/40/32/24 px, body at 20/16/14 px with 150% line height, no letter-spacing.
 * The website pages and the auth layout compose these instead of repeating size classes.
 */

const HEADING_SIZE = {
  1: "text-[2.5rem] md:text-[4rem]",
  2: "text-[2rem] md:text-[2.5rem]",
  3: "text-2xl",
} as const;

const HEADING_TAG = { 1: "h1", 2: "h2", 3: "h3" } as const;

export function MarketingHeading({
  level,
  as,
  className,
  children,
}: {
  level: 1 | 2 | 3;
  /** Render a different tag at the same size, e.g. an h2 styled as level 3. */
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  children: ReactNode;
}) {
  const Tag = as ?? HEADING_TAG[level];
  return (
    // The size goes before `leading-tight`: tailwind-merge drops a line height that precedes a font size.
    <Tag
      className={cn("font-bold text-foreground", HEADING_SIZE[level], "leading-tight", className)}
    >
      {children}
    </Tag>
  );
}

const TEXT_SIZE = {
  lead: "text-xl/normal",
  body: "text-base/normal",
  small: "text-sm/normal",
} as const;

export function MarketingText({
  size = "body",
  tone = "muted",
  className,
  children,
}: {
  size?: keyof typeof TEXT_SIZE;
  tone?: "default" | "muted";
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        TEXT_SIZE[size],
        tone === "muted" ? "text-muted-foreground" : "text-foreground",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** The small label above a heading. Sentence case, no tracking. */
export function MarketingEyebrow({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <p className={cn("font-medium text-muted-foreground text-sm/normal", className)}>{children}</p>
  );
}

/** One width and padding for every website section; `muted` sets the section on `bg-muted`. */
export function MarketingSection({
  muted = false,
  className,
  innerClassName,
  children,
  ...props
}: {
  muted?: boolean;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
  "aria-labelledby"?: string;
}) {
  return (
    <section
      className={cn("px-4 py-16 sm:px-6 lg:px-8 lg:py-24", muted && "bg-muted", className)}
      {...props}
    >
      <div className={cn("mx-auto max-w-7xl", innerClassName)}>{children}</div>
    </section>
  );
}
