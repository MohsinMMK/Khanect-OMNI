#!/usr/bin/env node
/**
 * Anti-regression guardrail for the migrated web-vite stack.
 *
 * Enforces:
 * 1. No Zod imports in server functions (Valibot only).
 * 2. All createServerFn calls include jwtInterceptorMiddleware and tenantFunctionMiddleware,
 *    with known exceptions for auth and tenant-session bootstrap functions.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const SERVER_FNS_DIR = fileURLToPath(new URL("../apps/web-vite/src/lib/server-fns", import.meta.url));
const EXCEPTIONS = new Set(["auth.ts", "tenant.ts"]);

function* walkDir(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const s = statSync(full);
    if (s.isDirectory()) {
      yield* walkDir(full);
    } else if (s.isFile() && full.endsWith(".ts")) {
      yield full;
    }
  }
}

let hasViolation = false;
const violations = [];

for (const file of walkDir(SERVER_FNS_DIR)) {
  const rel = relative(SERVER_FNS_DIR, file);
  if (rel.startsWith("middleware")) continue;

  const content = readFileSync(file, "utf-8");

  // 1. No Zod
  const zodImport = /import\s+.*\s+from\s+['"]zod['"]/.test(content) || /import\s*\{\s*[^}]*\}\s*from\s+['"]zod['"]/.test(content);
  if (zodImport) {
    hasViolation = true;
    violations.push(`${rel}: imports from 'zod' (use valibot instead)`);
  }

  // 2. Middleware coverage (skip known exceptions)
  const isException = EXCEPTIONS.has(rel.split("/").pop());
  if (!isException) {
    const createServerFnMatches = [...content.matchAll(/createServerFn\s*\(/g)];
    for (let i = 0; i < createServerFnMatches.length; i++) {
      const matchIndex = createServerFnMatches[i].index;
      const slice = content.slice(matchIndex, matchIndex + 800);
      const hasJwt = slice.includes("jwtInterceptorMiddleware");
      const hasTenant = slice.includes("tenantFunctionMiddleware") || slice.includes("platformAdminMiddleware");
      if (!hasJwt || !hasTenant) {
        hasViolation = true;
        violations.push(`${rel}: createServerFn missing ${!hasJwt ? "jwtInterceptorMiddleware" : ""}${!hasJwt && !hasTenant ? " + " : ""}${!hasTenant ? "tenantFunctionMiddleware" : ""}`);
      }
    }
  }
}

if (hasViolation) {
  console.error("Migrated-stack guardrail failed:");
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

console.log("Migrated-stack guardrail passed: no Zod, middleware coverage OK.");
process.exit(0);
