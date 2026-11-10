import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";
import { Field, FieldErrors } from "../field";

describe("FieldErrors", () => {
  it("renders nothing when there are no messages", () => {
    expect(renderToStaticMarkup(<Field><FieldErrors errors={[]} /></Field>)).not.toContain('role="alert"');
  });

  it("renders a single message as an alert", () => {
    const html = renderToStaticMarkup(
      <Field>
        <FieldErrors errors={[{ message: "Name is required" }]} />
      </Field>,
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain("Name is required");
    expect(html).not.toContain("<li");
  });

  it("renders several messages as a list", () => {
    const html = renderToStaticMarkup(
      <Field>
        <FieldErrors errors={["Too short", "Must contain a digit"]} />
      </Field>,
    );
    expect(html.match(/<li/g)).toHaveLength(2);
  });
});
