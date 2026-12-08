import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vite-plus/test";

const appDir = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(readFileSync(resolve(appDir, "../package.json"), "utf8")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

const BANNED_PACKAGES = ["sonner", "cmdk", "react-day-picker", "input-otp"];
// Component paths that coss renamed or does not ship. Sheet stays in the registry only because the
// coss sidebar uses it; app code uses Drawer (coss marks Sheet as legacy).
const REMOVED_PATHS = [
  "sheet",
  "dropdown-menu",
  "hover-card",
  "button-group",
  "input-otp",
  "native-select",
  "item",
  "sonner",
  "direction",
  "use-mobile",
  "aspect-ratio",
  "attachment",
  "bento-grid",
  "bubble",
  "carousel",
  "marker",
  "menubar",
  "message",
  "message-scroller",
  "navigation-menu",
  "resizable",
];
// coss keeps legacy aliases in its registry files; the app uses the canonical names. Same map the
// canonical-names codemod applies.
const LEGACY_ALIASES = Object.keys(
  (
    JSON.parse(
      readFileSync(
        resolve(appDir, "../../../scripts/codemods/coss-canonical-names.map.json"),
        "utf8",
      ),
    ) as { aliases: Record<string, string> }
  ).aliases,
);

function* sourceFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* sourceFiles(full);
    else if (/\.tsx?$/.test(entry.name)) yield full;
  }
}

/** Vendored kloq ships its own copies of the coss parts; kloq-vendor.test.ts guards it instead. */
const files = [...sourceFiles(appDir)]
  .map((file) => ({
    rel: relative(appDir, file).replaceAll("\\", "/"),
    text: readFileSync(file, "utf8"),
    file,
  }))
  .filter(({ rel }) => !rel.startsWith("components/kloq/"));
const sourceOnly = files.filter(({ rel }) => !/\.test\.tsx?$/.test(rel));

function parse(file: string, text: string) {
  return ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
}

/** Named bindings a file imports or re-exports (`export { X } from "…"`), with their module. */
function uiImports(sf: ts.SourceFile) {
  const imports: { module: string; name: string; local: string }[] = [];
  for (const st of sf.statements) {
    if (
      ts.isExportDeclaration(st) &&
      st.moduleSpecifier &&
      ts.isStringLiteral(st.moduleSpecifier) &&
      st.exportClause &&
      ts.isNamedExports(st.exportClause)
    ) {
      for (const el of st.exportClause.elements) {
        imports.push({
          module: st.moduleSpecifier.text,
          name: (el.propertyName ?? el.name).text,
          local: el.name.text,
        });
      }
      continue;
    }
    if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier)) continue;
    const module = st.moduleSpecifier.text;
    const named = st.importClause?.namedBindings;
    if (named && ts.isNamedImports(named)) {
      for (const el of named.elements) {
        imports.push({ module, name: (el.propertyName ?? el.name).text, local: el.name.text });
      }
    } else {
      imports.push({ module, name: "", local: "" });
    }
  }
  return imports;
}

describe("app uses the coss primitives", () => {
  it("no app file imports sonner, cmdk, react-day-picker or input-otp", () => {
    const offenders = files
      .filter(({ text }) =>
        BANNED_PACKAGES.some((pkg) =>
          new RegExp(`(from |mock\\()["']${pkg}(/[^"']*)?["']`).test(text),
        ),
      )
      .map(({ rel }) => rel);

    expect(offenders).toEqual([]);
  });

  it("the web app does not depend on the replaced libraries", () => {
    const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };

    expect(BANNED_PACKAGES.filter((pkg) => pkg in deps)).toEqual([]);
  });

  it("no app file imports a removed or renamed component path", () => {
    const pathRe = new RegExp(
      `["']@khanect/ui/(components|hooks)/(${REMOVED_PATHS.join("|")})["']`,
    );
    const offenders = files.filter(({ text }) => pathRe.test(text)).map(({ rel }) => rel);

    expect(offenders).toEqual([]);
  });

  it("no app file imports a coss legacy alias or a Sheet part", () => {
    const offenders = files.flatMap(({ rel, file, text }) =>
      uiImports(parse(file, text))
        .filter(({ module }) => module.startsWith("@khanect/ui"))
        .filter(({ name }) => LEGACY_ALIASES.includes(name) || /^Sheet[A-Z]?/.test(name))
        .map(({ name }) => `${rel}: ${name}`),
    );

    expect(offenders).toEqual([]);
  });

  it("every Select passes items, so the trigger shows labels instead of raw values", () => {
    const offenders: string[] = [];
    for (const { rel, file, text } of sourceOnly) {
      const sf = parse(file, text);
      const selectLocals = new Set(
        uiImports(sf)
          .filter(({ module, name }) => module.startsWith("@khanect/ui") && name === "Select")
          .map(({ local }) => local),
      );
      if (selectLocals.size === 0) continue;
      const visit = (node: ts.Node) => {
        if (
          (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
          selectLocals.has(node.tagName.getText(sf))
        ) {
          const hasItems = node.attributes.properties.some(
            (attr) =>
              ts.isJsxSpreadAttribute(attr) ||
              (ts.isJsxAttribute(attr) && attr.name.getText(sf) === "items"),
          );
          if (!hasItems) {
            const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
            offenders.push(`${rel}:${line + 1}`);
          }
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);
    }

    expect(offenders).toEqual([]);
  });

  it("every Dialog with a header puts its body in DialogPanel (coss DialogPopup has no padding of its own)", () => {
    // Full-bleed media dialogs opt out explicitly.
    const FULL_BLEED = new Set(["components/patient/modals/VideoCallDialog.tsx"]);
    const offenders = sourceOnly
      .filter(
        ({ rel, text }) =>
          !FULL_BLEED.has(rel) && /<DialogPopup\b/.test(text) && /<DialogHeader\b/.test(text),
      )
      .filter(({ text }) => !/<DialogPanel\b/.test(text))
      .map(({ rel }) => rel);

    expect(offenders).toEqual([]);
  });

  it("the web app uses the coss Select, never a raw <select>", () => {
    const offenders = sourceOnly.filter(({ text }) => /<select\b/.test(text)).map(({ rel }) => rel);

    expect(offenders).toEqual([]);
  });
});
