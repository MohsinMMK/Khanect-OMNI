import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

type ComponentsJson = {
  style: string;
  iconLibrary: string;
  tailwind: { baseColor: string };
  registries?: Record<string, string>;
};

const repoRoot = resolve(import.meta.dirname, "../../../..");
const configs: Record<string, ComponentsJson> = {
  "packages/ui": JSON.parse(readFileSync(resolve(repoRoot, "packages/ui/components.json"), "utf8")),
  "apps/web-vite": JSON.parse(readFileSync(resolve(repoRoot, "apps/web-vite/components.json"), "utf8")),
};

describe("shadcn CLI configuration", () => {
  it.each(Object.entries(configs))("%s registers coss and kloq", (_name, config) => {
    expect(config.registries?.["@coss"]).toBe("https://coss.com/ui/r/{name}.json");
    expect(config.registries?.["@kloq"]).toBe("https://coss.com/kloq/r/{name}.json");
    expect(config.registries).not.toHaveProperty("@magicui");
  });

  it("both configs agree for the monorepo CLI", () => {
    const ui = configs["packages/ui"]!;
    const web = configs["apps/web-vite"]!;

    expect(web.style).toBe(ui.style);
    expect(web.iconLibrary).toBe(ui.iconLibrary);
    expect(web.tailwind.baseColor).toBe(ui.tailwind.baseColor);
    expect(ui.iconLibrary).toBe("lucide");
    expect(ui.tailwind.baseColor).toBe("neutral");
  });
});
