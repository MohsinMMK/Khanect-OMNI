import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// Build-time parity only. Never read environment variables or resolve live secrets.
const replacements = Object.freeze({
  MANAGED_PG_PASSWORD: 'nonsecret-build-fixture',
  REDIS_PASSWORD: 'nonsecret-build-fixture',
  ABDM_CLIENT_ID: 'nonsecret-build-fixture',
  ABDM_CLIENT_SECRET: 'nonsecret-build-fixture',
  ABDM_CALLBACK_KEY: 'nonsecret-build-fixture',
  SUPABASE_JWT_SECRET: 'nonsecret-build-fixture-never-use-for-authentication',
  LIVEKIT_URL: 'wss://livekit.build-fixture.invalid',
  LIVEKIT_API_KEY: 'nonsecret-build-fixture',
  LIVEKIT_API_SECRET: 'nonsecret-build-fixture',
})

export function makeBuildFixture(template) {
  const config = JSON.parse(JSON.stringify(template).replace(/\$\{([^}]+)\}/g, (_match, name) => {
    assert.ok(Object.hasOwn(replacements, name), `Unsupported template placeholder: ${name}`)
    return replacements[name]
  }))
  // Keep production metadata (including env_type) for the same service-config
  // compilation, and retain every resource name, database option and ACL shape.
  assert.equal(config.metadata.env_type, 'production')
  assert.ok(config.sql_servers.length > 0)
  config.sql_servers.forEach((server, index) => {
    server.host = `postgres-${index}.build-fixture.invalid:5432`
  })
  for (const [name, cache] of Object.entries(config.redis)) {
    cache.host = `${name}.redis.build-fixture.invalid:6379`
  }
  assert.doesNotMatch(JSON.stringify(config), /\$\{/)
  return config
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  assert.equal(process.argv.length, 4, 'Usage: node prepare-backend-build-fixture.mjs TEMPLATE OUTPUT')
  const config = makeBuildFixture(JSON.parse(readFileSync(process.argv[2], 'utf8')))
  writeFileSync(process.argv[3], JSON.stringify(config, null, 2) + '\n', { mode: 0o600 })
  console.log('Nonsecret production-shape build fixture prepared; application will not be started.')
}
