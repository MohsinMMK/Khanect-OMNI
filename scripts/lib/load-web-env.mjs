// Stub for load-web-env.mjs - legacy file removed in Phase 39-02

import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export function loadWebEnv({ rootDir }) {
  const appDir = join(rootDir, 'apps', 'web')
  
  // Try app env first, then root env
  for (const dir of [appDir, rootDir]) {
    const envPath = join(dir, '.env.local')
    if (existsSync(envPath)) {
      const content = readFileSync(envPath, 'utf-8')
      for (const line of content.split('\n')) {
        const [key, ...valueParts] = line.split('=')
        if (key && !key.startsWith('#') && !process.env[key]) {
          process.env[key] = valueParts.join('=')
        }
      }
    }
  }
}
