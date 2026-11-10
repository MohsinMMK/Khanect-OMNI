/**
 * Shared helpers for the TypeScript-rename-service codemods in scripts/codemods.
 */

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

/**
 * A single-file LanguageService over `text`, so `findRenameLocations` can rename every reference
 * to an import (JSX tags, values, shorthand properties) without touching shadowing locals.
 * @param {string} posixName
 * @param {string} text
 */
export function createService(posixName, text) {
  const virtualName = `/virtual/source${path.extname(posixName) || ".tsx"}`;
  const host = {
    getScriptFileNames: () => [virtualName],
    getScriptVersion: () => "1",
    getScriptSnapshot: (f) => (f === virtualName ? ts.ScriptSnapshot.fromString(text) : undefined),
    getCurrentDirectory: () => "/virtual",
    getCompilationSettings: () => ({
      jsx: ts.JsxEmit.Preserve,
      noResolve: true,
      noLib: true,
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
    }),
    getDefaultLibFileName: () => "/virtual/lib.d.ts",
    fileExists: (f) => f === virtualName,
    readFile: (f) => (f === virtualName ? text : undefined),
  };
  return { service: ts.createLanguageService(host), virtualName };
}

/**
 * Applies non-overlapping edits back to front. Edits inside a deletion are dropped; duplicate
 * edits collapse; overlapping edits call `fail`.
 * @param {string} text
 * @param {{ start: number, end: number, text: string }[]} edits
 * @param {[number, number][]} deletions
 * @param {(message: string) => never} fail
 */
export function applyEdits(text, edits, deletions, fail) {
  const insideDeletion = (e) => deletions.some(([s, end]) => e.start >= s && e.end <= end);
  const all = [
    ...edits.filter((e) => !insideDeletion(e)),
    ...deletions.map(([start, end]) => ({ start, end, text: "" })),
  ];
  const unique = [...new Map(all.map((e) => [`${e.start}:${e.end}:${e.text}`, e])).values()].sort(
    (a, b) => b.start - a.start || b.end - a.end,
  );
  let out = text;
  let lastStart = Infinity;
  for (const e of unique) {
    if (e.end > lastStart) fail(`overlapping edits at ${e.start}`);
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
    lastStart = e.start;
  }
  return out;
}

/** @param {string} dir */
export function* walkFiles(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === "dist" || ent.name.startsWith(".")) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* walkFiles(full);
    else if (/\.tsx?$/.test(ent.name) && !ent.name.endsWith(".d.ts")) yield full;
  }
}

/**
 * Atomic codemod CLI: transforms every file under `dirs` in memory, and writes only if none failed.
 * @param {string} name codemod name for messages
 * @param {string[]} dirs
 * @param {(file: string, text: string) => string} transform receives the absolute path
 */
export function runCodemod(name, dirs, transform) {
  if (dirs.length === 0) {
    console.error(`Usage: node scripts/codemods/${name}.mjs <dir>...`);
    process.exit(2);
  }
  const root = process.cwd();
  const changes = [];
  const errors = [];
  for (const dir of dirs) {
    for (const file of walkFiles(path.resolve(dir))) {
      const rel = path.relative(root, file).replace(/\\/g, "/");
      const text = fs.readFileSync(file, "utf8");
      try {
        const out = transform(file, text);
        if (out !== text) changes.push({ file, rel, out });
      } catch (error) {
        errors.push(error.message);
      }
    }
  }
  if (errors.length > 0) {
    console.error(`${name}: ${errors.length} file(s) failed; nothing written.`);
    for (const message of errors) console.error(`  ${message}`);
    process.exit(1);
  }
  for (const { file, rel, out } of changes) {
    fs.writeFileSync(file, out);
    console.log(`  rewrote ${rel}`);
  }
  console.log(`${name}: ${changes.length} file(s) rewritten.`);
}
