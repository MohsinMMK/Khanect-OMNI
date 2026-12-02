import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";
import { Card, CardFrame, CardHeader, CardPanel, CardTitle } from "./card";

describe("Card (coss)", () => {
  it("renders the coss card slots", () => {
    const html = renderToStaticMarkup(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
        </CardHeader>
        <CardPanel>Body</CardPanel>
      </Card>,
    );

    for (const slot of ["card", "card-header", "card-title", "card-panel"]) {
      expect(html).toContain(`data-slot="${slot}"`);
    }
  });

  it("CardFrame wraps cards for tables and grouped content", () => {
    expect(renderToStaticMarkup(<CardFrame>Frame</CardFrame>)).toContain('data-slot="card-frame"');
  });
});
