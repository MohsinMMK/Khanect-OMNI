import type { EventColor } from "./calendar-types";

/* patched (scripts/kloq/patch-kloq.mjs): the keys the app never uses render neutral */
const NEUTRAL = {
  tint: "bg-muted hover:bg-accent",
  bar: "bg-muted-foreground",
  text: "text-muted-foreground",
  ink: "[--kloq-event-ink:var(--muted-foreground)]",
  solid: "var(--muted-foreground)",
  ring: "ring-ring/70",
};

/**
 * Event tint palette. `ink` sets `--kloq-event-ink`, which {@link EVENT_TEXT_CSS} mixes against;
 * the classes are literal because Tailwind's scanner cannot see template literals.
 */
export const EVENT_COLORS: Record<
  EventColor,
  {
    tint: string;
    bar: string;
    /** @deprecated unused by the built-in blocks; no contrast guarantee */
    text: string;
    ink: string;
    solid: string;
    ring: string;
  }
> = {
  /* patched (scripts/kloq/patch-kloq.mjs): coss tokens only — primary for events, destructive for red */
  blue: {
    tint: "bg-primary/8 hover:bg-primary/12 dark:bg-primary/14 dark:hover:bg-primary/20",
    bar: "bg-primary",
    text: "text-foreground",
    ink: "[--kloq-event-ink:var(--foreground)]",
    solid: "var(--primary)",
    ring: "ring-primary/70",
  },
  violet: NEUTRAL,
  emerald: NEUTRAL,
  amber: NEUTRAL,
  rose: {
    tint: "bg-destructive/10 hover:bg-destructive/14 dark:bg-destructive/16 dark:hover:bg-destructive/22",
    bar: "bg-destructive",
    text: "text-destructive-foreground",
    ink: "[--kloq-event-ink:var(--destructive-foreground)]",
    solid: "var(--destructive)",
    ring: "ring-destructive/70",
  },
};

export const EVENT_COLOR_KEYS = Object.keys(EVENT_COLORS) as EventColor[];

/** Ramp steps the `ink` classes must use, per scheme. */
export const EVENT_INK_STEPS = { light: 950, dark: 100 } as const;

/** Share of the ink in the title colour; the rest is `--foreground`. */
export const EVENT_INK_MIX = 0.7;
/** Share of the title colour kept in the time line; 0.9 is as far as it fades before the worst pairing misses AA. */
export const EVENT_TIME_KEEP = 0.9;

/** The event title's colour. */
export const EVENT_TEXT_CSS = `color-mix(in oklab, var(--kloq-event-ink) ${Math.round(
  EVENT_INK_MIX * 100,
)}%, var(--foreground))`;

/** The time line — the same hue, one step quieter. */
export const EVENT_TIME_CSS = `color-mix(in oklab, ${EVENT_TEXT_CSS} ${Math.round(
  EVENT_TIME_KEEP * 100,
)}%, var(--background))`;

/** One `bg-<ramp>/<alpha>` layer. */
interface TintLayer {
  /** e.g. `blue-500` */
  ramp: string;
  /** 0–1 */
  alpha: number;
}

interface TintSpec {
  rest: TintLayer;
  hover: TintLayer;
}

const TINT_RE = /^(dark:)?(hover:)?bg-([a-z]+-\d+)\/(\d+)$/;
const INK_RE = /^(dark:)?\[--kloq-event-ink:var\(--color-([a-z]+-\d+)\)\]$/;

/** Read the tint back out of the Tailwind class string, so the contrast test scores what is painted. */
export function parseTint(className: string): Record<"light" | "dark", TintSpec> {
  const out: Record<string, Partial<TintSpec>> = { light: {}, dark: {} };
  for (const token of className.split(/\s+/).filter(Boolean)) {
    const m = TINT_RE.exec(token);
    if (!m) continue;
    const [, dark, hover, ramp, alpha] = m;
    out[dark ? "dark" : "light"][hover ? "hover" : "rest"] = {
      ramp,
      alpha: Number(alpha) / 100,
    };
  }
  for (const scheme of ["light", "dark"] as const) {
    if (!out[scheme].rest) throw new Error(`tint: no rest layer for ${scheme} in "${className}"`);
    out[scheme].hover ??= out[scheme].rest;
  }
  return out as Record<"light" | "dark", TintSpec>;
}

/** Which ramp step each scheme's `ink` class resolves to. */
export function parseInk(className: string): Record<"light" | "dark", string> {
  const out: Partial<Record<"light" | "dark", string>> = {};
  for (const token of className.split(/\s+/).filter(Boolean)) {
    const m = INK_RE.exec(token);
    if (!m) continue;
    out[m[1] ? "dark" : "light"] = m[2];
  }
  if (!out.light || !out.dark) throw new Error(`ink: missing a scheme in "${className}"`);
  return out as Record<"light" | "dark", string>;
}
