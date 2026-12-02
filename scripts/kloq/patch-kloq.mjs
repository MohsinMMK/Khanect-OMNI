#!/usr/bin/env node
/**
 * Recorded patches for the vendored kloq calendar (coss.com/kloq, MIT).
 *
 * kloq is installed with `pnpm --dir apps/web-vite exec shadcn add @kloq/kloq` into
 * `apps/web-vite/app/components/kloq/` and is otherwise never hand-edited. Run this after every
 * install or update:
 *
 *   node scripts/kloq/patch-kloq.mjs
 *
 * Each patch finds an exact anchor and fails loudly when it cannot, so a kloq update that moves the
 * code shows up here instead of silently dropping a patch. Re-running is a no-op.
 * `apps/web-vite/app/test/kloq-vendor.test.ts` checks the patched result. Plan: Stage 6.
 *
 * 1. No `watchSystemScheme()`: it toggles `dark` on <html> when the OS scheme changes, fighting the
 *    app's own theme.
 * 2. kloq.css inherits the coss tokens: no global `--radius-*` redefinition, no coss tokens
 *    redefined on `[data-kloq-root]`, none of kloq's named themes (or their hex colours).
 * 3. Event colours use the coss tokens: blue → primary, rose → destructive (red, cancelled only),
 *    the other keys → muted.
 * 4. The three unused declarations the app's `noUnusedLocals` rejects.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const KLOQ_DIR = path.join(ROOT, "apps/web-vite/app/components/kloq");

/** Replace `from` with `to` once; `done` recognises an already-patched file. */
function replaceOnce(text, from, to, { file, done }) {
  if (done(text)) return text;
  const at = text.indexOf(from);
  if (at === -1) throw new Error(`patch-kloq: anchor not found in ${file}:\n${from.slice(0, 160)}`);
  if (text.indexOf(from, at + from.length) !== -1) throw new Error(`patch-kloq: anchor not unique in ${file}`);
  return text.slice(0, at) + to + text.slice(at + from.length);
}

/** Replace the body of the first top-level CSS rule whose selector line is exactly `selector`. */
function replaceRuleBody(css, selector, body, { file }) {
  const head = `\n${selector} {\n`;
  const at = css.indexOf(head);
  if (at === -1) throw new Error(`patch-kloq: rule "${selector}" not found in ${file}`);
  let depth = 0;
  for (let i = at + head.length - 2; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(0, at + head.length) + body + css.slice(i);
  }
  throw new Error(`patch-kloq: unbalanced rule "${selector}" in ${file}`);
}

const KLOQ_ROOT_LIGHT = `  /* patched (scripts/kloq/patch-kloq.mjs): the coss tokens come from the app; only kloq's own variables live here */
  --radius-xs: calc(var(--radius) - 6px);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --radius-2xl: calc(var(--radius) + 8px);
  --radius-3xl: calc(var(--radius) + 12px);
  --radius-4xl: calc(var(--radius) + 16px);
  --shadow-color: var(--color-black);
  --shadow-xs: 0 1px 2px 0 --alpha(var(--shadow-color) / 5%);
  --shadow-sm: 0 1px 3px 0 --alpha(var(--shadow-color) / 5%), 0 1px 2px -1px --alpha(var(--shadow-color) / 5%);
  --shadow-md: 0 4px 6px -1px --alpha(var(--shadow-color) / 5%), 0 2px 4px -2px --alpha(var(--shadow-color) / 5%);
  --shadow-lg: 0 10px 15px -3px --alpha(var(--shadow-color) / 5%), 0 4px 6px -4px --alpha(var(--shadow-color) / 5%);
  --shadow-xl: 0 20px 25px -5px --alpha(var(--shadow-color) / 5%), 0 8px 10px -6px --alpha(var(--shadow-color) / 5%);
  --brand: var(--primary);
  --brand-foreground: var(--primary);
  --scrim: --alpha(var(--color-black) / 32%);
  --scrim-subtle: --alpha(var(--color-black) / 12%);
  --overlay-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --overlay-enter: 150ms;
  --overlay-exit: 100ms;
  --kloq-now: var(--primary);
  --kloq-draft: var(--primary);
  --kloq-draft-ink: var(--foreground);
`;

const KLOQ_ROOT_DARK = `  color-scheme: dark;
  /* patched (scripts/kloq/patch-kloq.mjs): the coss dark tokens come from the app's .dark */
  --scrim-subtle: var(--scrim);
`;

const EVENT_COLORS_TOKENS = `> = {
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
};`;

const NEUTRAL_DECL = `/* patched (scripts/kloq/patch-kloq.mjs): the keys the app never uses render neutral */
const NEUTRAL = {
  tint: "bg-muted hover:bg-accent",
  bar: "bg-muted-foreground",
  text: "text-muted-foreground",
  ink: "[--kloq-event-ink:var(--muted-foreground)]",
  solid: "var(--muted-foreground)",
  ring: "ring-ring/70",
};

/**
 * Event tint palette.`;

