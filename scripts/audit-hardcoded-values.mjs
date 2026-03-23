#!/usr/bin/env node
/**
 * Hardcoded Values Audit
 * 
 * Scans the codebase for hardcoded values that should be moved to config.
 * Run with: node scripts/audit-hardcoded-values.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, extname } from 'node:path'
import { resolveWebSrcPath, toRepoRelativePath } from './lib/frontend-audit-paths.mjs'

const TARGET_DIRS = [
  resolveWebSrcPath('components'),
  resolveWebSrcPath('features'),
  resolveWebSrcPath('app'),
]

const FILE_EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js']
const TEST_FILE_PATTERN = /\.(test|spec)\.[jt]sx?$/
const IGNORED_URL_MATCHES = new Set([
  'http://www.w3.org/2000/svg',
  'https://www.w3.org/2000/svg',
])

// Patterns to detect
const PATTERNS = {
  // Hardcoded magic numbers (common ones)
  magicNumbers: {
    pattern: /\b(200|300|400|500|404|401|403|600|800|1000|1024|1920)\b/g,
    severity: 'warning',
    message: 'Potentially hardcoded magic number',
  },
  
  // Hardcoded pixel values
  hardcodedPixels: {
    pattern: /["']\d+px["']/g,
    severity: 'error',
    message: 'Hardcoded pixel value - use Tailwind or CSS variables',
  },
  
  // Hardcoded colors (hex)
  hardcodedColors: {
    pattern: /#[0-9A-Fa-f]{3,8}\b/g,
    severity: 'error',
    message: 'Hardcoded color - use semantic tokens from theme',
  },
  
  // Hardcoded durations
  hardcodedDurations: {
    pattern: /setTimeout\([^,]+,\s*(\d+)\s*\)/g,
    severity: 'warning',
    message: 'Hardcoded timeout duration - use APP_CONFIG',
  },
  
  // Hardcoded strings that should be i18n
  hardcodedStrings: {
    pattern: /["']([A-Z][a-z]+\s+){2,}[a-zA-Z]*["']/g,
    severity: 'info',
    message: 'Consider i18n for user-facing string',
  },
  
  // Direct API URLs
  hardcodedUrls: {
    pattern: /https?:\/\/[^\s"']+/g,
    severity: 'error',
    message: 'Hardcoded URL - use env config',
  },
  
  // Inline styles
  inlineStyles: {
    pattern: /style=\{\{[^}]+\}\}/g,
    severity: 'warning',
    message: 'Inline styles - prefer Tailwind classes',
  },
}

const issues = []

function shouldSkipFile(filePath) {
  return filePath.includes('__tests__') || TEST_FILE_PATTERN.test(filePath)
}

function isIgnoredMatch(name, match, line) {
  if (name === 'hardcodedUrls' && IGNORED_URL_MATCHES.has(match)) {
    return line.includes('xmlns=') || line.includes('data:image/svg+xml')
  }

  return false
}

function scanFile(filePath) {
  if (shouldSkipFile(filePath)) {
    return
  }

  const content = readFileSync(filePath, 'utf-8')
  const lines = content.split('\n')
  
  lines.forEach((line, index) => {
    // Skip comments and imports
    if (line.trim().startsWith('//') || 
        line.trim().startsWith('*') ||
        line.trim().startsWith('import ') ||
        line.trim().startsWith('export ')) {
      return
    }
    
    Object.entries(PATTERNS).forEach(([name, { pattern, severity, message }]) => {
      const matches = line.match(pattern)
      if (matches) {
        // Filter out false positives
        if (name === 'magicNumbers' && 
            (line.includes('status') || line.includes('HTTP'))) {
          return // HTTP status codes are OK
        }
        
        if (name === 'hardcodedStrings' && 
            (line.includes('className') || line.includes('type='))) {
          return // Class names and types are OK
        }

        if (isIgnoredMatch(name, matches[0], line)) {
          return
        }
        
        issues.push({
          file: toRepoRelativePath(filePath),
          line: index + 1,
          severity,
          message,
          match: matches[0],
          context: line.trim().slice(0, 80),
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
    
    if (stat.isDirectory() && !entry.startsWith('.') && entry !== 'node_modules' && entry !== '__tests__') {
      scanDirectory(fullPath)
    } else if (stat.isFile() && FILE_EXTENSIONS.includes(extname(entry))) {
      scanFile(fullPath)
    }
  }
}

// Main execution
console.log('🔍 Auditing codebase for hardcoded values...\n')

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
console.log(`Found ${issues.length} issues:\n`)

if (errors.length > 0) {
  console.log('❌ ERRORS (must fix):')
  errors.forEach((issue) => {
    console.log(`  ${issue.file}:${issue.line}`)
    console.log(`    ${issue.message}`)
    console.log(`    Found: "${issue.match}"`)
    console.log(`    Context: ${issue.context}\n`)
  })
}

if (warnings.length > 0) {
  console.log('⚠️  WARNINGS (should fix):')
  warnings.slice(0, 20).forEach((issue) => {
    console.log(`  ${issue.file}:${issue.line} - ${issue.message}`)
    console.log(`    Context: ${issue.context}\n`)
  })
  if (warnings.length > 20) {
    console.log(`  ... and ${warnings.length - 20} more warnings\n`)
  }
}

if (infos.length > 0) {
  console.log(`ℹ️  INFO: ${infos.length} suggestions for i18n improvements`)
}

// Summary
console.log('='.repeat(50))
console.log(`Total: ${errors.length} errors, ${warnings.length} warnings, ${infos.length} suggestions`)

if (errors.length > 0) {
  console.log('\n💡 Recommendations:')
  console.log('  • Move pixel values to UI_CONFIG')
  console.log('  • Move colors to theme tokens')
  console.log('  • Move URLs to env config')
  console.log('  • Use APP_CONFIG for timeouts and durations')
  process.exit(1)
} else {
  console.log('\n✅ No critical hardcoded values found!')
  process.exit(0)
}
