import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
async function loadModule() {
    const modulePath = path.resolve(process.cwd(), 'scripts', 'lib', 'release-readiness.mjs');
    return import(pathToFileURL(modulePath).href);
}
describe('validateOpenFgaReleaseReadiness', () => {
    it('blocks when required OpenFGA env vars are missing even if the model artifact exists', async () => {
        const { validateOpenFgaReleaseReadiness } = await loadModule();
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
        });
        expect(result.status).toBe('blocked');
        expect(result.errors).toContain('Missing required OpenFGA environment variables: OPENFGA_API_URL, OPENFGA_STORE_ID, OPENFGA_AUTHORIZATION_MODEL_ID');
        expect(result.manualSteps).toContain('publish the model with external admin credentials');
    });
});
describe('validateMobileReleaseReadiness', () => {
    it('blocks when mobile submit credentials and service account files are missing', async () => {
        const { validateMobileReleaseReadiness } = await loadModule();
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
        });
        expect(result.status).toBe('blocked');
        expect(result.errors).toContain('Missing Android Google Play service account key file: apps/mobile-patient/google-play-service-account.json');
        expect(result.errors).toContain('Missing iOS submission credentials: provide ascAppId plus either appleId/appleTeamId or ascApiKeyPath/ascApiKeyIssuerId/ascApiKeyId');
    });
    it('passes when Android and iOS submit prerequisites are present', async () => {
        const { validateMobileReleaseReadiness } = await loadModule();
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
            fileExists: (filePath) => filePath.endsWith('google-play-service-account.json') ||
                filePath.endsWith('AuthKey_ABC123XYZ.p8'),
        });
        expect(result.status).toBe('ready');
        expect(result.errors).toHaveLength(0);
    });
});
