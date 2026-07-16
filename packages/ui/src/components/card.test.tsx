import { describe, expect, it } from "vite-plus/test";
import { renderToStaticMarkup } from "react-dom/server";

import { Card } from "./card";

describe("Card appearance", () => {
  it("defaults to elevated shadow/ring treatment", () => {
    const html = renderToStaticMarkup(<Card>Default</Card>);
    expect(html).toContain('data-appearance="default"');
    expect(html).toContain("shadow-md");
    expect(html).toContain("ring-1");
    expect(html).toContain("rounded-4xl");
    expect(html).not.toContain("shadow-none");
    expect(html).not.toContain("border-border");
  });

  it("opt-in outline removes elevation, applies semantic border, and preset-small radius", () => {
    const html = renderToStaticMarkup(
      <Card appearance="outline">Outlined</Card>,
    );
    expect(html).toContain('data-appearance="outline"');
    expect(html).toContain("border");
    expect(html).toContain("border-border");
    expect(html).toContain("shadow-none");
    expect(html).toContain("ring-0");
    expect(html).toContain("rounded-lg");
    expect(html).not.toContain("rounded-4xl");
    expect(html).not.toContain("shadow-md");
    expect(html).not.toContain("ring-1");
  });

  it("className can clear outline border and elevation", () => {
    const html = renderToStaticMarkup(
      <Card appearance="outline" className="border-0 shadow-none">
        Borderless flat
      </Card>,
    );
    expect(html).toContain("border-0");
    expect(html).toContain("shadow-none");
    expect(html).toContain("rounded-lg");
  });
});

