#!/usr/bin/env node
/**
 * Slim persona screen docs to UX-only contracts (Phase 3 docs cleanup).
 * Strips route inventories and file-path metadata; keeps Purpose/Behavior sections.
 */

import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const DESIGN_DIR = path.join(ROOT, 'docs/20-design')

const PERSONA_QUERIES = {
  'screen-admin.md': 'admin persona routes dashboard patients billing compliance',
  'screen-provider.md': 'provider persona routes dashboard patients schedule',
  'screen-facilities.md': 'facilities persona routes jobs alerts schedule',
  'screen-fulfillment.md': 'fulfillment persona routes queue inventory board',
  'screen-platform.md': 'platform admin hospitals users routes',
  'screen-patient.md': 'mobile patient app tabs appointments billing',
  'screen-staff.md': 'mobile staff app tasks scan patient vitals',
}

const REFERENCE_QUERIES = {
  'accessibility.md': 'accessibility keyboard focus aria contrast motion',
  'components.md': 'shadcn ui components button card field dialog packages/ui',
}

const ALL_TARGETS = { ...PERSONA_QUERIES, ...REFERENCE_QUERIES }

const KEEP_SECTIONS = new Set([
  'purpose',
  'implementation',
  'key behaviors',
  'current behavior',
  'composition',
  'known gaps',
  'known gap',
  'sections',
  'layout structure',
  'data queries',
  'data',
  'inline sub-components',
  'notes',
  'current behavior',
  'scope',
  'overview',
  'wcag compliance level',
  'key principles (pour)',
  'medical ui considerations',
  'testing checklist',
  'verification',
  'composition rules',
  'form composition',
  'card and surface composition',
  'icon contract',
  'common checks',
  'keyboard navigation',
  'screen readers',
  'color contrast',
  'motion preferences',
])

function stripMetadataLines(text) {
  return text
    .split('\n')
    .filter((line) => {
      const t = line.trim()
      if (/^- Route(s)?:/.test(t)) return false
      if (/^- Route group:/.test(t)) return false
      if (/^- Route file/.test(t)) return false
      if (/^- Layout file:/.test(t)) return false
      if (/^- Wrapper:/.test(t)) return false
      if (/^- Primary screen/.test(t)) return false
      if (/^- Layout shell:/.test(t)) return false
      if (/^apps\/web-vite\/app\/routes\//.test(t)) return false
      if (/^apps\/web-vite\/app\/components\//.test(t)) return false
      if (/^packages\/ui\/src\/components\//.test(t)) return false
      if (/^src\/features\//.test(t)) return false
      if (/lucide-react|phosphor|@\/components\/icons\/phosphor/.test(t)) return false
      return true
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function extractSections(sectionBody) {
  const chunks = []
  const regex = /^## (.+)$/gm
  const matches = [...sectionBody.matchAll(regex)]
  for (let i = 0; i < matches.length; i++) {
    const heading = matches[i][1].trim()
    const start = matches[i].index + matches[i][0].length
    const end = i + 1 < matches.length ? matches[i + 1].index : sectionBody.length
    const body = stripMetadataLines(sectionBody.slice(start, end))
    if (!body) continue
    const key = heading.toLowerCase()
    if (key === 'related docs' || key === 'persona scope' || key === 'route inventory' || key === 'screen docs') {
      continue
    }
    if (KEEP_SECTIONS.has(key) || key.startsWith('known gap')) {
      chunks.push({ heading, body })
    }
  }
  return chunks
}

function slimFile(filename) {
  const filePath = path.join(DESIGN_DIR, filename)
  const raw = fs.readFileSync(filePath, 'utf8')
  const titleMatch = raw.match(/^# (.+)/m)
  const title = titleMatch?.[1] ?? filename
  const query = ALL_TARGETS[filename] ?? 'web routes and components'

  const parts = raw.split(/\n---\n\n## Source: /)
  let out = `# ${title}\n\n`
  out += `> **Live map:** \`graphify query "${query}"\` · \`graphify explain "AppShell"\`\n`
  out += `> Route→file mapping drifts with refactors. Use graphify for navigation; this doc is the UX contract.\n\n`
  out += `See also: [\`../graphify-navigation.md\`](../graphify-navigation.md)\n\n`

  for (const part of parts.slice(1)) {
    const name = part.match(/^([^\n]+)/)?.[1]?.trim()
    if (!name || name === 'README.md') continue

    const screenTitle = part.match(/\n# ([^\n]+)/)?.[1] ?? name.replace(/\.md$/, '')
    const chunks = extractSections(part)
    if (chunks.length === 0) continue

    out += `## ${screenTitle}\n\n`
    for (const { heading, body } of chunks) {
      if (body.length < 12) continue
      out += `### ${heading}\n\n${body}\n\n`
    }
  }

  fs.writeFileSync(filePath, out.trimEnd() + '\n')
  const before = raw.split('\n').length
  const after = out.split('\n').length
  return { filename, before, after }
}

for (const filename of Object.keys(ALL_TARGETS)) {
  const result = slimFile(filename)
  console.log(`${result.filename}: ${result.before} → ${result.after} lines`)
}