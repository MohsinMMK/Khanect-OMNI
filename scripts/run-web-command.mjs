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

export function resolvePackageManager() {
  const childEnv = createChildEnv()
  const npmExecPath = process.env.npm_execpath

  if (npmExecPath) {
    return {
      command: process.execPath,
      prefixArgs: [npmExecPath],
    }
  }

  const pnpmProbe = spawnSync('pnpm', ['--version'], {
    stdio: 'ignore',
    env: childEnv,
  })

  if (pnpmProbe.status === 0) {
    return {
      command: 'pnpm',
      prefixArgs: [],
    }
  }

  const npxProbe = spawnSync('npx', ['--version'], {
    stdio: 'ignore',
    env: childEnv,
  })

  if (npxProbe.status === 0) {
    return {
      command: 'npx',
      prefixArgs: ['--yes', 'pnpm@10.6.2'],
    }
  }

  const npmProbe = spawnSync('npm', ['--version'], {
    stdio: 'ignore',
    env: childEnv,
  })

  if (npmProbe.status === 0) {
    return {
      command: 'npm',
      prefixArgs: ['exec', '--yes', 'pnpm@10.6.2', '--'],
    }
  }

  return {
    command: process.execPath,
    prefixArgs: ['-e', 'throw new Error("No package manager available: expected pnpm, npx, npm, or npm_execpath")'],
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
