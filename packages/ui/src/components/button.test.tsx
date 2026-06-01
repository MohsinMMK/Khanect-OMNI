import { describe, expect, it } from "vite-plus/test";
import { buttonVariants } from "./button";

describe("buttonVariants", () => {
  it("includes default variant and size classes", () => {
    const className = buttonVariants();

    expect(className).toContain("bg-primary");
    expect(className).toContain("text-primary-foreground");
    expect(className).toContain("h-9");
  });

  it("applies outline variant classes", () => {
    const className = buttonVariants({ variant: "outline" });

    expect(className).toContain("border-border");
    expect(className).toContain("bg-background");
  });

  it("merges caller className", () => {
    const className = buttonVariants({ className: "custom-class" });

    expect(className).toContain("custom-class");
  });
});
