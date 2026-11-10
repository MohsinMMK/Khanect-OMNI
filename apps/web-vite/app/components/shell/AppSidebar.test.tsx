import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

/**
 * AppSidebar renders inside heavy router/Supabase/command-palette wiring; AdminSidebar.test.tsx
 * covers its behaviour (including the ⌘K hint on the Search button). These contracts pin the
 * coss parts it is built from.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = readFileSync(path.resolve(__dirname, "AppSidebar.tsx"), "utf8");

describe("AppSidebar coss parts", () => {
  it("shows the search shortcut with the coss Kbd, not a hand-styled <kbd>", () => {
    expect(source).toMatch(/<Kbd\b[^>]*>\s*⌘K\s*<\/Kbd>/);
    expect(source).not.toMatch(/<kbd\b/);
  });

  it("uses stock AvatarFallback surfaces (no translucent washes)", () => {
    expect(source).not.toMatch(/AvatarFallback className="[^"]*\bbg-[a-z-]+\/\d+/);
  });
});
