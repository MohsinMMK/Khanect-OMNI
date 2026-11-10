import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const read = (rel: string) => readFileSync(resolve(import.meta.dirname, rel), "utf8");
const bindsCmdK = (source: string) =>
  /addEventListener\(\s*["']keydown["']/.test(source) && /(metaKey|ctrlKey)[\s\S]{0,80}["']k["']/.test(source);

describe("Cmd/Ctrl+K opens exactly one command palette", () => {
  it("CommandPaletteProvider owns the shortcut", () => {
    expect(bindsCmdK(read("../command-palette/CommandPaletteProvider.tsx"))).toBe(true);
  });

  it("AppSidebar does not bind Cmd/Ctrl+K a second time (AppShell mounts both)", () => {
    expect(bindsCmdK(read("AppSidebar.tsx"))).toBe(false);
  });
});
