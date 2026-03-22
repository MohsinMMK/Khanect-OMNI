import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, expect, it } from 'vitest'

async function loadModule() {
  const modulePath = path.resolve(process.cwd(), 'scripts', 'lib', 'release-readiness.mjs')
  return import(pathToFileURL(modulePath).href)
}

describe('validateOpenFgaReleaseReadiness', () => {
  it('blocks when required OpenFGA env vars are missing even if the model artifact exists', async () => {
    const { validateOpenFgaReleaseReadiness } = await loadModule()

    const result = validateOpenFgaReleaseReadiness({
      env: {
        OPENFGA_ENFORCEMENT_MODE: 'shadow',
      },
      lifecycleManifest: {
        artifactPath: 'config/openfga/authorization-model.fga',
        requiredEnvVars: [
          'OPENFGA_API_URL',
          'OPENFGA_STORE_ID',
          'OPENFGA_AUTHORIZATION_MODEL_ID',
        ],
        manualSteps: ['publish the model with external admin credentials'],
      },
      fileExists: () => true,
    })

    expect(result.status).toBe('blocked')
    expect(result.errors).toContain('Missing required OpenFGA environment variables: OPENFGA_API_URL, OPENFGA_STORE_ID, OPENFGA_AUTHORIZATION_MODEL_ID')
    expect(result.manualSteps).toContain('publish the model with external admin credentials')
  })

  it('blocks when live tuple coverage reports uncovered tenants and zero-admin coverage', async () => {
    const { validateOpenFgaReleaseReadiness } = await loadModule()

    const result = validateOpenFgaReleaseReadiness({
      env: {
        OPENFGA_ENFORCEMENT_MODE: 'shadow',
        OPENFGA_API_URL: 'http://openfga.local',
        OPENFGA_STORE_ID: 'store_123',
        OPENFGA_AUTHORIZATION_MODEL_ID: 'model_123',
      },
      lifecycleManifest: {
        artifactPath: 'config/openfga/authorization-model.fga',
        requiredEnvVars: [
          'OPENFGA_API_URL',
          'OPENFGA_STORE_ID',
          'OPENFGA_AUTHORIZATION_MODEL_ID',
        ],
        coverageGate: {
          allowWaivers: false,
          driftBlocksPromotion: true,
        },
      },
      coverageReport: {
        mode: 'dry-run',
        tenantCount: 3,
        uncoveredTenants: [
          { tenantId: 'tenant-a', adminTupleCount: 0, tupleCount: 0 },
          { tenantId: 'tenant-b', adminTupleCount: 1, tupleCount: 2 },
        ],
        changes: {
          tenantDeletes: 1,
          resourceDeletes: 0,
        },
      },
      fileExists: () => true,
    })

    expect(result.status).toBe('blocked')
    expect(result.errors).toContain('Uncovered tenants detected: tenant-a, tenant-b')
    expect(result.errors).toContain('Tenants missing admin tuple coverage: tenant-a')
    expect(result.errors).toContain(
      'Tuple drift detected: dry-run found stale tuple deletes that should be repaired before promotion.'
    )
    expect(result.warnings).toContain('Tenant coverage waivers are disabled for this rollout.')
    expect(result.details).toEqual(
      expect.objectContaining({
        tenantCount: 3,
        driftDetected: true,
      })
    )
  })

  it('blocks when coverage evidence cannot be collected after env is configured', async () => {
    const { validateOpenFgaReleaseReadiness } = await loadModule()

    const result = validateOpenFgaReleaseReadiness({
      env: {
        OPENFGA_ENFORCEMENT_MODE: 'shadow',
        OPENFGA_API_URL: 'http://openfga.local',
        OPENFGA_STORE_ID: 'store_123',
        OPENFGA_AUTHORIZATION_MODEL_ID: 'model_123',
      },
      lifecycleManifest: {
        artifactPath: 'config/openfga/authorization-model.fga',
        requiredEnvVars: [
          'OPENFGA_API_URL',
          'OPENFGA_STORE_ID',
          'OPENFGA_AUTHORIZATION_MODEL_ID',
        ],
      },
      coverageCollectionError: 'Missing Supabase admin configuration',
      fileExists: () => true,
    })

    expect(result.status).toBe('blocked')
    expect(result.errors).toContain(
      'Failed to collect OpenFGA coverage evidence: Missing Supabase admin configuration'
    )
  })

  it('warns on drift when the lifecycle contract does not block promotion for drift', async () => {
    const { validateOpenFgaReleaseReadiness } = await loadModule()

    const result = validateOpenFgaReleaseReadiness({
      env: {
        OPENFGA_ENFORCEMENT_MODE: 'shadow',
        OPENFGA_API_URL: 'http://openfga.local',
        OPENFGA_STORE_ID: 'store_123',
        OPENFGA_AUTHORIZATION_MODEL_ID: 'model_123',
      },
      lifecycleManifest: {
        artifactPath: 'config/openfga/authorization-model.fga',
        requiredEnvVars: [
          'OPENFGA_API_URL',
          'OPENFGA_STORE_ID',
          'OPENFGA_AUTHORIZATION_MODEL_ID',
        ],
        coverageGate: {
          allowWaivers: false,
          driftBlocksPromotion: false,
        },
      },
      coverageReport: {
        mode: 'dry-run',
        tenantCount: 1,
        uncoveredTenants: [],
        changes: {
          tenantDeletes: 0,
          resourceDeletes: 1,
        },
      },
      fileExists: () => true,
    })

    expect(result.status).toBe('ready')
    expect(result.errors).toHaveLength(0)
    expect(result.warnings).toContain(
      'Tuple drift detected: dry-run found stale tuple deletes that should be repaired before promotion.'
    )
  })
})

