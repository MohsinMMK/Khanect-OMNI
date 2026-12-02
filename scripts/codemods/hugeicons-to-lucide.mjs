#!/usr/bin/env node
/**
 * Codemod: Hugeicons → lucide-react (coss ui icon convention).
 *
 * Handles two source shapes:
 * - App files importing the old wrapper (`…/icons/hugeicons`): every reference to an
 *   imported icon is renamed via the TypeScript rename service (JSX tags, icons passed as
 *   values, shorthand object properties), and the import moves to `lucide-react`.
 * - `packages/ui` files using `<HugeiconsIcon icon={X} … />` from `@hugeicons/react`:
 *   the element becomes `<LucideX … />`.
 * In both, `weight` props (ignored by the wrapper) and `strokeWidth={2}` (lucide's default)
 * are dropped from renamed icon elements.
 *
 * Mapping lives in hugeicons-to-lucide.map.json (verified against lucide-react exports).
 * The transform throws on anything it cannot rewrite safely: unmapped icons, name
 * collisions, non-literal `icon` props, and default or namespace imports.
 *
 * Usage: node scripts/codemods/hugeicons-to-lucide.mjs <dir>...
 * All files are transformed in memory first; nothing is written if any file fails.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { applyEdits, createService, runCodemod } from "./lib/ts-rename.mjs";

const WRAPPER_MODULE_RE = /(^|\/)icons\/hugeicons$/;
const HUGEICONS_REACT = "@hugeicons/react";
const HUGEICONS_ICONS = "@hugeicons/core-free-icons";
const LUCIDE = "lucide-react";
/** Wrapper type exports and their lucide-react equivalents. */
const TYPE_MAP = {
  Icon: "LucideIcon",
  HugeiconsCompatibilityIcon: "LucideIcon",
  IconProps: "LucideProps",
  HugeiconsCompatibilityProps: "LucideProps",
};
const MAX_IMPORT_LINE = 100;

/**
 * @param {string} fileName absolute or repo-relative path (used for call-site overrides and errors)
 * @param {string} text file contents
 * @param {{ wrapper: Record<string, { lucide: string }>, ui: Record<string, { lucide: string }>, callSiteOverrides?: { source: string, lucide: string, files: string[] }[] }} map
 * @returns {string} transformed contents (identical to `text` when the file has no Hugeicons imports)
 */