export function patchKloq(dir = KLOQ_DIR) {
  const changed = [];
  const edit = (rel, fn) => {
    const file = path.join(dir, rel);
    // Anchors use "\n"; a Windows checkout (core.autocrlf) may hand back "\r\n".
    const raw = fs.readFileSync(file, "utf8");
    const crlf = raw.includes("\r\n");
    const before = crlf ? raw.replace(/\r\n/g, "\n") : raw;
    const after = fn(before, rel);
    if (after !== before) {
      fs.writeFileSync(file, crlf ? after.replace(/\n/g, "\r\n") : after);
      changed.push(rel);
    }
  };

  // 1. No OS-scheme watcher.
  edit("calendar/calendar-app.tsx", (text, file) => {
    const done = (t) => !t.includes("watchSystemScheme");
    text = replaceOnce(text, "  useEffect(() => watchSystemScheme(), []);\n", "", { file, done: (t) => !t.includes("watchSystemScheme()") });
    return replaceOnce(
      text,
      "import { getScheme, themeTransition, watchSystemScheme } from \"../lib/themes\";",
      "import { getScheme, themeTransition } from \"../lib/themes\";",
      { file, done },
    );
  });

  // 2. kloq.css inherits the coss tokens.
  edit("styles/kloq.css", (css, file) => {
    // 2.0 kloq's `@theme inline reference` block re-declares --font-* and --shadow-* as runtime
    //     fallbacks; after the app theme it wipes Cal Sans / Paper Mono and breaks `shadow-*/5`.
    const ref = css.indexOf("@theme inline reference {");
    if (ref !== -1) {
      const end = css.indexOf("\n}\n", ref);
      if (end === -1) throw new Error(`patch-kloq: unterminated @theme inline reference block in ${file}`);
      const commentStart = css.lastIndexOf("/*", ref);
      const from = commentStart !== -1 && css.slice(commentStart, ref).includes("*/") ? commentStart : ref;
      css = css.slice(0, from) + css.slice(end + 3);
    }
    // 2a. the global @theme block must not redefine the app's radius scale
    css = css.replace(/^ {2}--radius-(xs|sm|md|lg|xl|2xl|3xl|4xl): calc\(var\(--radius\) \* [\d.]+\);\n|^ {2}--radius-lg: var\(--radius\);\n/gm, (line, _k, offset) => {
      // only inside the `@theme inline {` block, which ends before the first [data-kloq-root] rule
      return offset < css.indexOf("\n[data-kloq-root] {") ? "" : line;
    });
    // 2b. kloq's own variables only on its root, light and dark
    if (!css.includes(KLOQ_ROOT_LIGHT)) css = replaceRuleBody(css, "[data-kloq-root]", KLOQ_ROOT_LIGHT, { file });
    if (!css.includes(KLOQ_ROOT_DARK)) {
      css = replaceRuleBody(css, ".dark [data-kloq-root]:not(:where(.light)),\n[data-kloq-root].dark", KLOQ_ROOT_DARK, { file });
    }
    // 2c. none of the named themes
    const start = css.indexOf("/* kloq themes — token overrides");
    const end = css.indexOf("/* free/busy — ");
    if (start !== -1) {
      if (end === -1 || end < start) throw new Error(`patch-kloq: theme section end not found in ${file}`);
      css = css.slice(0, start) + css.slice(end);
    }
    return css;
  });

  // 3. Event colours on the coss tokens.
  edit("lib/event-palette.ts", (text, file) => {
    const done = (t) => t.includes("const NEUTRAL = {");
    if (done(text)) return text;
    text = replaceOnce(text, "/**\n * Event tint palette.", NEUTRAL_DECL, { file, done });
    const open = text.indexOf("> = {\n  blue: {");
    const close = text.indexOf("};\n\nexport const EVENT_COLOR_KEYS");
    if (open === -1 || close === -1) throw new Error(`patch-kloq: EVENT_COLORS literal not found in ${file}`);
    return text.slice(0, open) + EVENT_COLORS_TOKENS + text.slice(close + 2);
  });

  // 4. Unused declarations.
  edit("lib/density.ts", (text, file) =>
    replaceOnce(text, 'const DENSITY_STORAGE_KEY = "kloq-density";\nconst ZOOM_STORAGE_KEY = "kloq-zoom";\n', "", {
      file,
      done: (t) => !t.includes("DENSITY_STORAGE_KEY"),
    }),
  );
  edit("calendar/month-view.tsx", (text, file) =>
    replaceOnce(text, "{view.days.slice(0, 7).map((d, i) => (", "{view.days.slice(0, 7).map((_d, i) => (", {
      file,
      done: (t) => t.includes("map((_d, i) => ("),
    }),
  );

  return changed;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const changed = patchKloq();
  console.log(changed.length ? `patch-kloq: patched ${changed.join(", ")}` : "patch-kloq: already patched");
}
