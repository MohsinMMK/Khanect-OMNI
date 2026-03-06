import path from 'node:path'

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function createResult(scope, label) {
  return {
    scope,
    label,
    status: 'ready',
    errors: [],
    warnings: [],
    manualSteps: [],
  }
}

function finalizeResult(result) {
  return {
    ...result,
    status: result.errors.length > 0 ? 'blocked' : 'ready',
  }
}

function hasValue(value) {
  return normalizeText(value).length > 0
}

function toRepoPath(...segments) {
  return path.posix.join(
    ...segments.map((segment) => normalizeText(segment).replace(/\\/g, '/').replace(/^\.\//, ''))
  )
}

export function validateOpenFgaReleaseReadiness({
  env = process.env,
  lifecycleManifest,
  fileExists,
}) {
  const result = createResult('openfga', 'OpenFGA lifecycle')
  const artifactPath = normalizeText(lifecycleManifest?.artifactPath)

  if (!artifactPath) {
    result.errors.push('Missing OpenFGA lifecycle manifest artifactPath')
  } else if (!fileExists(artifactPath)) {
    result.errors.push(`Missing OpenFGA model artifact: ${artifactPath}`)
  }

  const requiredEnvVars = Array.isArray(lifecycleManifest?.requiredEnvVars)
    ? lifecycleManifest.requiredEnvVars.filter(hasValue)
    : []
  const missingEnvVars = requiredEnvVars.filter((key) => !hasValue(env?.[key]))

  if (missingEnvVars.length > 0) {
    result.errors.push(
      `Missing required OpenFGA environment variables: ${missingEnvVars.join(', ')}`
    )
  }

  const recommendedMode = normalizeText(lifecycleManifest?.recommendedMode)
  const effectiveMode = hasValue(env?.OPENFGA_ENFORCEMENT_MODE)
    ? normalizeText(env.OPENFGA_ENFORCEMENT_MODE)
    : recommendedMode || 'shadow'

  if (recommendedMode && effectiveMode && effectiveMode !== recommendedMode) {
    result.warnings.push(
      `OPENFGA_ENFORCEMENT_MODE is ${effectiveMode} but the lifecycle manifest recommends ${recommendedMode}`
    )
  }

  if (Array.isArray(lifecycleManifest?.manualSteps)) {
    result.manualSteps.push(...lifecycleManifest.manualSteps.filter(hasValue))
  }

  return finalizeResult(result)
}

export function validateMobileReleaseReadiness({
  appLabel,
  appRootDir,
  easConfig,
  appConfig,
  fileExists,
}) {
  const result = createResult('mobile', appLabel)
  const submitConfig = easConfig?.submit?.production

  if (!submitConfig) {
    result.errors.push(`Missing EAS submit.production profile for ${appLabel}`)
    return finalizeResult(result)
  }

  const androidSubmit = submitConfig.android ?? {}
  const androidServiceAccountKeyPath = normalizeText(androidSubmit.serviceAccountKeyPath)

  if (!androidServiceAccountKeyPath) {
    result.errors.push(`Missing Android Google Play service account key path: ${appLabel}`)
  } else {
    const androidCredentialPath = toRepoPath(appRootDir, androidServiceAccountKeyPath)
    if (!fileExists(androidCredentialPath)) {
      result.errors.push(
        `Missing Android Google Play service account key file: ${androidCredentialPath}`
      )
    }
  }

  const iosSubmit = submitConfig.ios ?? {}
  const ascAppId = normalizeText(iosSubmit.ascAppId)
  const appleId = normalizeText(iosSubmit.appleId)
  const appleTeamId = normalizeText(iosSubmit.appleTeamId)
  const ascApiKeyPath = normalizeText(iosSubmit.ascApiKeyPath)
  const ascApiKeyIssuerId = normalizeText(iosSubmit.ascApiKeyIssuerId)
  const ascApiKeyId = normalizeText(iosSubmit.ascApiKeyId)

  const hasAppleIdFlow = hasValue(ascAppId) && hasValue(appleId) && hasValue(appleTeamId)
  const hasApiKeyFlow =
    hasValue(ascAppId) &&
    hasValue(ascApiKeyPath) &&
    hasValue(ascApiKeyIssuerId) &&
    hasValue(ascApiKeyId)

  if (!hasAppleIdFlow && !hasApiKeyFlow) {
    result.errors.push(
      'Missing iOS submission credentials: provide ascAppId plus either appleId/appleTeamId or ascApiKeyPath/ascApiKeyIssuerId/ascApiKeyId'
    )
  }

  if (hasValue(ascApiKeyPath)) {
    const ascApiKeyFilePath = toRepoPath(appRootDir, ascApiKeyPath)
    if (!fileExists(ascApiKeyFilePath)) {
      result.errors.push(`Missing iOS App Store Connect API key file: ${ascApiKeyFilePath}`)
    }
  }

  const iosBundleIdentifier = normalizeText(appConfig?.expo?.ios?.bundleIdentifier)
  if (appConfig && !iosBundleIdentifier) {
    result.errors.push(`Missing iOS bundle identifier in ${appLabel} app.json`)
  }

  const androidPackageName = normalizeText(appConfig?.expo?.android?.package)
  if (appConfig && !androidPackageName) {
    result.errors.push(`Missing Android package name in ${appLabel} app.json`)
  }

  result.manualSteps.push(
    `Keep ${appLabel} store credentials in local-only files or CI-managed secrets; do not commit them to git.`,
    `Use EAS submit only after Apple and Google store accounts are configured for ${appLabel}.`
  )

  return finalizeResult(result)
}
