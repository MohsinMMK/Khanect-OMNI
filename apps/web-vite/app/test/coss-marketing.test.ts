import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

/**
 * Stage 7: the auth screens and the public website are neutral coss. No brand palette, no
 * bespoke hero type, no Next.js imports carried over from particles, and no leftover landing CSS.
 * (The Stage 5 hard bans in coss-screens.test.ts cover these files too.)
 */
const appDir = resolve(import.meta.dirname, "..");
const IN_SCOPE = [
  /^components\/(landing|auth|brand)\//,
  /^routes\/_auth[.]/,
  /^routes\/(index|website[.]|request-demo)/,
];

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (
      ["node_modules", "__tests__", "test", "e2e"].includes(entry.name) ||
      entry.name.startsWith(".")
    )
      continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) yield full;
  }
}

const files = [...sourceFiles(appDir)]
  .map((file) => ({
    rel: relative(appDir, file).replaceAll("\\", "/"),
    text: readFileSync(file, "utf8"),
  }))
  .filter(({ rel }) => IN_SCOPE.some((re) => re.test(rel)));

function offenders(re: RegExp) {
  return files.flatMap(({ rel, text }) =>
    text.split("\n").flatMap((line, i) => (re.test(line) ? [`${rel}:${i + 1}`] : [])),
  );
}

describe("auth and website pages are neutral coss (Stage 7)", () => {
  it("covers the auth routes, the website routes and their components", () => {
    const rels = files.map(({ rel }) => rel);
    expect(rels).toEqual(
      expect.arrayContaining([
        "components/auth/AuthCard.tsx",
        "components/brand/KhanectLogo.tsx",
        "components/landing/LandingPage.tsx",
        "components/landing/WebsiteNav.tsx",
        "routes/_auth.lazy.tsx",
        "routes/_auth.login.lazy.tsx",
        "routes/_auth.forgot-password.lazy.tsx",
        "routes/index.lazy.tsx",
        "routes/website.platform.tsx",
        "routes/request-demo.tsx",
      ]),
    );
  });

  it("no hex colours (coss tokens only)", () => {
    expect(offenders(/#[0-9a-fA-F]{3,8}\b(?![\w-])/)).toEqual([]);
  });

  it("no Next.js imports carried over from coss particles (TanStack Router Link instead)", () => {
    expect(offenders(/from ["']next\//)).toEqual([]);
  });

  it("no bespoke type: arbitrary line height, letter-spacing or fluid clamp() sizes", () => {
    expect(offenders(/\bleading-\[|\btracking-|clamp\(/)).toEqual([]);
  });

  it("no arbitrary radii (coss components bring their own)", () => {
    expect(offenders(/\brounded-\[/)).toEqual([]);
  });

  it("no hand-built translucent washes from the brand palette", () => {
    expect(offenders(/\b(bg|border|text)-(white|black)\/|\bbg-white\/\[/)).toEqual([]);
  });

  it("auth pages render their own coss AuthCard (the layout no longer wraps a bespoke card)", () => {
    const pages = files.filter(({ rel }) =>
      /^routes\/_auth\.(login\.lazy|signup\.lazy|account-inactive|unauthorized|consent\.\$id\.lazy)\.tsx$/.test(
        rel,
      ),
    );
    expect(pages).toHaveLength(5);
    expect(pages.filter(({ text }) => !text.includes("<AuthCard")).map(({ rel }) => rel)).toEqual(
      [],
    );
    const layout = files.find(({ rel }) => rel === "routes/_auth.lazy.tsx")!;
    expect(layout.text).not.toMatch(/<Card\b|AuthProductPanel/);
  });

  it("the app stylesheet has no leftover landing rules", () => {
    const css = readFileSync(resolve(appDir, "globals.css"), "utf8");
    expect(css).not.toMatch(/\.land-|landing-|website-console|--land-/);
  });
});
