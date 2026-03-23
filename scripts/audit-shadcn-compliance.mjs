#!/usr/bin/env node
/**
 * shadcn/ui Compliance Audit
 * 
 * Checks codebase for shadcn/ui best practices and conventions.
 * Run with: node scripts/audit-shadcn-compliance.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'
import { resolveWebSrcPath, toRepoRelativePath } from './lib/frontend-audit-paths.mjs'

const TARGET_DIRS = [
  resolveWebSrcPath('components'),
  resolveWebSrcPath('features'),
  resolveWebSrcPath('app'),
]

const FILE_EXTENSIONS = ['.tsx', '.ts']

const PATTERNS = {
  // Critical shadcn violations
  spaceXY: {
    pattern: /space-(x|y)-/g,
    severity: 'error',
    message: 'Use gap-* instead of space-x-* / space-y-*',
    fix: 'Replace with flex + gap-*',
  },
  
  // Exceptions:
  // - Negative space for overlapping (avatar groups): -space-x-2 is OK
  // - space-x-reverse for RTL: OK when needed
  
  // Raw Tailwind colors (should use semantic tokens)
  rawColors: {
    pattern: /\b(text|bg|border|ring)-(blue|red|green|yellow|purple|pink|gray|slate|zinc|neutral|stone|orange|amber|lime|emerald|teal|cyan|sky|indigo|violet|fuchsia|rose)-(400|500|600|700)\b/g,
    severity: 'warning',
    message: 'Use semantic color tokens (primary, muted, accent, destructive)',
    fix: 'Replace with semantic tokens like bg-primary, text-muted-foreground',
  },
  
  // Manual dark: overrides
  manualDark: {
    pattern: /dark:/g,
    severity: 'warning',
    message: 'Avoid manual dark: overrides - use semantic tokens',
    fix: 'Semantic tokens handle dark mode automatically',
  },
  
  // Hardcoded z-index on overlays (skip internal UI components)
  zIndexOnOverlay: {
    pattern: /(Dialog|Sheet|Drawer|DropdownMenu|Popover|Tooltip|HoverCard|AlertDialog).*className=.*z-50|\bclassName=.*z-\d+.*\b(Dialog|Sheet|Drawer)/g,
    severity: 'error',
    message: 'Overlay components handle their own z-index - do not override',
    fix: 'Remove z-index class',
  },
  
  // Use w-* h-* instead of size-*
  widthHeightEqual: {
    pattern: /className=.*\bw-(\d+).*\bh-\1\b/g,
    severity: 'info',
    message: 'Use size-* when width and height are equal',
    fix: 'Replace w-X h-X with size-X',
  },
  
  // Manual truncate instead of truncate shorthand
  manualTruncate: {
    pattern: /overflow-hidden.*text-ellipsis.*whitespace-nowrap|text-ellipsis.*overflow-hidden.*whitespace-nowrap/g,
    severity: 'info',
    message: 'Use "truncate" shorthand',
    fix: 'Replace with className="truncate"',
  },
  
  // Inline styles (shadcn prefers utility classes)
  inlineStyles: {
    pattern: /style=\{\{[^}]+\}\}/g,
    severity: 'warning',
    message: 'Avoid inline styles - prefer Tailwind utility classes',
    fix: 'Move styles to className using Tailwind utilities',
  },
  
  // Missing cn() for conditional classes
  manualTemplateLiteral: {
    pattern: /className=\{`[^`]*\$\{[^}]+\}[^`]*`\}/g,
    severity: 'info',
    message: 'Consider using cn() for conditional classes',
    fix: 'Use cn() from @/lib/utils for cleaner conditional classes',
  },
}

const issues = []

function scanFile(filePath) {
  // Skip internal UI components (shadcn primitives)
  if (filePath.includes('components/ui/') || filePath.includes('components\\ui\\')) {
    return
  }
  
  const content = readFileSync(filePath, 'utf-8')
  const lines = content.split('\n')
  
  lines.forEach((line, index) => {
    // Skip imports, comments, and strings
    const trimmed = line.trim()
    if (trimmed.startsWith('import ') || 
        trimmed.startsWith('//') || 
        trimmed.startsWith('*') ||
        trimmed.startsWith('/*')) {
      return
    }
    
    Object.entries(PATTERNS).forEach(([name, { pattern, severity, message, fix }]) => {
      // Reset regex lastIndex for global patterns
      pattern.lastIndex = 0
      
      const matches = line.match(pattern)
      if (matches) {
        // Filter false positives
        if (name === 'rawColors' && line.includes('var(')) {
          return // CSS variables are OK
        }
        
        // Allow negative space for avatar groups (overlapping pattern)
        if (name === 'spaceXY' && line.includes('-space-x-')) {
          return
        }
        
        issues.push({
          file: toRepoRelativePath(filePath),
          line: index + 1,
          severity,
          rule: name,
          message,
          fix,
          context: line.trim().slice(0, 100),
        })
      }
    })
  })
}

function scanDirectory(dir) {
  const entries = readdirSync(dir)
  
  for (const entry of entries) {
    const fullPath = join(dir, entry)
    const stat = statSync(fullPath)
    
    // Skip internal UI components (shadcn primitives)
    if (entry === 'ui' && fullPath.includes('components/ui')) {
      continue
    }
    
    if (stat.isDirectory() && !entry.startsWith('.') && entry !== 'node_modules' && entry !== '__tests__') {
      scanDirectory(fullPath)
    } else if (stat.isFile() && FILE_EXTENSIONS.includes(extname(entry))) {
      scanFile(fullPath)
    }
  }
}

// Main execution
console.log('🔍 Auditing shadcn/ui compliance...\n')

for (const dir of TARGET_DIRS) {
  try {
    scanDirectory(dir)
  } catch (err) {
    console.warn(`⚠️  Could not scan ${dir}: ${err.message}`)
  }
}

// Group by severity
const errors = issues.filter((i) => i.severity === 'error')
const warnings = issues.filter((i) => i.severity === 'warning')
const infos = issues.filter((i) => i.severity === 'info')

// Report
console.log(`Found ${issues.length} shadcn compliance issues:\n`)

if (errors.length > 0) {
  console.log('❌ ERRORS (must fix):')
  errors.forEach((issue) => {
    console.log(`  ${issue.file}:${issue.line}`)
    console.log(`    Rule: ${issue.rule}`)
    console.log(`    ${issue.message}`)
    console.log(`    Fix: ${issue.fix}`)
    console.log(`    Context: ${issue.context}\n`)
  })
}

if (warnings.length > 0) {
  console.log('⚠️  WARNINGS (should fix):')
  warnings.slice(0, 15).forEach((issue) => {
    console.log(`  ${issue.file}:${issue.line}`)
    console.log(`    ${issue.message}`)
    console.log(`    Context: ${issue.context}\n`)
  })
  if (warnings.length > 15) {
    console.log(`  ... and ${warnings.length - 15} more warnings\n`)
  }
}

if (infos.length > 0) {
  console.log(`ℹ️  SUGGESTIONS: ${infos.length} code style improvements available`)
}

// Summary
console.log('='.repeat(50))
console.log(`Total: ${errors.length} errors, ${warnings.length} warnings, ${infos.length} suggestions`)

if (errors.length > 0) {
  console.log('\n💡 Quick fixes:')
  console.log('  • space-x-4 → flex gap-4')
  console.log('  • space-y-4 → flex flex-col gap-4')
  console.log('  • bg-blue-500 → bg-primary')
  console.log('  • text-gray-600 → text-muted-foreground')
  console.log('  • w-4 h-4 → size-4')
  process.exit(1)
} else if (warnings.length > 0) {
  console.log('\n✅ No critical violations, but warnings should be addressed')
  process.exit(0)
} else {
  console.log('\n✅ Full shadcn/ui compliance!')
  process.exit(0)
}
