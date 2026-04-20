import { describe, expect, it } from 'vite-plus/test'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const REPO_ROOT = resolve(import.meta.dirname, '..')
const COMMAND_SHELL = process.platform === 'win32' ? process.env.ComSpec ?? 'cmd.exe' : '/bin/sh'
const SHELL_ARGS_PREFIX = process.platform === 'win32' ? ['/d', '/s', '/c'] : ['-lc']

const COMPLIANCE_FILES = [
  'ABDMStatusPanel.tsx',
  'AlertConfiguration.tsx',
  'AuditReportGenerator.tsx',
  'ComplianceDashboard.tsx',
  'DPDPMetricsPanel.tsx',
  'ScheduledReports.tsx',
  'ScheduleManager.tsx',
]

const REMAINING_SPACE_ERROR_FILES = [
  'ProviderComplianceCopilotSidebar.tsx',
  'StaffPageContent.tsx',
  'app\\(dashboard)\\ai-assistant\\page.tsx',
  'app\\(dashboard)\\api-docs\\page.tsx',
]

function runShadcnAudit() {
  const result = spawnSync(COMMAND_SHELL, [...SHELL_ARGS_PREFIX, 'pnpm --filter @khanect/web run audit:shadcn'], {
    cwd: REPO_ROOT,
    encoding: 'utf-8',
  })

  return `${result.stdout ?? ''}\n${result.stderr ?? ''}`
}

describe('shadcn audit compliance spacing cleanup', () => {
  it('does not report space-* violations for the compliance components batch', () => {
    const output = runShadcnAudit()

    for (const fileName of COMPLIANCE_FILES) {
      expect(output).not.toContain(fileName)
    }
  })

  it('does not report space-* violations for the remaining targeted batch', () => {
    const output = runShadcnAudit()

    for (const fileName of REMAINING_SPACE_ERROR_FILES) {
      expect(output).not.toContain(fileName)
    }
  })
})
