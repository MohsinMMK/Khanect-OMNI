/**
 * Return the first semantic version embedded in a dependency range.
 *
 * @param {unknown} value
 * @returns {string | null}
 */
function extractVersion(value) {
  if (typeof value !== 'string') return null
  return value.match(/\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?/)?.[0] ?? null
}

/**
 * Read a package dependency from any supported dependency section.
 *
 * @param {Record<string, unknown>} manifest
 * @param {string} dependencyName
 * @returns {string | null}
 */
function dependencyVersion(manifest, dependencyName) {
  for (const sectionName of ['dependencies', 'devDependencies', 'peerDependencies']) {
    const section = manifest[sectionName]
    if (!section || typeof section !== 'object') continue
    const value = /** @type {Record<string, unknown>} */ (section)[dependencyName]
    if (typeof value === 'string') return value
  }
  return null
}

/**
 * @typedef {{ path: string, manifest: Record<string, unknown> }} WorkspaceManifest
 * @typedef {{ README: string, AGENTS: string, onboarding: string }} VersionDocuments
 * @typedef {{
 *   nodeVersion: string,
 *   goVersion: string,
 *   rootPackage: Record<string, unknown>,
 *   workspaces: WorkspaceManifest[],
 *   documents: VersionDocuments,
 * }} VersionConsistencyInput
 */

/**
 * Evaluate repository-owned version invariants without contacting registries.
 * The result is stable and suitable for the always-on, install-free CI gate.
 *
 * @param {VersionConsistencyInput} input
 * @returns {string[]}
 */
