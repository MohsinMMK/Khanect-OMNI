import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = path.resolve(__dirname, '../../../../')
const applyMigrationsScriptPath = path.join(repoRoot, 'scripts', 'apply-supabase-migrations.sh')
const authCompatMigrationPath = path.join(
  repoRoot,
  'supabase',
  'migrations',
  '20260320181500_013_restore_public_users_compat_view.sql'
)

describe('self-hosted Supabase auth compatibility', () => {
  it('applies the auth compatibility migration after broad schema grants', () => {
    const script = readFileSync(applyMigrationsScriptPath, 'utf8')

    const grantsIndex = script.indexOf('GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;')
    const authCompatIndex = script.indexOf(
      '20260320181500_013_restore_public_users_compat_view.sql'
    )

    expect(authCompatIndex).toBeGreaterThan(-1)
    expect(grantsIndex).toBeGreaterThan(-1)
    expect(authCompatIndex).toBeGreaterThan(grantsIndex)
  })

  it('persists the supabase_services search path to auth first', () => {
    const migration = readFileSync(authCompatMigrationPath, 'utf8')

    expect(migration).toContain('ALTER ROLE supabase_services IN DATABASE')
    expect(migration).toContain('SET search_path = auth, public')
  })
})
