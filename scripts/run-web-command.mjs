import { existsSync } from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadWebEnv } from './lib/load-web-env.mjs'

const SUPPORTED_COMMANDS = new Set(['dev', 'build', 'start'])
const SCRIPT_BY_COMMAND = {
  dev: '__next-dev',
  build: '__next-build',
  start: '__next-start',
}
const NEXT_CLI_ARGS_BY_COMMAND = {
  dev: ['dev'],
  build: ['build', '--webpack'],
  start: ['start'],
}

export function createChildEnv(sourceEnv = process.env) {
  const childEnv = {}
  for (const [key, value] of Object.entries(sourceEnv)) {
    if (!key || key.includes('=') || key.includes('\u0000')) {
      continue
    }
    if (value == null || value.includes('\u0000')) {
      continue
    }
    childEnv[key] = value
  }
  return childEnv
}

export function resolvePackageManager(options = {}) {
  const sourceEnv = options.sourceEnv ?? process.env
  const childEnv = createChildEnv(sourceEnv)
  const platform = options.platform ?? process.platform
  const probeCommand =
    options.probeCommand ??
    ((command, args) => {
      const probe = spawnSync(command, args, {
        stdio: 'ignore',
        env: childEnv,
      })
      return probe.status === 0
    })
  const npmExecPath = options.npmExecPath ?? sourceEnv.npm_execpath
  const probePackageManager = baseCommand => {
    if (platform === 'win32') {
      return probeCommand(
        'cmd.exe',
        ['/d', '/s', '/c', baseCommand, '--version'],
        childEnv
      )
    }

    return probeCommand(baseCommand, ['--version'], childEnv)
  }

  const createRunner = baseCommand => {
    if (platform === 'win32') {
      return {
        command: 'cmd.exe',
        prefixArgs: ['/d', '/s', '/c', baseCommand],
      }
    }

    return {
      command: baseCommand,
      prefixArgs: [],
    }
  }

  if (npmExecPath) {
    const lowerExecPath = npmExecPath.toLowerCase()
    const isNodeScript =
      lowerExecPath.endsWith('.js') ||
      lowerExecPath.endsWith('.cjs') ||
      lowerExecPath.endsWith('.mjs')
    const isWindowsCmd =
      platform === 'win32' &&
      (lowerExecPath.endsWith('.cmd') || lowerExecPath.endsWith('.bat'))

    return {
      command: isWindowsCmd
        ? 'cmd.exe'
        : isNodeScript
          ? process.execPath
          : npmExecPath,
      prefixArgs: isWindowsCmd
        ? ['/d', '/s', '/c', npmExecPath]
        : isNodeScript
          ? [npmExecPath]
          : [],
    }
  }

  if (probePackageManager('pnpm')) {
    return createRunner('pnpm')
  }

  if (probePackageManager('npx')) {
    const runner = createRunner('npx')
    return {
      command: runner.command,
      prefixArgs: [...runner.prefixArgs, '--yes', 'pnpm@10.6.2'],
    }
  }

  if (probePackageManager('npm')) {
    const runner = createRunner('npm')
    return {
      command: runner.command,
      prefixArgs: [...runner.prefixArgs, 'exec', '--yes', 'pnpm@10.6.2', '--'],
    }
  }

  return {
    command: process.execPath,
    prefixArgs: [
      '-e',
      'throw new Error("No package manager available: expected pnpm, npx, npm, or npm_execpath")',
      '--',
    ],
  }
}

export function runWebCommand(argv = process.argv.slice(2)) {
  const [command, ...commandArgs] = argv
  if (!command) {
    console.error('[run-web-command] missing command, expected one of: dev, build, start.')
    process.exit(1)
  }

  if (!SUPPORTED_COMMANDS.has(command)) {
    console.error(
      `[run-web-command] unsupported command "${command}", expected one of: ${Array.from(SUPPORTED_COMMANDS).join(', ')}.`
    )
    process.exit(1)
  }

  const { appDir } = loadWebEnv()
  const nextCliPath = path.join(appDir, 'node_modules', 'next', 'dist', 'bin', 'next')
  const canRunNextCliDirectly = existsSync(nextCliPath)

  if (canRunNextCliDirectly) {
    const nextArgs = [...NEXT_CLI_ARGS_BY_COMMAND[command], ...commandArgs]
    const child = spawn(process.execPath, [nextCliPath, ...nextArgs], {
      cwd: appDir,
      stdio: 'inherit',
      env: createChildEnv(),
    })

    child.on('error', error => {
      console.error(`[run-web-command] failed to start Next CLI: ${error.message}`)
      process.exit(1)
    })

    child.on('exit', code => {
      process.exit(code ?? 1)
    })
    return
  }

  const { command: packageManagerCommand, prefixArgs } = resolvePackageManager()
  const scriptName = SCRIPT_BY_COMMAND[command]
  const packageManagerArgs = [...prefixArgs, '--dir', appDir, 'run', scriptName, ...commandArgs]

  const child = spawn(packageManagerCommand, packageManagerArgs, {
    stdio: 'inherit',
    env: createChildEnv(),
  })

  child.on('error', error => {
    console.error(`[run-web-command] failed to start web command: ${error.message}`)
    process.exit(1)
  })

  child.on('exit', code => {
    process.exit(code ?? 1)
  })
}

const isExecutedDirectly =
  process.argv[1] &&
  fileURLToPath(import.meta.url).toLowerCase() === path.resolve(process.argv[1]).toLowerCase()

if (isExecutedDirectly) {
  runWebCommand()
}
