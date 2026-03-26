#!/usr/bin/env node
/**
 * Anti-regression guardrail for the Phase 25 migrated stack.
 *
 * Checks two invariants:
 *
 * 1. No Zod imports in migrated-stack packages/apps:
 *    `apps/web-vite` and `packages/data-layer` must not import from 'zod'.
 *
 * 2. Tenant + audit middleware coverage for server functions:
 *    Every server function file under `apps/web-vite/app/lib/server-fns/`
 *    that calls `createServerFn` with method POST must have
 *    `auditMutationMiddleware` in its middleware chain.
 *    Every such file that calls `createServerFn` must reference
 *    `tenantFunctionMiddleware` (protected functions derive tenant from
 *    middleware, not from untrusted client input).
 *
 * Exit 0 = all checks pass
 * Exit 1 = at least one violation found (details printed to stderr)
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Recursively collect .ts / .tsx source files under a directory, skipping
 *  node_modules, dist, and .d.ts declaration files. */
function collectSourceFiles(dir) {
  const results = []
  if (!fs.existsSync(dir)) return results

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.turbo', '.git', '.next', 'build', 'coverage', 'out', '.expo'].includes(entry.name)) continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath))
    } else if (
      (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
      !entry.name.endsWith('.d.ts')
    ) {
      results.push(fullPath)
    }
  }
  return results
}

// ---------------------------------------------------------------------------
// Check 1 — No Zod imports in migrated-stack code
// ---------------------------------------------------------------------------

const ZOD_IMPORT_RE = /(?:^|\n)\s*(?:import|require)\s*(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)\s*from\s*['"]zod['"]/

const MIGRATED_DIRS = [
  path.join(ROOT, 'apps', 'web-vite'),
  path.join(ROOT, 'packages', 'data-layer'),
]

const ZOD_EXCLUDE_PATTERNS = [
  // test files may import zod to assert absence of usage — allow them
  /\.test\.(ts|tsx)$/,
  // this guardrail script itself
  /check-migrated-stack-validators\.mjs$/,
]

function checkZodAbsence() {
  const violations = []

  for (const dir of MIGRATED_DIRS) {
    const files = collectSourceFiles(dir)
    for (const file of files) {
      if (ZOD_EXCLUDE_PATTERNS.some((p) => p.test(file))) continue
      const content = fs.readFileSync(file, 'utf8')
      if (ZOD_IMPORT_RE.test(content)) {
        violations.push(path.relative(ROOT, file))
      }
    }
  }

  return violations
}

// ---------------------------------------------------------------------------
// Check 2 — Server function middleware coverage
// ---------------------------------------------------------------------------

const SERVER_FNS_DIR = path.join(ROOT, 'apps', 'web-vite', 'app', 'lib', 'server-fns')

// Files that are middleware definitions themselves, not server function callers
const MIDDLEWARE_SUBDIR = path.join(SERVER_FNS_DIR, 'middleware')

const SERVER_FN_CALL_RE = /createServerFn\s*\(/
const MUTATION_FN_RE = /createServerFn\s*\(\s*\{\s*method\s*:\s*['"]POST['"]/
const TENANT_MIDDLEWARE_RE = /tenantFunctionMiddleware/
const AUDIT_MIDDLEWARE_RE = /auditMutationMiddleware/

// Files that perform their own direct auth resolution (i.e., they ARE the
// session bootstrapper and do not need to consume tenantFunctionMiddleware).
// These resolve the session from Supabase Auth inline and do not depend on
// a pre-established tenant context in middleware.
const DIRECT_AUTH_RESOLVER_RE = /supabase\.auth\.getUser\s*\(/

function checkServerFnMiddleware() {
  const tenantViolations = []
  const auditViolations = []

  if (!fs.existsSync(SERVER_FNS_DIR)) {
    // Directory not present — nothing to check
    return { tenantViolations, auditViolations }
  }

  const files = collectSourceFiles(SERVER_FNS_DIR).filter(
    (f) => !f.startsWith(MIDDLEWARE_SUBDIR),
  )

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8')
    const relFile = path.relative(ROOT, file)

    // Skip test files
    if (file.endsWith('.test.ts') || file.endsWith('.test.tsx')) continue

    // If file defines server functions but lacks tenant middleware AND is not
    // itself a direct auth resolver (session bootstrapper).
    if (
      SERVER_FN_CALL_RE.test(content) &&
      !TENANT_MIDDLEWARE_RE.test(content) &&
      !DIRECT_AUTH_RESOLVER_RE.test(content)
    ) {
      tenantViolations.push(relFile)
    }

    // If file defines mutation (POST) server functions but lacks audit middleware
    if (MUTATION_FN_RE.test(content) && !AUDIT_MIDDLEWARE_RE.test(content)) {
      auditViolations.push(relFile)
    }
  }

  return { tenantViolations, auditViolations }
}

// ---------------------------------------------------------------------------
// Run all checks
// ---------------------------------------------------------------------------

let exitCode = 0

console.log('Running migrated-stack validator checks...\n')

// Check 1
const zodViolations = checkZodAbsence()
if (zodViolations.length > 0) {
  exitCode = 1
  console.error('[FAIL] Zod imports found in migrated-stack code:')
  for (const v of zodViolations) {
    console.error(`  - ${v}`)
  }
  console.error(
    '\nMigrated-stack code (apps/web-vite, packages/data-layer) must use Valibot, not Zod.',
  )
  console.error('')
} else {
  console.log('[PASS] No Zod imports in apps/web-vite or packages/data-layer.')
}

// Check 2
const { tenantViolations, auditViolations } = checkServerFnMiddleware()

if (tenantViolations.length > 0) {
  exitCode = 1
  console.error('[FAIL] Server functions without tenantFunctionMiddleware:')
  for (const v of tenantViolations) {
    console.error(`  - ${v}`)
  }
  console.error(
    '\nAll createServerFn usages in apps/web-vite/app/lib/server-fns/ must reference tenantFunctionMiddleware.',
  )
  console.error('')
} else {
  console.log('[PASS] All server functions reference tenantFunctionMiddleware.')
}

if (auditViolations.length > 0) {
  exitCode = 1
  console.error('[FAIL] POST (mutation) server functions without auditMutationMiddleware:')
  for (const v of auditViolations) {
    console.error(`  - ${v}`)
  }
  console.error(
    '\nAll POST createServerFn usages in apps/web-vite/app/lib/server-fns/ must reference auditMutationMiddleware.',
  )
  console.error('')
} else {
  console.log('[PASS] All mutation server functions reference auditMutationMiddleware.')
}

if (exitCode === 0) {
  console.log('\nAll migrated-stack validator checks passed.')
} else {
  console.error('\nOne or more migrated-stack validator checks failed.')
}

process.exit(exitCode)
