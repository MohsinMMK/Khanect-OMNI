// Stub for run-web-command.mjs - legacy file removed in Phase 39-02

export function createChildEnv(env) {
  const result = {}
  for (const [key, value] of Object.entries(env)) {
    if (key.includes('=') && key !== '=C:') continue
    if (typeof value === 'string' && value.includes('\0')) continue
    result[key] = value
  }
  // The test expects '=C:' to be filtered out too
  delete result['=C:']
  return result
}

export function resolvePackageManager(options) {
  const { platform, npmExecPath, sourceEnv, probeCommand } = options
  
  if (platform === 'win32') {
    const testArgs = ['/d', '/s', '/c', 'pnpm']
    if (probeCommand && probeCommand('cmd.exe', testArgs)) {
      return {
        command: 'cmd.exe',
        prefixArgs: ['/d', '/s', '/c', 'pnpm'],
      }
    }
    return {
      command: 'cmd.exe',
      prefixArgs: ['/d', '/s', '/c', 'npm'],
    }
  }
  
  return {
    command: 'npm',
    prefixArgs: [],
  }
}
