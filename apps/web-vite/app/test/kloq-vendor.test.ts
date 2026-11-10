import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/**
 * kloq (coss.com/kloq, MIT) is vendored in `components/kloq/` by `shadcn add @kloq/kloq` and never
 * hand-edited. `scripts/kloq/patch-kloq.mjs` applies the recorded patches after every install, and
 * these tests fail if an update undoes one. App code reaches kloq only through ScheduleCalendar,
 * which owns the viewer rules (plan, Stage 6).
 */
const appDir = resolve(import.meta.dirname, "..");
const kloqDir = join(appDir, "components/kloq");
const read = (path: string) => readFileSync(join(kloqDir, path), "utf8");

function* files(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(full);
    else if (/\.(ts|tsx|css)$/.test(entry.name)) yield full;
  }
}

/** The bodies of every top-level rule whose selector matches, e.g. the `@theme inline` blocks. */
function blocks(css: string, selector: RegExp): string[] {
  const out: string[] = [];
  for (const match of css.matchAll(/^([^\s/{}][^{}\n]*)\{/gm)) {
    if (!selector.test(match[1].trim())) continue;
    let depth = 0;
    const start = match.index! + match[0].length;
    for (let i = start - 1; i < css.length; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}" && --depth === 0) {
        out.push(css.slice(start, i));
        break;
      }
    }
  }
  return out;
}

describe("vendored kloq patches", () => {
  it("never toggles the app's dark class from the OS scheme (patch 1)", () => {
    expect(read("calendar/calendar-app.tsx")).not.toMatch(/watchSystemScheme\(\)/);
  });

  it("does not redefine the app's radius scale (patch 2)", () => {
    const css = read("styles/kloq.css");
    for (const block of blocks(css, /^@theme\b/)) {
      expect(block).not.toMatch(/--radius-/);
    }
  });

  it("does not redefine the app's fonts or shadows in a @theme block (patch 2)", () => {
    // kloq's `@theme inline reference` block set `--font-sans: var(--font-sans)` and the shadow scale
    // to runtime fallbacks; imported after the app theme it wiped Cal Sans and broke `shadow-*/5`.
    const css = read("styles/kloq.css");
    for (const block of blocks(css, /^@theme\b/)) {
      expect(block).not.toMatch(/--(font|shadow)-[\w-]*\s*:/);
    }
  });

  it("calls watchSystemScheme nowhere in kloq (patch 1)", () => {
    const callers = [...files(kloqDir)]
      .filter((file) => /(?<!function )\bwatchSystemScheme\(\)/.test(readFileSync(file, "utf8")))
      .map((file) => relative(kloqDir, file).replaceAll("\\", "/"));
    expect(callers).toEqual([]);
  });

  it("inherits the coss tokens instead of redefining them on its root (patch 2)", () => {
    const css = read("styles/kloq.css");
    const COSS_TOKENS =
      /--(background|foreground|card|popover|primary|secondary|muted|accent|destructive|border|input|ring|radius|sidebar[\w-]*|info|success|warning)(-foreground)?\s*:/;
    for (const block of blocks(css, /\[data-kloq-root\]/)) {
      expect(block).not.toMatch(COSS_TOKENS);
    }
  });

  it("ships none of kloq's named themes and no hex colours (patch 2)", () => {
    const css = read("styles/kloq.css");
    expect(css).not.toMatch(/\[data-kloq-theme/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it("paints events with the coss tokens: red only for destructive (patch 3)", () => {
    const palette = read("lib/event-palette.ts").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(palette).not.toMatch(/\b(blue|violet|emerald|amber|rose|red|green)-\d{2,3}\b/);
    expect(palette).toMatch(/bg-primary/);
    expect(palette).toMatch(/bg-destructive/);
  });

  it("keeps the vendored source free of unused declarations the app's tsconfig rejects (patch 4)", () => {
    expect(read("lib/density.ts")).not.toMatch(/const (DENSITY|ZOOM)_STORAGE_KEY\b/);
  });

  it("loads kloq's stylesheet through the app CSS so Tailwind compiles it", () => {
    expect(readFileSync(join(appDir, "globals.css"), "utf8")).toMatch(
      /@import\s+["']\.\/components\/kloq\/styles\/kloq\.css["']/,
    );
  });
});

describe("kloq is reached only through ScheduleCalendar", () => {
  it("no app file outside the wrapper imports components/kloq", () => {
    const importers = [...files(appDir)]
      .map((file) => relative(appDir, file).replaceAll("\\", "/"))
      .filter((rel) => !rel.startsWith("components/kloq/") && !rel.startsWith("test/"))
      .filter((rel) => !/\.test\.tsx?$/.test(rel) && !rel.endsWith(".css"))
      .filter((rel) => /from\s+["'][^"']*components\/kloq\b|from\s+["']\.\.?\/kloq\b/.test(readFileSync(join(appDir, rel), "utf8")));
    expect(importers).toEqual(["components/schedule/ScheduleCalendar.tsx"]);
  });
});