describe('validateMobileReleaseReadiness', () => {
  it('blocks when mobile submit credentials and service account files are missing', async () => {
    const { validateMobileReleaseReadiness } = await loadModule()

    const result = validateMobileReleaseReadiness({
      appLabel: 'mobile-patient',
      appRootDir: 'apps/mobile-patient',
      easConfig: {
        submit: {
          production: {
            android: {
              serviceAccountKeyPath: './google-play-service-account.json',
              track: 'internal',
            },
            ios: {
              ascAppId: '',
              appleId: '',
              appleTeamId: '',
            },
          },
        },
      },
      fileExists: () => false,
    })

    expect(result.status).toBe('blocked')
    expect(result.errors).toContain(
      'Missing Android Google Play service account key file: apps/mobile-patient/google-play-service-account.json'
    )
    expect(result.errors).toContain(
      'Missing iOS submission credentials: provide ascAppId plus either appleId/appleTeamId or ascApiKeyPath/ascApiKeyIssuerId/ascApiKeyId'
    )
  })

  it('passes when Android and iOS submit prerequisites are present', async () => {
    const { validateMobileReleaseReadiness } = await loadModule()

    const result = validateMobileReleaseReadiness({
      appLabel: 'mobile-staff',
      appRootDir: 'apps/mobile-staff',
      easConfig: {
        submit: {
          production: {
            android: {
              serviceAccountKeyPath: './google-play-service-account.json',
              track: 'internal',
            },
            ios: {
              ascAppId: '1234567890',
              ascApiKeyPath: './AuthKey_ABC123XYZ.p8',
              ascApiKeyIssuerId: 'issuer-id',
              ascApiKeyId: 'ABC123XYZ',
            },
          },
        },
      },
      fileExists: (filePath: string) =>
        filePath.endsWith('google-play-service-account.json') ||
        filePath.endsWith('AuthKey_ABC123XYZ.p8'),
    })

    expect(result.status).toBe('ready')
    expect(result.errors).toHaveLength(0)
  })
})
