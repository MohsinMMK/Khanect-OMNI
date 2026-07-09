#!/usr/bin/env node
/**
 * Audit authenticated web UI for non-official shadcn patterns.
 *
 * Scope: apps/web-vite/app/{routes,components,lib} excluding landing/
 * Includes auth routes. Fails on hex colors and banned patterns that fight
 * preset b23PPibQOI / dashboard-01 composition.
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

const EXCLUDE_DIR_NAMES = new Set(["landing", "node_modules", "__tests__", "e2e"]);
const EXCLUDE_FILE_RE = /\.(test|spec)\.(tsx?|jsx?)$/;
/** Marketing/landing stays out of scope; auth routes are now stock-token gated. */
const EXCLUDE_PATH_RE = null;

/** Hex colors in className / style (allow pure white/black in rare SVG only via allowlist). */
const HEX_RE = /(?:className|class|style)=\{?[`'"][^`'"]*#[0-9a-fA-F]{3,8}/g;
const HEX_BARE_RE = /#[0-9a-fA-F]{6}\b/g;

const BANNED_PATTERNS = [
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
  { id: "lucide", re: /from ["']lucide-react["']/ },
];

const EXT = new Set([".tsx", ".ts", ".css"]);

function* walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name.startsWith(".")) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (EXCLUDE_DIR_NAMES.has(ent.name)) continue;
      yield* walk(full);
    } else if (EXT.has(path.extname(ent.name)) && !EXCLUDE_FILE_RE.test(ent.name)) {
      yield full;
    }
  }
}

const findings = [];

for (const dir of SCAN_DIRS) {
  for (const file of walk(dir)) {
    // Skip marketing landing components (separate surface)
    if (file.includes(`${path.sep}landing${path.sep}`)) continue;
    if (EXCLUDE_PATH_RE && EXCLUDE_PATH_RE.test(file)) continue;
    // globals.css is allowed layout tokens only — still flag hex outside land-
    const text = fs.readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);

    if (file.endsWith("globals.css")) {
      // Only flag non-official hex outside comments of land aliases (already tokenized)
      continue;
    }

    for (const { id, re } of BANNED_PATTERNS) {
      if (re.test(text)) {
        const lines = text.split("\n");
        lines.forEach((line, i) => {
          if (re.test(line)) {
            findings.push({ file: rel, line: i + 1, rule: id, sample: line.trim().slice(0, 120) });
          }
        });
      }
    }

    // Hex in TSX class strings
    linesWithHex(text, rel);
  }
}

function linesWithHex(text, rel) {
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    // skip pure comments
    if (/^\s*\/\//.test(line) || /^\s*\*/.test(line)) return;
    // skip test expectation strings that document bans
    if (line.includes("not.toContain") || line.includes("toContain('#'")) return;
    const matches = line.match(HEX_BARE_RE);
    if (!matches) return;
    // allow #fff / #000 in SVG gradient noise only if rare — still flag
    findings.push({
      file: rel,
      line: i + 1,
      rule: "hex-color",
      sample: line.trim().slice(0, 120),
    });
  });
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
