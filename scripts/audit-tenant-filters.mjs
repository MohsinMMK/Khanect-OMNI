#!/usr/bin/env node
/**
 * Audit web server *-data.ts modules for tenant-scoped tables queried
 * without an explicit .eq('tenant_id', ...) filter.
 */

import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SERVER_DIR = path.join(ROOT, 'apps/web-vite/app/lib/server')

const TENANT_TABLES = new Set([
  'patients', 'appointments', 'tasks', 'invoices', 'compliance_items',
  'departments', 'staff', 'alerts', 'beds', 'wards', 'admissions',
  'fulfillment_queue', 'fulfillment_alerts', 'compliance_alerts',
  'documents', 'profiles',
])

const USER_SCOPED_OK = new Set(['profiles', 'user_settings', 'users', 'kv_store_24f09bbb'])

const files = fs.readdirSync(SERVER_DIR).filter((f) => f.endsWith('-data.ts'))
const findings = []

for (const file of files) {
  const text = fs.readFileSync(path.join(SERVER_DIR, file), 'utf8')
  const blocks = text.split(/\.from\(['"]([^'"]+)['"]\)/g)
  for (let i = 1; i < blocks.length; i += 2) {
    const table = blocks[i]
    const tail = (blocks[i + 1] ?? '').slice(0, 600)
    if (!TENANT_TABLES.has(table)) continue
    if (USER_SCOPED_OK.has(table) && /\.eq\(['"]id['"]/.test(tail)) continue
    if (/\.eq\(['"]tenant_id['"]/.test(tail)) continue
    if (/insert\(|upsert\(/.test(tail) && /tenant_id/.test(tail)) continue
    findings.push({ file, table })
  }
}

if (findings.length === 0) {
  console.log('Tenant filter audit: all tenant-scoped server queries include tenant_id filters.')
  process.exit(0)
}

console.log(`Tenant filter audit: ${findings.length} potential gap(s):`)
for (const f of findings) {
  console.log(`  ${f.file} → ${f.table}`)
}
process.exit(1)