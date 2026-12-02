import assert from "node:assert/strict";
import { test } from "node:test";
import { hasTextColor, transformSource } from "./explicit-muted-paragraphs.mjs";

const run = (text) => transformSource("app/components/X.tsx", text);

test("hasTextColor tells colour utilities from size and alignment", () => {
  assert.equal(hasTextColor("text-sm text-center font-medium"), false);
  assert.equal(hasTextColor("text-[10px] text-balance leading-none"), false);
  assert.equal(hasTextColor("text-sm text-muted-foreground"), true);
  assert.equal(hasTextColor("text-destructive"), true);
  assert.equal(hasTextColor("dark:text-foreground/80"), true);
  assert.equal(hasTextColor("hover:text-primary"), true);
  assert.equal(hasTextColor("text-[var(--x)]"), true);
});

test("adds className to a bare <p>", () => {
  assert.equal(run("const a = <p>Hi</p>;\n"), 'const a = <p className="text-muted-foreground">Hi</p>;\n');
});

test("appends to a string className without a colour", () => {
  assert.equal(run('const a = <p className="text-sm">Hi</p>;\n'), 'const a = <p className="text-sm text-muted-foreground">Hi</p>;\n');
});

test("leaves a <p> that already sets a colour alone", () => {
  const input = 'const a = <p className="text-xs text-destructive">x</p>;\n';
  assert.equal(run(input), input);
});

test("handles a braced string literal", () => {
  assert.equal(run("const a = <p className={'mt-1'}>x</p>;\n"), "const a = <p className={'mt-1 text-muted-foreground'}>x</p>;\n");
});

test("prepends to cn() when no argument sets a colour", () => {
  assert.equal(
    run('const a = <p className={cn("text-sm", open && "font-medium")}>x</p>;\n'),
    'const a = <p className={cn("text-muted-foreground", "text-sm", open && "font-medium")}>x</p>;\n',
  );
});

test("leaves cn() alone when any branch sets a colour", () => {
  const input = 'const a = <p className={cn("text-sm", err ? "text-destructive" : "")}>x</p>;\n';
  assert.equal(run(input), input);
});

test("prepends to a template literal whose interpolations are static and colourless", () => {
  assert.equal(
    run('const a = <p className={`mt-1 ${open ? "font-medium" : ""}`}>x</p>;\n'),
    'const a = <p className={`text-muted-foreground mt-1 ${open ? "font-medium" : ""}`}>x</p>;\n',
  );
});

test("leaves a template literal alone when an interpolation sets a colour", () => {
  const input = 'const a = <p className={`mt-1 ${err ? "text-destructive" : ""}`}>x</p>;\n';
  assert.equal(run(input), input);
});

test("throws on a template literal with an unknown interpolation (no tailwind-merge to settle a colour clash)", () => {
  assert.throws(() => run("const a = <p className={`mt-1 ${tone}`}>x</p>;\n"), /cannot resolve className/);
});

test("handles self-closing and multi-line elements", () => {
  assert.equal(
    run('const a = (\n  <p\n    id="d"\n    className="text-sm"\n  />\n);\n'),
    'const a = (\n  <p\n    id="d"\n    className="text-sm text-muted-foreground"\n  />\n);\n',
  );
});

test("ignores other tags and member tags", () => {
  const input = 'const a = <><span>x</span><Foo.p>y</Foo.p><pre>z</pre></>;\n';
  assert.equal(run(input), input);
});

test("throws when the className cannot be read statically", () => {
  assert.throws(() => run("const a = <p className={cls}>x</p>;\n"), /cannot resolve className/);
});

test("throws on a props spread, which may carry its own className", () => {
  assert.throws(() => run("const a = <p {...props}>x</p>;\n"), /spread/);
});

test("preserves CRLF", () => {
  assert.equal(run("const a = <p>Hi</p>;\r\n"), 'const a = <p className="text-muted-foreground">Hi</p>;\r\n');
});
