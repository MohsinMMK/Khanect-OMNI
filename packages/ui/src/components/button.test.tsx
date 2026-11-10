import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";
import { Button, buttonVariants } from "./button";

describe("Button (coss)", () => {
  it("variants used by the app resolve to coss classes", () => {
    expect(buttonVariants()).toContain("bg-primary");
    expect(buttonVariants({ variant: "outline" })).toContain("border-input");
    expect(buttonVariants({ variant: "destructive" })).toContain("bg-destructive");
    expect(buttonVariants({ variant: "ghost" })).toContain("hover:bg-accent");
  });

  it("loading disables the button and shows the loading indicator", () => {
    const html = renderToStaticMarkup(<Button loading>Save</Button>);

    expect(html).toContain("disabled");
    expect(html).toContain('data-loading=""');
    expect(html).toContain('data-slot="button-loading-indicator"');
  });

  it("merges caller className", () => {
    expect(buttonVariants({ className: "custom-class" })).toContain("custom-class");
  });
});
