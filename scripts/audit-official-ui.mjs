#!/usr/bin/env node
/**
 * Audit authenticated web UI for non-official shadcn patterns.
 *
 * Scope: apps/web-vite/app/{routes,components,lib} excluding landing/
 * Includes auth routes. Fails on hex colors, raw palette colours (bg-black, text-white, …),
 * non-lucide icon imports, and banned patterns that fight the coss ui theme.
 *
 * Usage:
 *   node scripts/audit-official-ui.mjs
 *   node scripts/audit-official-ui.mjs --strict   # exit 1 on findings
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const APP = path.join(ROOT, "apps/web-vite/app");

const SCAN_DIRS = [
  path.join(APP, "routes"),
  path.join(APP, "components"),
  path.join(APP, "lib"),
];

/** `kloq` is vendored (shadcn add @kloq/kloq); apps/web-vite/app/test/kloq-vendor.test.ts guards it. */
const EXCLUDE_DIR_NAMES = new Set(["landing", "kloq", "node_modules", "__tests__", "e2e"]);
const EXCLUDE_FILE_RE = /\.(test|spec)\.(tsx?|jsx?)$/;
/** Marketing/landing stays out of scope; auth routes are now stock-token gated. */
const EXCLUDE_PATH_RE = null;

/** Hex colors in className / style (allow pure white/black in rare SVG only via allowlist). */
const HEX_RE = /(?:className|class|style)=\{?[`'"][^`'"]*#[0-9a-fA-F]{3,8}/g;
const HEX_BARE_RE = /#[0-9a-fA-F]{6}\b/g;

export const RULES = [
  { id: "space-y", re: /\bspace-y-/ },
  { id: "space-x", re: /\bspace-x-/ },
  { id: "asChild", re: /\basChild\b/ },
  { id: "bg-emerald", re: /\bbg-emerald-/ },
  { id: "text-emerald", re: /\btext-emerald-/ },
  { id: "bg-amber", re: /\bbg-amber-/ },
  { id: "text-amber", re: /\btext-amber-/ },
  { id: "bg-sky-", re: /\bbg-sky-/ },
  { id: "text-sky-", re: /\btext-sky-/ },
  { id: "bg-rose-", re: /\bbg-rose-/ },
  { id: "text-rose-", re: /\btext-rose-/ },
  { id: "bg-violet-", re: /\bbg-violet-/ },
  { id: "text-violet-", re: /\btext-violet-/ },
  { id: "bg-orange-", re: /\bbg-orange-/ },
  { id: "text-orange-", re: /\btext-orange-/ },
  { id: "text-success", re: /\btext-success\b/ },
  { id: "bg-success", re: /\bbg-success\b/ },
  { id: "text-warning", re: /\btext-warning\b/ },
  { id: "bg-warning", re: /\bbg-warning\b/ },
  { id: "text-info", re: /\btext-info\b/ },
  { id: "bg-info", re: /\bbg-info\b/ },
  // Stock Badge/Button variants only: default | secondary | outline | destructive | ghost | link
  { id: "variant-success", re: /variant=["']success["']/ },
  { id: "variant-warning", re: /variant=["']warning["']/ },
  { id: "variant-critical", re: /variant=["']critical["']/ },
  { id: "variant-normal", re: /variant=["']normal["']/ },
  // Ternary / expression on the same line — only flag branch *values*, not
  // comparisons like severity === "critical" ? "destructive" : "outline".
  {
    id: "variant-expr-invalid",
    re: /\bvariant=\{(?:\s*["'](?:success|warning|critical|normal)["']|[^}\n]*[?:]\s*["'](?:success|warning|critical|normal)["'])/,
  },
  { id: "custom-glow-shadow", re: /shadow-\[0_0_/ },
  // Raw palette colours ignore the light/dark theme: use semantic tokens (bg-background, bg-muted,
  // text-foreground, text-muted-foreground, text-destructive, chart-*) instead.
  // Matches bg-black, hover:text-white/70, border-t-white, fill-blue-200; not bg-background.
  {
    id: "raw-palette-color",
    re: /(?<![\w-])(?:bg|text|border(?:-[xytrblse])?|ring|fill|stroke)-(?:black|white|gray|slate|zinc|neutral|stone|red|green|blue|yellow)(?=$|[^\w-]|-\d)/,
  },
  // Icons: lucide-react only (coss ui convention), imported directly as `…Icon` names.
  { id: "hugeicons-import", re: /from ["']@hugeicons\// },
  { id: "icon-wrapper-import", re: /from ["'][^"']*\bicons\/hugeicons["']/ },
  // Primitives: coss Toast, Command and Calendar replace sonner, cmdk and react-day-picker.
  { id: "sonner-import", re: /from ["']sonner["']/ },
  { id: "cmdk-import", re: /from ["']cmdk["']/ },
  { id: "react-day-picker-import", re: /from ["']react-day-picker(\/[^"']*)?["']/ },
  // Cal Sans typography guide: no letter-spacing on headings or body.
  { id: "tracking-tight", re: /\btracking-tight(er)?\b/ },
  // Base UI sets data-open/data-closed/data-starting-style, never Radix's data-state, so these never apply.
  { id: "radix-data-state", re: /data-\[state=/ },
];

/**
 * Returns one violation per (line, rule) match in `text`.
 * @param {string} text
 * @returns {{ id: string, line: number, sample: string }[]}
 */
export function findViolations(text) {
  const violations = [];
  text.split("\n").forEach((line, i) => {
    for (const { id, re } of RULES) {
      if (re.test(line)) violations.push({ id, line: i + 1, sample: line.trim().slice(0, 120) });
    }
  });
  return violations;
}

const EXT = new Set([".tsx", ".ts", ".css"]);

/** Every file the audit reads under `dir`. */
export function* auditedFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith(".")) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (EXCLUDE_DIR_NAMES.has(ent.name)) continue;
      yield* auditedFiles(full);
    } else if (EXT.has(path.extname(ent.name)) && !EXCLUDE_FILE_RE.test(ent.name)) {
      yield full;
    }
  }
}

function hexFindings(text, rel) {
  const findings = [];
  text.split("\n").forEach((line, i) => {
    // skip pure comments
    if (/^\s*\/\//.test(line) || /^\s*\*/.test(line)) return;
    // skip test expectation strings that document bans
    if (line.includes("not.toContain") || line.includes("toContain('#'")) return;
    if (!line.match(HEX_BARE_RE)) return;
    findings.push({ file: rel, line: i + 1, rule: "hex-color", sample: line.trim().slice(0, 120) });
  });
  return findings;
}

function main() {
  const findings = [];

  for (const dir of SCAN_DIRS) {
    for (const file of auditedFiles(dir)) {
      // Skip marketing landing components (separate surface)
      if (file.includes(`${path.sep}landing${path.sep}`)) continue;
      if (EXCLUDE_PATH_RE && EXCLUDE_PATH_RE.test(file)) continue;
      // globals.css holds layout tokens only
      if (file.endsWith("globals.css")) continue;

      const text = fs.readFileSync(file, "utf8");
      const rel = path.relative(ROOT, file);

      for (const { id, line, sample } of findViolations(text)) {
        findings.push({ file: rel, line, rule: id, sample });
      }
      findings.push(...hexFindings(text, rel));
    }
  }

  // Dedupe
  const key = (f) => `${f.file}:${f.line}:${f.rule}`;
  const unique = [...new Map(findings.map((f) => [key(f), f])).values()];

  const strict = process.argv.includes("--strict");

  if (unique.length === 0) {
    console.log("Official UI audit: clean (no banned patterns in app UI; landing excluded).");
    process.exit(0);
  }

  console.log(`Official UI audit: ${unique.length} finding(s)\n`);
  for (const f of unique.slice(0, 80)) {
    console.log(`${f.file}:${f.line}  [${f.rule}]  ${f.sample}`);
  }
  if (unique.length > 80) console.log(`… and ${unique.length - 80} more`);

  if (strict) {
    console.error("\nRe-run without --strict to list only. Fix findings before CI gate.");
    process.exit(1);
  }

  process.exit(0);
}

// import.meta.main (Node >= 24.2) is true only for the entry module, including when run through a symlink.
if (import.meta.main) {
  main();
}
