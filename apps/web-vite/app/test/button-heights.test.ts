import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/**
 * coss Button / Toggle sizes set a mobile height plus a desktop one (`h-9 sm:h-8`, `size-9 sm:size-8`).
 * tailwind-merge drops the base height when a call site passes its own (`h-30`, `h-auto`, `size-10`)
 * but keeps the `sm:` one, so above 640px the control silently snaps back to the stock height.
 * A call site that overrides the height must therefore override the `sm:` height too.
 */

const appDir = resolve(import.meta.dirname, "..");

/** Surfaces outside the authenticated coss app, or owned elsewhere. */
const EXCLUDED = [/(^|\/)NotesTab\.tsx$/, /^components\/kloq\//];

const ELEMENTS = ["Button", "ToggleGroupItem", "Toggle"];

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (entry.name.endsWith(".tsx") && !/\.(test|spec)\.tsx$/.test(entry.name)) yield full;
  }
}

/**
 * Returns the end index (exclusive) of the JSX expression or string starting at `start`,
 * which must point at `{`, `"`, `'` or a backtick. Tracks nested braces and string literals.
 */
function scanValue(text: string, start: number): number {
  const open = text[start];
  if (open === '"' || open === "'") return text.indexOf(open, start + 1) + 1;
  let depth = 0;
  let quote: string | null = null;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === "{") depth++;
    else if (ch === "}" && --depth === 0) return i + 1;
  }
  return text.length;
}

/** The opening tag (attributes only) starting right after `<Name`, multi-line aware. */
function openingTag(text: string, start: number): string {
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (ch === "{" || ch === '"' || ch === "'") {
      i = scanValue(text, i) - 1;
      continue;
    }
    if (ch === ">") return text.slice(start, i);
  }
  return text.slice(start);
}

/** The raw `className` value of an opening tag, or null. Ignores nested `render={<X className />}`. */
function classNameOf(tag: string): string | null {
  for (let i = 0; i < tag.length; i++) {
    const ch = tag[i];
    if (ch === "{" || ch === '"' || ch === "'") {
      i = scanValue(tag, i) - 1;
      continue;
    }
    if (tag.startsWith("className=", i) && /\s/.test(tag[i - 1] ?? " ")) {
      const valueStart = i + "className=".length;
      return tag.slice(valueStart, scanValue(tag, valueStart));
    }
  }
  return null;
}

/** An unprefixed height utility (no variant like `sm:` / `before:` and not inside `[...]`). */
const BASE_HEIGHT =
  /(?<![\w:\-[])(?:h|size)-(?:auto|full|fit|screen|px|\d[\w.]*|\[[^\]\s]*\])(?![\w-])/;
const SM_HEIGHT = /(?<![\w\-[])sm:(?:h|size)-/;

function heightOverrideOffenders(text: string): string[] {
  const found: string[] = [];
  const tagStart = new RegExp(`<(${ELEMENTS.join("|")})(?=[\\s/>])`, "g");
  for (const match of text.matchAll(tagStart)) {
    const start = match.index + match[0].length;
    const className = classNameOf(openingTag(text, start));
    if (!className || !BASE_HEIGHT.test(className) || SM_HEIGHT.test(className)) continue;
    const line = text.slice(0, match.index).split("\n").length;
    found.push(`${match[1]}:${line}`);
  }
  return found;
}

describe("coss Button / Toggle height overrides", () => {
  it("override the sm: height whenever they override the base height", () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(appDir)) {
      const rel = relative(appDir, file).split(sep).join("/");
      if (EXCLUDED.some((pattern) => pattern.test(rel))) continue;
      for (const hit of heightOverrideOffenders(readFileSync(file, "utf8")))
        offenders.push(`${rel} ${hit}`);
    }

    expect(offenders).toEqual([]);
  });

  it("detects single-line, multi-line and cn() overrides and accepts matching sm: overrides", () => {
    expect(heightOverrideOffenders(`<Button className="h-30 w-35">x</Button>`)).toEqual([
      "Button:1",
    ]);
    expect(
      heightOverrideOffenders(
        `<Button\n  variant="ghost"\n  className={cn(\n    "h-auto w-full",\n    a && "x",\n  )}\n>`,
      ),
    ).toEqual(["Button:1"]);
    expect(heightOverrideOffenders(`<ToggleGroupItem value="a" className="size-10" />`)).toEqual([
      "ToggleGroupItem:1",
    ]);
    expect(heightOverrideOffenders(`<Toggle className="h-[2.5rem]" />`)).toEqual(["Toggle:1"]);

    expect(heightOverrideOffenders(`<Button className="h-auto sm:h-auto">x</Button>`)).toEqual([]);
    expect(heightOverrideOffenders(`<Button className="size-10 sm:size-10" />`)).toEqual([]);
    expect(
      heightOverrideOffenders(`<Button className="min-h-24 w-full [&_svg]:size-4" />`),
    ).toEqual([]);
    expect(heightOverrideOffenders(`<Button onClick={() => a > b} className="w-full" />`)).toEqual(
      [],
    );
    expect(heightOverrideOffenders(`<ButtonGroup className="h-10" />`)).toEqual([]);
    expect(
      heightOverrideOffenders(
        `<Button render={<Link className="h-10" to="/" />} className="w-full" />`,
      ),
    ).toEqual([]);
  });
});