export function collectVersionFindings(input) {
  const findings = []
  const rootEngines = input.rootPackage.engines
  const engines = rootEngines && typeof rootEngines === 'object'
    ? /** @type {Record<string, unknown>} */ (rootEngines)
    : {}
  const packageManager = typeof input.rootPackage.packageManager === 'string'
    ? input.rootPackage.packageManager
    : ''
  const packageManagerMatch = packageManager.match(/^pnpm@(\d+\.\d+\.\d+)$/)
  const pnpmVersion = packageManagerMatch?.[1] ?? null
  const expectedNodeEngine = `>=${input.nodeVersion}`
  const rootTypeScriptVersion = extractVersion(dependencyVersion(input.rootPackage, 'typescript'))

  if (engines.node !== expectedNodeEngine) {
    findings.push(`package.json engines.node must be ${expectedNodeEngine} (found ${String(engines.node ?? 'missing')})`)
  }
  if (!pnpmVersion) {
    findings.push('package.json packageManager must pin an exact pnpm version')
  } else {
    const expectedPnpmEngine = `>=${pnpmVersion.split('.')[0]}.0.0`
    if (engines.pnpm !== expectedPnpmEngine) {
      findings.push(`package.json engines.pnpm must be ${expectedPnpmEngine} (found ${String(engines.pnpm ?? 'missing')})`)
    }
  }

  for (const workspace of input.workspaces) {
    if (workspace.manifest.version !== '0.1.0') {
      findings.push(`${workspace.path} version must remain 0.1.0 until a release cut`)
    }

    const workspaceEngines = workspace.manifest.engines
    const parsedEngines = workspaceEngines && typeof workspaceEngines === 'object'
      ? /** @type {Record<string, unknown>} */ (workspaceEngines)
      : {}
    if (parsedEngines.node !== engines.node) {
      findings.push(`${workspace.path} engines.node must match package.json (${String(engines.node ?? 'missing')})`)
    }
    if (parsedEngines.pnpm !== engines.pnpm) {
      findings.push(`${workspace.path} engines.pnpm must match package.json (${String(engines.pnpm ?? 'missing')})`)
    }

    const workspaceTypeScriptVersion = extractVersion(dependencyVersion(workspace.manifest, 'typescript'))
    if (!rootTypeScriptVersion || !workspaceTypeScriptVersion) {
      findings.push(`${workspace.path} and package.json must declare TypeScript`)
    } else if (workspaceTypeScriptVersion !== rootTypeScriptVersion) {
      findings.push(`${workspace.path} TypeScript must match package.json (${rootTypeScriptVersion})`)
    }
  }

  const patient = input.workspaces.find((workspace) => workspace.path === 'apps/mobile-patient/package.json')
  const staff = input.workspaces.find((workspace) => workspace.path === 'apps/mobile-staff/package.json')
  if (!patient || !staff) {
    findings.push('Both mobile application package manifests must be present')
    return findings
  }

  const sharedMobileDependencies = [
    'expo',
    'expo-notifications',
    'react',
    'react-dom',
    'react-native',
    '@types/react',
    'babel-preset-expo',
    'react-test-renderer',
    'typescript',
    'vitest',
  ]
  for (const dependencyName of sharedMobileDependencies) {
    const patientVersion = dependencyVersion(patient.manifest, dependencyName)
    const staffVersion = dependencyVersion(staff.manifest, dependencyName)
    if (!patientVersion || !staffVersion) {
      findings.push(`Both mobile apps must declare ${dependencyName}`)
    } else if (patientVersion !== staffVersion) {
      findings.push(`Mobile ${dependencyName} ranges must match (${patientVersion} vs ${staffVersion})`)
    }
  }

  const shared = input.workspaces.find((workspace) => workspace.path === 'packages/shared/package.json')
  if (!shared) {
    findings.push('The shared package manifest must be present')
  } else {
    const sharedPackageMobileDependencies = [
      'expo-notifications',
      'react',
      'react-dom',
      'react-native',
      '@types/react',
    ]
    for (const dependencyName of sharedPackageMobileDependencies) {
      const appVersion = dependencyVersion(patient.manifest, dependencyName)
      const sharedVersion = dependencyVersion(shared.manifest, dependencyName)
      if (!appVersion || !sharedVersion) {
        findings.push(`The patient app and shared package must declare ${dependencyName}`)
      } else if (appVersion !== sharedVersion) {
        findings.push(`Shared ${dependencyName} must match the mobile apps (${sharedVersion} vs ${appVersion})`)
      }
    }
  }

  const expoVersion = extractVersion(dependencyVersion(patient.manifest, 'expo'))
  const reactVersion = extractVersion(dependencyVersion(patient.manifest, 'react'))
  const reactNativeVersion = extractVersion(dependencyVersion(patient.manifest, 'react-native'))
  if (!expoVersion || !reactVersion || !reactNativeVersion || !pnpmVersion) return findings

  const expoMajor = expoVersion.split('.')[0]
  const requiredDocumentation = [
    ['README.md', input.documents.README, `- Node.js ${input.nodeVersion} and \`pnpm\` ${pnpmVersion}`],
    ['README.md', input.documents.README, `- Go ${input.goVersion}`],
    ['README.md', input.documents.README, `Expo SDK ${expoMajor}, React Native ${reactNativeVersion}`],
    ['AGENTS.md', input.documents.AGENTS, `| Backend | Go ${input.goVersion}`],
    ['AGENTS.md', input.documents.AGENTS, `Expo ${expoMajor} / RN ${reactNativeVersion} (React ${reactVersion})`],
    ['AGENTS.md', input.documents.AGENTS, `mobile **${reactVersion}** (Expo SDK ${expoMajor} pin)`],
    ['docs/00-start/onboarding.md', input.documents.onboarding, `${input.nodeVersion} (see \`.nvmrc\`)`],
    ['docs/00-start/onboarding.md', input.documents.onboarding, `${pnpmVersion} (see \`packageManager\`)`],
    ['docs/00-start/onboarding.md', input.documents.onboarding, `| **Go** | ${input.goVersion}`],
    ['docs/00-start/onboarding.md', input.documents.onboarding, `nvm install ${input.nodeVersion}`],
  ]
  for (const [documentPath, documentText, expectedText] of requiredDocumentation) {
    if (!documentText.includes(expectedText)) {
      findings.push(`${documentPath} must include current version text: ${expectedText}`)
    }
  }

  return findings
}
