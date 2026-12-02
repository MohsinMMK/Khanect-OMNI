import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

// Every primitive in @khanect/ui is the coss ui registry version (https://coss.com/ui/r/{name}.json),
// installed with `shadcn add @coss/<name> --overwrite`. `chat`, `composer` and the `ui`/`fonts`
// bundles are not adopted. `chart` is the one documented non-coss exception (Recharts).
const COSS_COMPONENTS = [
  "accordion", "alert", "alert-dialog", "autocomplete", "avatar", "badge", "breadcrumb", "button",
  "calendar", "card", "checkbox", "checkbox-group", "collapsible", "combobox", "command",
  "context-menu", "dialog", "drawer", "empty", "field", "fieldset", "form", "frame", "group",
  "input", "input-group", "kbd", "label", "menu", "meter", "number-field", "otp-field",
  "pagination", "popover", "preview-card", "progress", "radio-group", "scroll-area", "select",
  "segmented-control", "separator", "sheet", "sidebar", "skeleton", "slider", "spinner", "switch",
  "table", "tabs", "textarea", "toast", "toggle", "toggle-group", "toolbar", "tooltip",
];
const EXCEPTIONS = ["chart"];
const COSS_HOOKS = ["use-copy-to-clipboard", "use-media-query"];
const BANNED_PACKAGES = ["sonner", "cmdk", "react-day-picker", "input-otp"];

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(readFileSync(resolve(srcDir, "../package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

const isTest = (name: string) => /\.test\.tsx?$/.test(name);
const stems = (dir: string) =>
  readdirSync(join(srcDir, dir))
    .filter((name) => /\.tsx?$/.test(name) && !isTest(name))
    .map((name) => name.replace(/\.tsx?$/, ""))
    .sort();

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (/\.tsx?$/.test(entry.name) && !isTest(entry.name)) yield full;
  }
}

describe("@khanect/ui is the coss ui registry", () => {
  it("ships exactly the coss components plus the chart exception", () => {
    expect(stems("components")).toEqual([...COSS_COMPONENTS, ...EXCEPTIONS].sort());
  });

  it("ships the coss hooks and no others", () => {
    expect(stems("hooks")).toEqual(COSS_HOOKS);
  });

  it("the barrel re-exports every component and hook, and nothing else", () => {
    const index = readFileSync(join(srcDir, "index.ts"), "utf8");
    const reexports = [...index.matchAll(/export \* from "\.\/(components|hooks)\/([\w-]+)"/g)]
      .map((m) => m[2])
      .sort();

    expect(reexports).toEqual([...COSS_COMPONENTS, ...EXCEPTIONS, ...COSS_HOOKS].sort());
  });

  it("no source file imports sonner, cmdk, react-day-picker or input-otp", () => {
    const offenders = [...sourceFiles(srcDir)].filter((file) =>
      BANNED_PACKAGES.some((pkg) =>
        new RegExp(`from ["']${pkg}(/[^"']*)?["']`).test(readFileSync(file, "utf8")),
      ),
    );

    expect(offenders.map((file) => relative(srcDir, file))).toEqual([]);
  });

  it("depends on @daypicker/react and not on the replaced libraries", () => {
    const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };

    expect(deps["@daypicker/react"]).toBeDefined();
    expect(BANNED_PACKAGES.filter((pkg) => pkg in deps)).toEqual([]);
  });
});
