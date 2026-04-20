import { chmodSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

import { afterEach, describe, expect, it } from 'vite-plus/test'

const repoRoot = path.resolve(__dirname, '..')
const scriptPath = path.join(repoRoot, 'scripts', 'generate-supabase-jwt.sh')
const bashPath = 'C:\\Program Files\\Git\\bin\\bash.exe'

const EXISTING_JWT_SECRET = 'existing-jwt-secret'
const EXISTING_ANON_KEY = 'existing-anon-key'
const EXISTING_SERVICE_ROLE_KEY = 'existing-service-role-key'

function createFakeKubectl(tempDir: string) {
  const kubectlPath = path.join(tempDir, 'kubectl')
  const script = `#!/usr/bin/env bash
set -euo pipefail

state_dir="\${MOCK_STATE_DIR:?missing MOCK_STATE_DIR}"
command_text="$*"

case "$command_text" in
  *"get secret supabase-jwt -o jsonpath={.data.JWT_SECRET}"*|*"get secret supabase-jwt -o jsonpath='{.data.JWT_SECRET}'"*)
    printf '%s' "${Buffer.from(EXISTING_JWT_SECRET, 'utf8').toString('base64')}"
    ;;
  *"get secret supabase-jwt -o jsonpath={.data.ANON_KEY}"*|*"get secret supabase-jwt -o jsonpath='{.data.ANON_KEY}'"*)
    printf '%s' "${Buffer.from(EXISTING_ANON_KEY, 'utf8').toString('base64')}"
    ;;
  *"get secret supabase-jwt -o jsonpath={.data.SERVICE_ROLE_KEY}"*|*"get secret supabase-jwt -o jsonpath='{.data.SERVICE_ROLE_KEY}'"*)
    printf '%s' "${Buffer.from(EXISTING_SERVICE_ROLE_KEY, 'utf8').toString('base64')}"
    ;;
  *"get configmap kong-config -o jsonpath={.data.kong\\.yml}"*|*"get configmap kong-config -o jsonpath='{.data.kong\\.yml}'"*)
    cat "$state_dir/current-kong.yml"
    ;;
  *"create configmap kong-config "*)
    from_file=""
    for arg in "$@"; do
      case "$arg" in
        --from-file=kong.yml=*)
          from_file="\${arg#--from-file=kong.yml=}"
          ;;
      esac
    done
    if [ -z "$from_file" ]; then
      echo "missing kong config file" >&2
      exit 1
    fi
    printf 'apiVersion: v1\\nkind: ConfigMap\\ndata:\\n  kong.yml: |-\\n'
    sed 's/^/    /' "$from_file"
    ;;
  *"apply -f -"*)
    cat > "$state_dir/last-apply.yaml"
    ;;
  *"get deployment "*)
    exit 0
    ;;
  *"rollout restart deployment/"*)
    printf '%s\\n' "$command_text" >> "$state_dir/restarts.log"
    ;;
  *)
    echo "unexpected kubectl invocation: $command_text" >&2
    exit 1
    ;;
esac
`

  writeFileSync(kubectlPath, script, 'utf8')
  chmodSync(kubectlPath, 0o755)
}

describe('generate-supabase-jwt.sh', () => {
  const tempDirs: string[] = []

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('re-syncs kong config when an existing jwt secret is already present', () => {
    const tempDir = mkdtempSync(path.join(tmpdir(), 'supabase-jwt-test-'))
    tempDirs.push(tempDir)

    createFakeKubectl(tempDir)
    writeFileSync(
      path.join(tempDir, 'current-kong.yml'),
      [
        '_format_version: "2.1"',
        '_transform: true',
        '',
        'consumers:',
        '  - username: anon',
        '    keyauth_credentials:',
        '      - key: stale-anon-key',
        '  - username: service_role',
        '    keyauth_credentials:',
        '      - key: stale-service-role-key',
        '',
      ].join('\n'),
      'utf8'
    )

    const result = spawnSync(bashPath, [scriptPath], {
      cwd: repoRoot,
      encoding: 'utf8',
      env: {
        ...process.env,
        MOCK_STATE_DIR: tempDir,
        PATH: `${tempDir}${path.delimiter}${process.env.PATH ?? ''}`,
      },
    })

    expect(result.status).toBe(0)

    const appliedYaml = readFileSync(path.join(tempDir, 'last-apply.yaml'), 'utf8')
    expect(appliedYaml).toContain(EXISTING_ANON_KEY)
    expect(appliedYaml).toContain(EXISTING_SERVICE_ROLE_KEY)
    expect(appliedYaml).not.toContain('stale-anon-key')
    expect(appliedYaml).not.toContain('stale-service-role-key')

    const restarts = readFileSync(path.join(tempDir, 'restarts.log'), 'utf8')
    expect(restarts).toContain('rollout restart deployment/gotrue')
    expect(restarts).toContain('rollout restart deployment/postgrest')
    expect(restarts).toContain('rollout restart deployment/realtime')
    expect(restarts).toContain('rollout restart deployment/kong')
  }, 30000)

  it('does not track live supabase api keys in the kong manifest', () => {
    const kongManifest = readFileSync(
      path.join(repoRoot, 'infra', 'k8s', 'supabase', 'kong.yaml'),
      'utf8'
    )

    expect(kongManifest).not.toMatch(/key:\s+eyJ[a-zA-Z0-9._-]+/)
  })
})
