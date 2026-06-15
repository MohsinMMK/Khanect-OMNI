#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envFiles = ['.env', '.env.local'];

function parseEnvFile(path) {
  if (!existsSync(path)) {
    return {};
  }

  const values = {};
  for (const rawLine of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const match = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(line);
    if (!match) {
      continue;
    }

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values[match[1]] = value;
  }
  return values;
}

const rawEnv = {};
for (const file of envFiles) {
  Object.assign(rawEnv, parseEnvFile(resolve(repoRoot, file)));
}

function expand(value, seen = new Set()) {
  return value.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_, name) => {
    if (seen.has(name)) {
      return '';
    }
    const next = rawEnv[name] ?? process.env[name] ?? '';
    return expand(next, new Set([...seen, name]));
  });
}

const env = { ...process.env };
for (const [key, value] of Object.entries(rawEnv)) {
  if (key.startsWith('EXPO_PUBLIC_') && env[key] == null) {
    env[key] = expand(value);
  }
}

const expoCli = resolve(process.cwd(), 'node_modules/expo/bin/cli');
const child = spawn(process.execPath, [expoCli, ...process.argv.slice(2)], {
  cwd: process.cwd(),
  env,
  stdio: 'inherit',
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
