#!/usr/bin/env node
/**
 * Codemod: coss ui legacy aliases → canonical coss names.
 *
 * coss keeps legacy aliases in its registry files (DialogContent for DialogPopup, DropdownMenu*
 * for Menu*, TabsTrigger for TabsTab, …). App code imports the canonical names, as the coss docs
 * do. For every alias imported from `@khanect/ui` (or a `@khanect/ui/components/*` path), every
 * reference is renamed through the TypeScript rename service (JSX tags, values, shorthand
 * properties), shadowing locals are left alone, and deep imports of renamed component modules
 * (dropdown-menu → menu, …) move to the new path.
 *
 * Mapping: coss-canonical-names.map.json. Throws on name collisions and unsupported import shapes.
 *
 * Usage: node scripts/codemods/coss-canonical-names.mjs <dir>...
 * All files are transformed in memory first; nothing is written if any file fails.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { applyEdits, createService, runCodemod } from "./lib/ts-rename.mjs";

const UI_MODULE_RE = /^@khanect\/ui(?:\/components\/([\w-]+))?$/;

/**
 * @param {string} fileName
 * @param {string} text
 * @param {{ aliases: Record<string, string>, modules: Record<string, string> }} map
 * @returns {string}
 */
export function transformSource(fileName, text, map) {
  const posixName = fileName.replace(/\\/g, "/");
  const { service, virtualName } = createService(posixName, text);
  const sf = service.getProgram().getSourceFile(virtualName);
  const fail = (message) => {
    throw new Error(`${message} in ${fileName}`);
  };

  const uiImports = sf.statements.filter(
    (s) => ts.isImportDeclaration(s) && ts.isStringLiteral(s.moduleSpecifier) && UI_MODULE_RE.test(s.moduleSpecifier.text),
  );
  if (uiImports.length === 0) return text;

  /** @type {{ start: number, end: number, text: string }[]} */
  const edits = [];
  /** @type {[number, number][]} */
  const deletions = [];

  // Canonical names already bound (unaliased) by @khanect/ui imports; an alias that maps onto one is dropped.
  const boundCanonical = new Set();
  for (const decl of uiImports) {
    const named = decl.importClause?.namedBindings;
    if (!decl.importClause || decl.importClause.name || !named || !ts.isNamedImports(named)) {
      if (decl.importClause) fail(`unsupported import shape from "${decl.moduleSpecifier.text}"`);
      continue;
    }
    for (const el of named.elements) {
      if (!el.propertyName && !map.aliases[el.name.text]) boundCanonical.add(el.name.text);
    }
  }

  const uiImportElements = new Set(uiImports.flatMap((d) => d.importClause.namedBindings.elements));
  const declaredElsewhere = (name) => {
    let found = false;
    const visit = (node) => {
      if (found) return;
      const declName =
        (ts.isVariableDeclaration(node) ||
          ts.isFunctionDeclaration(node) ||
          ts.isClassDeclaration(node) ||
          ts.isParameter(node) ||
          ts.isBindingElement(node) ||
          ts.isImportClause(node) ||
          ts.isNamespaceImport(node) ||
          (ts.isImportSpecifier(node) && !uiImportElements.has(node)) ||
          ts.isTypeAliasDeclaration(node) ||
          ts.isInterfaceDeclaration(node) ||
          ts.isEnumDeclaration(node)) &&
        node.name;
      if (declName && ts.isIdentifier(declName) && declName.text === name) found = true;
      ts.forEachChild(node, visit);
    };
    visit(sf);
    return found;
  };

  const inside = (node, pos) => pos >= node.getStart(sf) && pos < node.end;

  for (const decl of uiImports) {
    const spec = decl.moduleSpecifier;
    const moduleName = UI_MODULE_RE.exec(spec.text)[1];
    if (moduleName && map.modules[moduleName]) {
      const quote = spec.getText(sf)[0];
      edits.push({
        start: spec.getStart(sf),
        end: spec.end,
        text: `${quote}@khanect/ui/components/${map.modules[moduleName]}${quote}`,
      });
    }

    const elements = decl.importClause.namedBindings.elements;
    elements.forEach((el, i) => {
      const imported = (el.propertyName ?? el.name).text;
      const canonical = map.aliases[imported];
      if (!canonical) return;
      const typePrefix = el.isTypeOnly ? "type " : "";

      if (el.propertyName) {
        edits.push({ start: el.getStart(sf), end: el.end, text: `${typePrefix}${canonical} as ${el.name.text}` });
        return;
      }

      if (declaredElsewhere(canonical)) fail(`name collision: "${canonical}" is already declared`);
      const locations =
        service.findRenameLocations(virtualName, el.name.getStart(sf), false, false, {
          providePrefixAndSuffixTextForRename: true,
        }) ?? [];
      for (const loc of locations) {
        if (inside(decl, loc.textSpan.start)) continue;
        edits.push({
          start: loc.textSpan.start,
          end: loc.textSpan.start + loc.textSpan.length,
          text: `${loc.prefixText ?? ""}${canonical}${loc.suffixText ?? ""}`,
        });
      }

      if (boundCanonical.has(canonical)) {
        // The canonical name is already imported: drop this specifier and its separator.
        if (i < elements.length - 1) deletions.push([el.getStart(sf), elements[i + 1].getStart(sf)]);
        else if (i > 0) deletions.push([elements[i - 1].end, el.end]);
        else fail(`cannot drop the only specifier "${imported}"`);
      } else {
        boundCanonical.add(canonical);
        edits.push({ start: el.getStart(sf), end: el.end, text: `${typePrefix}${canonical}` });
      }
    });
  }

  return applyEdits(text, edits, deletions, fail);
}

function main(dirs) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const map = JSON.parse(fs.readFileSync(path.join(here, "coss-canonical-names.map.json"), "utf8"));
  runCodemod("coss-canonical-names", dirs, (file, text) => transformSource(file, text, map));
}

// import.meta.main (Node >= 24.2) is true only for the entry module, including when run through a symlink.
if (import.meta.main) {
  main(process.argv.slice(2));
}
