import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_LIB_DIR = dirname(fileURLToPath(import.meta.url))

export const REPO_ROOT = join(SCRIPT_LIB_DIR, '..', '..')
export const WEB_ROOT = join(REPO_ROOT, 'apps', 'web')
export const WEB_SRC_ROOT = join(WEB_ROOT, 'src')

export function resolveWebSrcPath(...parts) {
  return join(WEB_SRC_ROOT, ...parts)
}

export function toRepoRelativePath(filePath) {
  return relative(REPO_ROOT, filePath)
}
