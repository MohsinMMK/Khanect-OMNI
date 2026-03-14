#!/usr/bin/env node
/**
 * Build script for Hostinger JS deployment.
 * Bypasses pnpm/nx (not in PATH on Hostinger) and builds directly.
 */
import { execSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function run(cmd, cwd) {
  console.log(`\n> [${cwd}] ${cmd}`);
  execSync(cmd, { stdio: 'inherit', cwd: resolve(root, cwd) });
}

// Fix permissions for directories with parentheses (zip extraction issue on Linux)
try {
  execSync('chmod -R 755 .', { stdio: 'inherit', cwd: root });
  console.log('> Permissions fixed');
} catch { /* Windows/non-Linux - skip */ }

// Build shared packages first (web depends on them)
run('npx tsc', 'packages/shared');
run('npx tsc -p tsconfig.json', 'packages/api-client');

// Build Next.js app
run('npx next build --webpack', 'apps/web');

console.log('\n✓ Build complete');
