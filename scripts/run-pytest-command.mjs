#!/usr/bin/env node
import { spawnSync } from 'node:child_process'

const pytestArgs = process.argv.slice(2)
const args = ['-m', 'pytest', ...pytestArgs]

const result = spawnSync('python', args, {
  stdio: 'inherit',
  shell: false,
})

if (result.error) {
  console.error(`Failed to run python: ${result.error.message}`)
  process.exit(1)
}

const status = result.status ?? 1

// Pytest exits 5 when no tests are collected. Treat that as success for placeholder services.
if (status === 5) {
  process.exit(0)
}

process.exit(status)
