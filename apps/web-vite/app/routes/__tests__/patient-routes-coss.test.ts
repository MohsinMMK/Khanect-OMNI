import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vite-plus/test";

const read = (file: string) => readFileSync(path.resolve(import.meta.dirname, "..", file), "utf8");

describe("patient routes use coss parts (Stage 5)", () => {
  it("new patient form shows a create error in a red coss Alert, not a hand-built box", () => {
    const source = read("_authenticated._admin.patients.new.lazy.tsx");

    // SafeMessage: a fixed message, never the server's text (behaviour covered in the route's own test).
    expect(source).toMatch(/<Alert variant="error">[\s\S]*?Couldn&apos;t create the patient\.[\s\S]*?<\/Alert>/);
    expect(source).not.toContain("mutation.error.message");
    expect(source).not.toMatch(/border-destructive\/\d+|bg-destructive\/\d+/);
    expect(source).not.toMatch(/\bgap-y-\d/);
  });

  it("provider patient directory marks the read-only view with a coss Badge", () => {
    const source = read("_authenticated._provider.provider_.patients.lazy.tsx");

    expect(source).toMatch(/<Badge variant="outline"[^>]*>\s*Provider View\s*<\/Badge>/);
    expect(source).not.toContain("border-dashed");
    expect(source).not.toContain("rounded-3xl");
  });
});
