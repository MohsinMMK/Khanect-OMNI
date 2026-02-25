#!/usr/bin/env node

import { spawn } from 'node:child_process'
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
  const bunCommand = 'bun'
  const scriptName = SCRIPT_BY_COMMAND[command]
  const bunArgs = ['run', '--cwd', appDir, scriptName, ...commandArgs]

  const child = spawn(bunCommand, bunArgs, {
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