export function transformSource(fileName, text, map) {
  const posixName = fileName.replace(/\\/g, "/");
  const { service, virtualName } = createService(posixName, text);
  const sf = service.getProgram().getSourceFile(virtualName);
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const fail = (message) => {
    throw new Error(`${message} in ${fileName}`);
  };

  const moduleOf = (stmt) => (ts.isImportDeclaration(stmt) ? stmt.moduleSpecifier.text : null);
  const isIconModule = (mod) => WRAPPER_MODULE_RE.test(mod) || mod === HUGEICONS_REACT || mod === HUGEICONS_ICONS;
  for (const stmt of sf.statements) {
    if (ts.isExportDeclaration(stmt) && stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier) && isIconModule(stmt.moduleSpecifier.text)) {
      fail(`unsupported re-export from "${stmt.moduleSpecifier.text}"`);
    }
  }
  const iconImports = sf.statements.filter((s) => {
    const mod = moduleOf(s);
    return mod !== null && isIconModule(mod);
  });
  if (iconImports.length === 0) return text;
  const lucideImports = sf.statements.filter((s) => moduleOf(s) === LUCIDE);

  /** @type {{ local: string, newName: string, isType: boolean, node: ts.Identifier }[]} */
  const bindings = [];
  let hugeiconsTag = null;
  let hugeiconsNode = null;

  for (const decl of iconImports) {
    const mod = moduleOf(decl);
    const clause = decl.importClause;
    if (!clause || clause.name || !clause.namedBindings || !ts.isNamedImports(clause.namedBindings)) {
      fail(`unsupported import shape from "${mod}"`);
    }
    for (const el of clause.namedBindings.elements) {
      const imported = (el.propertyName ?? el.name).text;
      const local = el.name.text;
      if (mod === HUGEICONS_REACT) {
        if (imported !== "HugeiconsIcon") fail(`unsupported import "${imported}" from "${mod}"`);
        hugeiconsTag = local;
        hugeiconsNode = el.name;
        continue;
      }
      let newName;
      let isType = clause.isTypeOnly || el.isTypeOnly;
      if (mod === HUGEICONS_ICONS) {
        newName = map.ui[imported]?.lucide;
      } else if (TYPE_MAP[imported]) {
        newName = TYPE_MAP[imported];
        isType = true;
      } else {
        newName = overrideFor(map, imported, posixName) ?? map.wrapper[imported]?.lucide;
      }
      if (!newName) fail(`unmapped icon "${imported}"`);
      bindings.push({ local, newName, isType, node: el.name });
    }
  }

  const removedRanges = [...iconImports, ...lucideImports].map((d) => [d.getStart(sf), d.end]);
  const inRemoved = (pos) => removedRanges.some(([s, e]) => pos >= s && pos < e);

  /** @type {{ start: number, end: number, text: string }[]} */
  const edits = [];
  /** @type {[number, number][]} */
  const deletions = [];
  const ownReferences = new Set();
  const renameLocations = (node) =>
    service.findRenameLocations(virtualName, node.getStart(sf), false, false, {
      providePrefixAndSuffixTextForRename: true,
    }) ?? [];
  // Positions that really refer to the HugeiconsIcon import (not a shadowing local of the same name).
  const hugeiconsRefs = new Set(hugeiconsNode ? renameLocations(hugeiconsNode).map((loc) => loc.textSpan.start) : []);

  for (const b of bindings) {
    for (const loc of renameLocations(b.node)) {
      ownReferences.add(loc.textSpan.start);
      if (inRemoved(loc.textSpan.start) || b.local === b.newName) continue;
      edits.push({
        start: loc.textSpan.start,
        end: loc.textSpan.start + loc.textSpan.length,
        text: `${loc.prefixText ?? ""}${b.newName}${loc.suffixText ?? ""}`,
      });
    }
  }

  const valueLocals = new Map(bindings.filter((b) => !b.isType).map((b) => [b.local, b]));
  const handledHugeiconsTags = new Set();

  const isDefaultStrokeWidth = (attr) =>
    attr.name.getText(sf) === "strokeWidth" &&
    attr.initializer &&
    ts.isJsxExpression(attr.initializer) &&
    attr.initializer.expression &&
    ts.isNumericLiteral(attr.initializer.expression) &&
    attr.initializer.expression.text === "2";

  const visitElement = (el, closing) => {
    if (!ts.isIdentifier(el.tagName)) return;
    const tag = el.tagName.text;
    const attrs = el.attributes.properties.filter(ts.isJsxAttribute);
    if (hugeiconsTag && tag === hugeiconsTag && hugeiconsRefs.has(el.tagName.getStart(sf))) {
      const iconAttr = attrs.find((a) => a.name.getText(sf) === "icon");
      const expr = iconAttr?.initializer && ts.isJsxExpression(iconAttr.initializer) ? iconAttr.initializer.expression : null;
      const binding =
        expr && ts.isIdentifier(expr) && ownReferences.has(expr.getStart(sf))
          ? bindings.find((b) => b.local === expr.text && !b.isType)
          : null;
      if (!binding) fail(`unsupported <${tag}> icon prop (must be an imported Hugeicons identifier)`);
      for (const tagNode of [el.tagName, closing?.tagName].filter(Boolean)) {
        handledHugeiconsTags.add(tagNode.getStart(sf));
        edits.push({ start: tagNode.getStart(sf), end: tagNode.end, text: binding.newName });
      }
      for (const attr of attrs) {
        if (attr === iconAttr || isDefaultStrokeWidth(attr)) deletions.push([attr.pos, attr.end]);
      }
      return;
    }
    if (valueLocals.has(tag) && ownReferences.has(el.tagName.getStart(sf))) {
      for (const attr of attrs) {
        if (attr.name.getText(sf) === "weight" || isDefaultStrokeWidth(attr)) deletions.push([attr.pos, attr.end]);
      }
    }
  };

  const newNames = new Set(bindings.map((b) => b.newName));
  const lucideLocals = new Set(
    lucideImports.flatMap((d) =>
      d.importClause?.namedBindings && ts.isNamedImports(d.importClause.namedBindings)
        ? d.importClause.namedBindings.elements.map((e) => e.name.text)
        : [],
    ),
  );

  const isNonReferenceName = (node) => {
    const p = node.parent;
    return (
      (ts.isPropertyAccessExpression(p) && p.name === node) ||
      ((ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isPropertyDeclaration(p) || ts.isMethodDeclaration(p)) &&
        p.name === node) ||
      ts.isJsxAttribute(p) ||
      (ts.isQualifiedName(p) && p.right === node)
    );
  };

  // JSX elements first so HugeiconsIcon tags are marked handled before identifiers are checked.
  const collectJsx = (node) => {
    if (ts.isJsxSelfClosingElement(node)) visitElement(node, null);
    else if (ts.isJsxElement(node)) visitElement(node.openingElement, node.closingElement);
    ts.forEachChild(node, collectJsx);
  };
  ts.forEachChild(sf, collectJsx);
  const checkIdentifiers = (node) => {
    if (ts.isIdentifier(node)) {
      const start = node.getStart(sf);
      if (hugeiconsRefs.has(start) && !inRemoved(start) && !handledHugeiconsTags.has(start)) {
        fail(`unsupported use of ${hugeiconsTag} outside a JSX tag`);
      }
      if (
        newNames.has(node.text) &&
        !lucideLocals.has(node.text) &&
        !inRemoved(start) &&
        !ownReferences.has(start) &&
        !isNonReferenceName(node)
      ) {
        fail(`name collision: "${node.text}" is already declared or referenced`);
      }
    }
    ts.forEachChild(node, checkIdentifiers);
  };
  ts.forEachChild(sf, checkIdentifiers);

  // Rebuild the lucide-react import in place of the first removed import.
  const removedDecls = [...iconImports, ...lucideImports].sort((a, b) => a.getStart(sf) - b.getStart(sf));
  const first = removedDecls[0];
  const quote = first.moduleSpecifier.getText(sf)[0];
  const semi = first.getText(sf).trimEnd().endsWith(";") ? ";" : "";
  const specifiers = new Map();
  const addSpecifier = (name, isType, textOverride) => {
    const existing = specifiers.get(name);
    if (existing && !existing.isType) return;
    specifiers.set(name, { name, isType: existing ? existing.isType && isType : isType, text: textOverride ?? name });
  };
  for (const d of lucideImports) {
    const clause = d.importClause;
    if (!clause || clause.name || !clause.namedBindings || !ts.isNamedImports(clause.namedBindings)) {
      fail(`unsupported existing "${LUCIDE}" import shape`);
    }
    for (const el of clause.namedBindings.elements) {
      const text = el.propertyName ? `${el.propertyName.text} as ${el.name.text}` : el.name.text;
      addSpecifier(el.name.text, clause.isTypeOnly || el.isTypeOnly, text);
    }
  }
  for (const b of bindings) addSpecifier(b.newName, b.isType);
  const sorted = [...specifiers.values()].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const allTypes = sorted.every((s) => s.isType);
  const parts = sorted.map((s) => (s.isType && !allTypes ? `type ${s.text}` : s.text));
  const keyword = allTypes ? "import type" : "import";
  const from = `from ${quote}${LUCIDE}${quote}${semi}`;
  let importText = `${keyword} { ${parts.join(", ")} } ${from}`;
  if (importText.length > MAX_IMPORT_LINE) {
    importText = `${keyword} {${eol}${parts.map((p) => `  ${p},${eol}`).join("")}} ${from}`;
  }
  edits.push({ start: first.getStart(sf), end: first.end, text: importText });
  for (const d of removedDecls.slice(1)) {
    if (ts.getLeadingCommentRanges(text, d.pos)?.length) {
      fail(`comment attached to removed import from "${d.moduleSpecifier.text}" (move or delete it by hand)`);
    }
    let end = d.end;
    if (text.startsWith("\r\n", end)) end += 2;
    else if (text[end] === "\n") end += 1;
    edits.push({ start: d.getStart(sf), end, text: "" });
  }

  return applyEdits(text, edits, deletions, fail);
}

function overrideFor(map, imported, posixName) {
  const hit = (map.callSiteOverrides ?? []).find(
    (o) => o.source === imported && o.files.some((f) => posixName === f || posixName.endsWith(`/${f}`)),
  );
  return hit?.lucide;
}

function main(dirs) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const map = JSON.parse(fs.readFileSync(path.join(here, "hugeicons-to-lucide.map.json"), "utf8"));
  // Absolute path: call-site overrides match by path suffix, whatever the cwd.
  runCodemod("hugeicons-to-lucide", dirs, (file, text) => transformSource(file, text, map));
}

// import.meta.main (Node >= 24.2) is true only for the entry module, including when run through a symlink.
if (import.meta.main) {
  main(process.argv.slice(2));
}
