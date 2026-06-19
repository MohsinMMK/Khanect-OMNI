import { describe, expect, it } from "vite-plus/test";
import { badgeVariants } from "./badge";

describe("badgeVariants", () => {
  it("includes default variant classes", () => {
    const className = badgeVariants();

    expect(className).toContain("bg-primary");
    expect(className).toContain("text-primary-foreground");
  });

  it("applies destructive variant classes", () => {
    const className = badgeVariants({ variant: "destructive" });

    expect(className).toContain("text-destructive");
    expect(className).toContain("bg-destructive/10");
  });

  it("merges caller className", () => {
    const className = badgeVariants({ className: "custom-badge" });

    expect(className).toContain("custom-badge");
  });
});