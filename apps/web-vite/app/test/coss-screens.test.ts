import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/**
 * Stage 5 hard bans (widened to the schedule screens in Stage 6): authenticated screens are built
 * from coss parts, never hand-built controls or surfaces. Out of scope: the vendored kloq source
 * (guarded by kloq-vendor.test.ts) and the auth and landing pages (Stage 7).
 */
const appDir = resolve(import.meta.dirname, "..");
const OUT_OF_SCOPE = [
  /^components\/kloq\//,
  /^components\/landing\//,
  /^routes\/_auth\./,
  /^routes\/(index|website)/,
];

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "__tests__", "test", "e2e"].includes(entry.name) || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx")) yield full;
  }
}

const screens = [...sourceFiles(appDir)]
  .map((file) => ({ rel: relative(appDir, file).replaceAll("\\", "/"), text: readFileSync(file, "utf8") }))
  .filter(({ rel }) => !OUT_OF_SCOPE.some((re) => re.test(rel)));

function offenders(re: RegExp) {
  return screens.flatMap(({ rel, text }) =>
    text.split("\n").flatMap((line, i) => (re.test(line) ? [`${rel}:${i + 1}`] : [])),
  );
}

describe("authenticated screens use coss parts (Stage 5)", () => {
  it("no raw <button> (use coss Button / ToolbarButton / MenuItem)", () => {
    expect(offenders(/<button\b/)).toEqual([]);
  });

  it("no raw <input> except file and hidden inputs (use coss Input, Checkbox, Radio, Switch)", () => {
    expect(offenders(/<input\b(?![^>]*type=["'](file|hidden)["'])/)).toEqual([]);
  });

  it("no raw <table> (use coss Table)", () => {
    expect(offenders(/<table\b/)).toEqual([]);
  });

  it("no arbitrary pixel text sizes (coss and the Cal Sans guide sizes only)", () => {
    expect(offenders(/\btext-\[\d+(\.\d+)?px\]/)).toEqual([]);
  });

  it("no color-mix() styling in components (coss tokens only)", () => {
    expect(offenders(/color-mix\(/)).toEqual([]);
  });

  it("no custom shadows (coss components bring their own)", () => {
    expect(offenders(/\bshadow-(sm|md|lg|xl|2xl)\b/)).toEqual([]);
  });

  it("Badges use only default, secondary, outline or destructive (red stays destructive)", () => {
    expect(offenders(/<Badge\b[^>]*\bvariant=["'](error|success|warning|info)["']/)).toEqual([]);
    // Badge config maps ({ label, variant: "error" }) and their variant unions.
    expect(offenders(/\bvariant:\s*["'](error|success|warning|info)["']|variant:\s*["']error["']\s*\|/)).toEqual([]);
  });

  it("no coss error red reaches a Badge through a ternary, return or keyed map", () => {
    // In files that render Badges, any "error" literal is a Badge variant unless it is an Alert
    // prop (an <Alert opened within the last few lines), a toast type or a comparison.
    const ERROR_LITERAL = /["']error["']/;
    const ALLOWED = /type:\s*["']error|[!=]==\s*["']error|toast|case\s+["']error/;
    const hits = screens
      .filter(({ text }) => /\bBadge\b/.test(text))
      .flatMap(({ rel, text }) => {
        const lines = text.split("\n");
        return lines.flatMap((line, i) => {
          if (!ERROR_LITERAL.test(line) || ALLOWED.test(line)) return [];
          const opener = lines
            .slice(Math.max(0, i - 4), i + 1)
            .reverse()
            .find((l: string) => /<(Alert|Badge)\b/.test(l));
          return opener && /<Alert\b/.test(opener) ? [] : [`${rel}:${i + 1}`];
        });
      });
    expect(hits).toEqual([]);
  });
});
