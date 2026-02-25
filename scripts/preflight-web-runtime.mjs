#!/usr/bin/env node

import { loadWebEnv } from './lib/load-web-env.mjs'

loadWebEnv()

const VALID_MODES = new Set(['verify', 'deploy'])
const modeArg = process.argv.find(arg => arg.startsWith('--mode='))
const mode = modeArg ? modeArg.slice('--mode='.length) : 'verify'

if (!VALID_MODES.has(mode)) {
  console.error(
    `[preflight] invalid mode "${mode}". Use one of: ${Array.from(VALID_MODES).join(', ')}.`
  )
  process.exit(1)
}

const sharedRequired = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
]

const deployOnlyRequired = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
]

const requiredVars = mode === 'deploy' ? [...sharedRequired, ...deployOnlyRequired] : sharedRequired
const optionalVerifyVars = mode === 'verify' ? deployOnlyRequired : []

const missingRequired = requiredVars.filter(name => !process.env[name]?.trim())
if (missingRequired.length > 0) {
  console.error('[preflight] missing required environment variables:')
  for (const name of missingRequired) {
    console.error(`  - ${name}`)
  }
  process.exit(1)
}

const urlVars = ['NEXT_PUBLIC_SUPABASE_URL', 'UPSTASH_REDIS_REST_URL']
for (const name of urlVars) {
  const value = process.env[name]
  if (!value) continue
  try {
    // Validate basic URL shape.
    new URL(value)
  } catch {
    console.error(`[preflight] ${name} is not a valid URL`)
    process.exit(1)
  }
}

const missingOptional = optionalVerifyVars.filter(name => !process.env[name]?.trim())
if (missingOptional.length > 0) {
  console.warn('[preflight] optional variables not set for verify mode:')
  for (const name of missingOptional) {
    console.warn(`  - ${name}`)
  }
  console.warn(
    '[preflight] verify mode continues, but deploy mode will fail without these values.'
  )
}

console.log(`[preflight] web runtime environment check passed (${mode} mode).`)
