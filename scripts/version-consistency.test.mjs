import assert from 'node:assert/strict'
import test from 'node:test'

import { collectVersionFindings } from './version-consistency.mjs'

function createInput() {
  const rootPackage = {
    version: '0.1.0',
    engines: { node: '>=24.18.0', pnpm: '>=11.0.0' },
    packageManager: 'pnpm@11.13.1',
    devDependencies: { typescript: '^6.0.3' },
  }
  const mobileDependencies = {
    expo: '~57.0.6',
    'expo-notifications': '~57.0.9',
    react: '19.2.3',
    'react-dom': '19.2.3',
    'react-native': '0.86.2',
  }
  const mobileDevDependencies = {
    '@types/react': '~19.2.17',
    'babel-preset-expo': '57.0.3',
    'react-test-renderer': '19.2.3',
    typescript: '~6.0.3',
    vitest: '4.1.10',
  }
  const workspaceBase = {
    version: '0.1.0',
    engines: { ...rootPackage.engines },
  }

  return {
    nodeVersion: '24.18.0',
    goVersion: '1.26',
    rootPackage,
    workspaces: [
      {
        path: 'apps/mobile-patient/package.json',
        manifest: {
          ...workspaceBase,
          dependencies: { ...mobileDependencies },
          devDependencies: { ...mobileDevDependencies },
        },
      },
      {
        path: 'apps/mobile-staff/package.json',
        manifest: {
          ...workspaceBase,
          dependencies: { ...mobileDependencies },
          devDependencies: { ...mobileDevDependencies },
        },
      },
      {
        path: 'packages/shared/package.json',
        manifest: {
          ...workspaceBase,
          dependencies: { 'expo-notifications': '~57.0.9' },
          devDependencies: {
            '@types/react': '~19.2.17',
            react: '19.2.3',
            'react-dom': '19.2.3',
            'react-native': '0.86.2',
            typescript: '~6.0.3',
          },
        },
      },
    ],
    documents: {
      README: '- Node.js 24.18.0 and `pnpm` 11.13.1\n- Go 1.26\nExpo SDK 57, React Native 0.86.2',
      AGENTS: '| Backend | Go 1.26\nExpo 57 / RN 0.86.2 (React 19.2.3)\nmobile **19.2.3** (Expo SDK 57 pin)',
      onboarding: '24.18.0 (see `.nvmrc`)\n11.13.1 (see `packageManager`)\n| **Go** | 1.26\nnvm install 24.18.0',
    },
  }
}

test('accepts aligned toolchain, mobile, and documentation versions', () => {
  assert.deepEqual(collectVersionFindings(createInput()), [])
})

test('reports toolchain, workspace, mobile, and documentation drift together', () => {
  const input = createInput()
  input.rootPackage.engines.node = '>=22.0.0'
  input.workspaces[0].manifest.version = '1.0.0'
  input.workspaces[1].manifest.dependencies.react = '19.2.4'
  input.workspaces[2].manifest.dependencies['expo-notifications'] = '~57.0.5'
  input.documents.README = ''

  const findings = collectVersionFindings(input)

  assert.ok(findings.some((finding) => finding.includes('engines.node must be >=24.18.0')))
  assert.ok(findings.some((finding) => finding.includes('version must remain 0.1.0')))
  assert.ok(findings.some((finding) => finding.includes('Mobile react ranges must match')))
  assert.ok(findings.some((finding) => finding.includes('Shared expo-notifications must match')))
  assert.ok(findings.some((finding) => finding.includes('README.md must include current version text')))
})
