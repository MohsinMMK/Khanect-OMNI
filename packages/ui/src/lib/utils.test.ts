import { describe, expect, it } from "vite-plus/test";
import { cn } from "./utils";

describe("cn utility", () => {
  it("merges tailwind classes correctly", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("handles conditional classes", () => {
    const active = "active";
    const hidden = undefined;

    expect(cn("base", active, hidden)).toBe("base active");
  });

  it("handles arrays of classes", () => {
    expect(cn(["a", "b"], "c")).toBe("a b c");
  });

  it("returns empty string for no input", () => {
    expect(cn()).toBe("");
  });
});
