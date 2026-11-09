import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "tailwindcss";
import { describe, expect, it } from "vite-plus/test";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, "globals.css"), "utf8");

/** Returns the body of the first top-level `<selector> { ... }` block (blocks here never nest braces). */
function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`block "${selector}" not found in globals.css`);
  const open = css.indexOf("{", start);
  return css.slice(open + 1, css.indexOf("}", open));
}

describe("coss theme tokens", () => {
  it("light tokens are coss neutral", () => {
    const root = block(":root");
    for (const decl of [
      "--primary: var(--color-neutral-800)",
      "--background: var(--color-white)",
      "--border: --alpha(var(--color-black) / 8%)",
      "--info: var(--color-blue-500)",
      "--success: var(--color-emerald-500)",
      "--warning: var(--color-amber-500)",
      "--destructive-foreground: var(--color-red-700)",
      "--chart-1: var(--color-orange-600)",
      "--sidebar: var(--color-neutral-50)",
      "--code: var(--color-white)",
      "--radius: 0.625rem",
    ]) {
      expect(root).toContain(decl);
    }
  });

  it("dark tokens are coss neutral", () => {
    const dark = block(".dark");
    for (const decl of [
      "--primary: var(--color-neutral-100)",
      "--border: --alpha(var(--color-white) / 6%)",
      "--background: color-mix(in srgb, var(--color-neutral-950) 95%, var(--color-white))",
      "--chart-1: var(--color-blue-700)",
    ]) {
      expect(dark).toContain(decl);
    }
  });

  it("theme exposes coss color utilities", () => {
    const theme = block("@theme inline");
    for (const decl of [
      "--color-info: var(--info)",
      "--color-success: var(--success)",
      "--color-warning: var(--warning)",
      "--color-destructive-foreground: var(--destructive-foreground)",
      "--color-code: var(--code)",
    ]) {
      expect(theme).toContain(decl);
    }
  });

  it("every package the theme imports is installed for @khanect/ui", () => {
    const packageRoot = resolve(here, "../..");
    const bareImports = [...css.matchAll(/^@import "([^."][^"]*)";/gm)].map((m) => m[1]!);
    expect(bareImports.length).toBeGreaterThan(0);
    for (const specifier of bareImports) {
      const packageName = specifier.startsWith("@")
        ? specifier.split("/").slice(0, 2).join("/")
        : specifier.split("/")[0]!;
      expect(existsSync(resolve(packageRoot, "node_modules", packageName)), packageName).toBe(true);
    }
  });

  it("fonts are Cal Sans and Paper Mono", () => {
    const theme = block("@theme inline");

    expect(theme).toContain('--font-sans: "Cal Sans", ui-sans-serif, system-ui, sans-serif');
    expect(theme).toContain("--font-heading: var(--font-sans)");
    expect(theme).toContain('--font-mono: "Paper Mono", ui-monospace, monospace');
    for (const oldFont of ["Raleway", "IBM Plex", "JetBrains"]) {
      expect(css).not.toContain(oldFont);
    }
  });

  it("font faces load through the JS fonts entry, not CSS @import", () => {
    // Tailwind inlines CSS @imports itself, so Vite never rebases their url()s and the
    // woff2 files are not emitted. Importing the font CSS from JS lets Vite process it.
    const fontsEntry = readFileSync(resolve(here, "../fonts/index.ts"), "utf8");

    expect(css).not.toMatch(/@import "(cal-sans|[^"]*paper-mono[^"]*)"/);
    expect(fontsEntry).toContain('import "cal-sans/index.css";');
    expect(fontsEntry).toContain('import "./paper-mono.css";');
  });

  it("base layer follows the Cal Sans guide", () => {
    const base = css.slice(css.indexOf("@layer base"));

    expect(base).toContain("font-synthesis: none");
    expect(base).toContain("font-optical-sizing: auto");
    expect(base).toMatch(/code,\s*kbd,\s*samp,\s*pre\s*\{\s*font-family: var\(--font-mono\);/);
  });

  it("paper mono is self-hosted with its license", () => {
    const fontsDir = resolve(here, "../fonts");
    const fontCss = existsSync(resolve(fontsDir, "paper-mono.css"))
      ? readFileSync(resolve(fontsDir, "paper-mono.css"), "utf8")
      : "";

    expect(existsSync(resolve(fontsDir, "paper-mono/PaperMono[wght].woff2"))).toBe(true);
    expect(existsSync(resolve(fontsDir, "paper-mono/OFL.txt"))).toBe(true);
    expect(fontCss).toContain('font-family: "Paper Mono"');
    expect(fontCss).toContain("font-weight: 100 800");
    expect(fontCss).toContain("font-display: swap");
  });

  it("md breakpoint matches coss use-media-query (800px, in rem like the other breakpoints)", () => {
    expect(block("@theme inline")).toContain("--breakpoint-md: 50rem");
  });

  it("md: utilities cascade after sm: utilities with the configured breakpoint", async () => {
    // Tailwind sorts breakpoints by unit before value; a px md mixed with rem defaults
    // would emit md: before sm: and let sm: win at >= md widths.
    const breakpointMd = block("@theme inline").match(/--breakpoint-md:\s*([^;]+);/)?.[1];
    const tailwindDir = resolve(here, "../../node_modules/tailwindcss");
    const compiler = await compile(
      `@import "tailwindcss/theme.css" layer(theme);\n@import "tailwindcss/utilities.css" layer(utilities);\n@theme { --breakpoint-md: ${breakpointMd}; }`,
      {
        base: here,
        loadStylesheet: async (id: string) => {
          const path = resolve(tailwindDir, id.replace(/^tailwindcss\//, ""));
          return { path, base: dirname(path), content: readFileSync(path, "utf8") };
        },
      },
    );
    const output = compiler.build(["sm:grid-cols-3", "md:grid-cols-4"]);

    expect(breakpointMd).toBeDefined();
    expect(output.indexOf(".md\\:grid-cols-4")).toBeGreaterThan(output.indexOf(".sm\\:grid-cols-3"));
  });

  it("no taupe preset colors or radius remain", () => {
    expect(css).not.toContain("oklch(0.147 0.004 49.3)");
    expect(css).not.toContain("--radius: 0.45rem");
  });
});
