import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const appDir = resolve(import.meta.dirname, "..");
const appCss = readFileSync(resolve(appDir, "globals.css"), "utf8");
const uiThemeFile = resolve(appDir, "../../../packages/ui/src/styles/globals.css");

/** Mirrors the `@khanect/ui/*` → `packages/ui/src/*` path mapping in apps/web-vite/tsconfig.json, which Vite applies to CSS imports. */
function resolveUiImport(specifier: string): string {
  return resolve(appDir, "../../../packages/ui/src", specifier.replace(/^@khanect\/ui\//, ""));
}

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (/\.tsx?$/.test(entry.name)) yield full;
  }
}

describe("app theme source", () => {
  it("client entry loads the ui fonts before the stylesheet", () => {
    const client = readFileSync(resolve(appDir, "client.tsx"), "utf8");
    const fontsAt = client.indexOf('import "@khanect/ui/fonts";');

    expect(fontsAt).toBeGreaterThan(-1);
    expect(fontsAt).toBeLessThan(client.indexOf('import "./globals.css";'));
  });

  it("root document body is relative for Base UI popups", () => {
    // coss styling docs: `relative` on <body> (iOS Safari 26+).
    const rootRoute = readFileSync(resolve(appDir, "routes/__root.tsx"), "utf8");
    const bodies = rootRoute.match(/<body[^>]*>/g) ?? [];

    expect(bodies.length).toBeGreaterThan(0);
    for (const body of bodies) {
      expect(body).toMatch(/className="[^"]*\brelative\b[^"]*"/);
    }
  });

  it("root app wrapper is isolated, as the coss styling docs require for Base UI portals", () => {
    // Toasts are portaled by the coss ToastProvider, so `isolate` no longer traps them.
    const rootRoute = readFileSync(resolve(appDir, "routes/__root.tsx"), "utf8");

    expect(rootRoute).toMatch(/<div className="[^"]*\bisolate\b[^"]*min-h-screen/);
  });

  it("the coss ToastProvider is mounted once, at the root, and nothing else renders toasts", () => {
    // A second provider subscribed to the shared toastManager would show every toast twice.
    const PROVIDER = /<(ToastProvider|AnchoredToastProvider|Toast\.Provider|ToastPrimitive\.Provider|Toaster)\b/g;
    const mounts = [...sourceFiles(appDir)]
      .filter((file) => !/[\\/](__tests__|test)[\\/]/.test(file) && !/\.test\.tsx?$/.test(file))
      .flatMap((file) =>
        (readFileSync(file, "utf8").match(PROVIDER) ?? []).map((tag) => `${relative(appDir, file).replaceAll("\\", "/")} ${tag}`),
      );

    expect(mounts).toEqual(["routes/__root.tsx <ToastProvider"]);
  });

  it("app css has no hard-coded md breakpoint (use @variant md so it follows --breakpoint-md)", () => {
    expect(appCss).not.toMatch(/@media[^{]*(768px|48rem)/);
  });

  it("app imports the ui theme instead of copying it", () => {
    const specifier = appCss.match(/^@import "(@khanect\/ui\/[^"]+)";/m)?.[1];

    expect(specifier).toBeDefined();
    expect(existsSync(resolveUiImport(specifier!))).toBe(true);
    expect(resolveUiImport(specifier!)).toBe(uiThemeFile);
    for (const duplicated of ["--background:", "--primary:", '@import "tailwindcss"', "@theme inline"]) {
      expect(appCss).not.toContain(duplicated);
    }
  });
});
