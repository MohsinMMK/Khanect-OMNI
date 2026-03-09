#!/usr/bin/env node
/**
 * Layout Spacing Consistency Check
 * 
 * Ensures all layout components use the standard 16px (p-4) padding
 * and follow the UniversalLayout pattern.
 */

import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'

const LAYOUT_DIR = 'apps/web/src/components/shared/layout'
const STANDARD_PADDING = 'p-4'
const CSS_VAR_PADDING = 'var(--layout-content-gap)'

// Layout files that must have consistent padding
const REQUIRED_LAYOUT_FILES = [
  'AppShell.tsx',
  'ProviderAppShell.tsx', 
  'FacilitiesAppShell.tsx',
  'FulfillmentAppShell.tsx',
  'UniversalLayout.tsx',
]

// Layout files that are exempt (different layout patterns)
const EXEMPT_LAYOUT_FILES = [
  'AnalyticsLayout.tsx',  // Tab layout, not shell
]

const errors = []
const warnings = []

console.log('🔍 Checking layout spacing consistency...\n')

// Check each layout file
for (const file of REQUIRED_LAYOUT_FILES) {
  const filePath = join(LAYOUT_DIR, file)
  
  try {
    const content = readFileSync(filePath, 'utf-8')
    
    // Check for standard padding (handles quotes and template literals)
    const hasStandardPadding = new RegExp(`className=.*["\'].*${STANDARD_PADDING}.*["\']`).test(content) ||
                                content.includes(`"${STANDARD_PADDING}"`) ||
                                content.includes(`'${STANDARD_PADDING}'`) ||
                                content.includes(`\`${STANDARD_PADDING}\``)
    
    // Check for CSS variable usage
    const hasCssVarPadding = content.includes(CSS_VAR_PADDING)
    
    // Check for hardcoded px values that aren't 16px (4 * 4)
    const hasHardcodedPadding = /p-\[\d+px\]/.test(content)
    const hardcodedMatches = content.match(/p-\[(\d+)px\]/g) || []
    
    if (!hasStandardPadding && !hasCssVarPadding) {
      errors.push(`❌ ${file}: Missing ${STANDARD_PADDING} or ${CSS_VAR_PADDING} padding`)
    } else if (hasStandardPadding) {
      console.log(`✅ ${file}: Uses ${STANDARD_PADDING}`)
    } else if (hasCssVarPadding) {
      console.log(`✅ ${file}: Uses ${CSS_VAR_PADDING}`)
    }
    
    // Warn about hardcoded padding values
    if (hasHardcodedPadding) {
      warnings.push(`⚠️  ${file}: Has hardcoded padding ${hardcodedMatches.join(', ')}`)
    }
    
    // Check for common anti-patterns
    if (content.includes('p-6') || content.includes('p-8')) {
      warnings.push(`⚠️  ${file}: Uses non-standard padding (p-6/p-8) - should use p-4`)
    }
    
  } catch (err) {
    errors.push(`❌ ${file}: File not found or unreadable`)
  }
}

// Check for layout files not in our list
console.log('\n📁 Checking for unregistered layout files...')
const existingFiles = readdirSync(LAYOUT_DIR).filter(f => f.endsWith('AppShell.tsx') || f.endsWith('Layout.tsx'))
const unregisteredFiles = existingFiles.filter(f => 
  !REQUIRED_LAYOUT_FILES.includes(f) && !EXEMPT_LAYOUT_FILES.includes(f)
)

if (unregisteredFiles.length > 0) {
  warnings.push(`⚠️  Unregistered layout files found: ${unregisteredFiles.join(', ')}`)
}

// Summary
console.log('\n' + '='.repeat(50))

if (errors.length === 0 && warnings.length === 0) {
  console.log('✅ All layout spacing checks passed!')
  process.exit(0)
} else {
  if (errors.length > 0) {
    console.log('\n❌ ERRORS:')
    errors.forEach(e => console.log(`   ${e}`))
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️  WARNINGS:')
    warnings.forEach(w => console.log(`   ${w}`))
  }
  
  console.log('\n💡 Fix: Ensure all layouts use the UniversalLayout component or follow the p-4 standard')
  process.exit(1)
}
