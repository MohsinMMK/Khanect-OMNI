import { describe, expect, it } from "vite-plus/test";
import { badgeVariants } from "./badge";

// The clinical colour rule maps today's statuses one-for-one onto these coss variants.
describe("badgeVariants (coss)", () => {
  it("default is the solid primary badge", () => {
    expect(badgeVariants()).toContain("bg-primary");
  });

  it("destructive stays solid red; error is the tinted red", () => {
    expect(badgeVariants({ variant: "destructive" })).toContain("bg-destructive");
    expect(badgeVariants({ variant: "error" })).toContain("bg-destructive/8");
  });

  it("secondary and outline stay neutral", () => {
    expect(badgeVariants({ variant: "secondary" })).toContain("bg-secondary");
    expect(badgeVariants({ variant: "outline" })).toContain("border-input");
  });

  it("merges caller className", () => {
    expect(badgeVariants({ className: "custom-badge" })).toContain("custom-badge");
  });
});
