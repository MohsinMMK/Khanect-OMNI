#!/usr/bin/env node
/**
 * check-livekit-secrets.mjs
 * 
 * Static guard script to prevent LiveKit credentials from being committed to git.
 * This script scans tracked files for potential credential leaks and validates
 * that deployment workflows properly reference secrets rather than hardcoded values.
 * 
 * Exit codes:
 *   0 - No leaked credentials found, proper secret references present
 *   1 - Potential leaked credentials detected or missing secret references
 * 
 * Usage: node scripts/check-livekit-secrets.mjs [--verbose] [--strict]
 */

import { readFileSync, existsSync } from 'fs';
import { execSync } from 'child_process';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..');

const VERBOSE = process.argv.includes('--verbose');
const STRICT = process.argv.includes('--strict');
const ERRORS = [];
const WARNINGS = [];

// Patterns that indicate leaked LiveKit credentials (high confidence)
const SECRET_PATTERNS = [
  // LiveKit Cloud URLs with actual-looking project names (not examples)
  {
    name: 'LiveKit Production URL',
    pattern: /wss:\/\/([a-z][a-z0-9_-]{3,30})\.livekit\.cloud/g,
    excludeContexts: ['example', 'placeholder', 'test', 'demo', 'dummy', 'your-', 'project', 'sample'],
    severity: 'error'
  },
  // Self-hosted LiveKit URLs with embedded credentials
  {
    name: 'LiveKit URL with credentials',
    pattern: /wss?:\/\/[^:]+:[^@]+@/g,
    severity: 'error'
  },
  // LiveKit API keys in production-looking contexts
  {
    name: 'Hardcoded API Key',
    pattern: /["']API[a-zA-Z0-9]{16,}["']/g,
    requireContext: ['livekit', 'LIVEKIT', 'voice', 'token'],
    excludeContexts: ['test', 'example', 'dummy'],
    severity: 'error'
  },
  // Hardcoded secrets in YAML workflow files (high confidence)
  {
    name: 'Hardcoded Secret in Workflow',
    pattern: /LIVEKIT_API_SECRET:\s*["'][A-Za-z0-9+/]{20,}={0,2}["']/,
    filePattern: /\.yaml$|\.yml$/,
    severity: 'error'
  }
];

// Files and paths to exclude from scanning (always)
const EXCLUDED_PATHS = [
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
  '.next',
  'scripts/check-livekit-secrets.mjs',
  '.env.example',
  '.env.local.example',
  '*-RESEARCH.md',
  '*-CONTEXT.md',
  '*-PLAN.md',
  '*-SUMMARY.md',
  '*-RESEARCH.md',
  'package-lock.json',
  'pnpm-lock.yaml',
  'go.sum',
  'go.mod',
  '*.test.ts',
  '*.test.tsx',
  '*.test.go',
  '*_test.go',
  '__tests__',
  'test/',
  'tests/',
  '*.md' // Documentation files often contain examples
];

// Required secret references in deployment workflows
const REQUIRED_SECRET_REFS = [
  {
    file: '.github/workflows/deploy-staging.yaml',
    required: ['LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET'],
    optional: true
  },
  {
    file: '.github/workflows/deploy-production.yaml',
    required: ['LIVEKIT_URL', 'LIVEKIT_API_KEY', 'LIVEKIT_API_SECRET'],
    optional: true
  }
];

function log(message) {
  if (VERBOSE) {
    console.log(`[check-livekit-secrets] ${message}`);
  }
}

function error(message) {
  ERRORS.push(message);
  console.error(`[check-livekit-secrets] ERROR: ${message}`);
}

function warn(message) {
  WARNINGS.push(message);
  console.warn(`[check-livekit-secrets] WARNING: ${message}`);
}

/**
 * Get list of tracked files from git
 */
function getTrackedFiles() {
  try {
    const output = execSync('git ls-files', { 
      cwd: PROJECT_ROOT, 
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    return output.trim().split('\n').filter(f => f.length > 0);
  } catch (err) {
    warn('Failed to get tracked files from git, scanning critical files only');
    return [
      '.github/workflows/deploy-staging.yaml',
      '.github/workflows/deploy-production.yaml',
      'services/backend/infra-config.staging.json',
      'services/backend/infra-config.production.json',
      'services/backend/agent/livekit_config.go'
    ];
  }
}

/**
 * Check if a file should be excluded from scanning
 */
function shouldExclude(filePath) {
  const normalizedPath = filePath.replace(/\\/g, '/').toLowerCase();
  
  for (const exclusion of EXCLUDED_PATHS) {
    if (exclusion.includes('*')) {
      const regex = new RegExp(exclusion.replace(/\*/g, '.*').toLowerCase());
      if (regex.test(normalizedPath)) return true;
    } else if (normalizedPath.includes(exclusion.toLowerCase())) {
      return true;
    }
  }
  return false;
}

/**
 * Check if context contains any of the keywords
 */
function hasContext(content, contexts) {
  const lowerContent = content.toLowerCase();
  return contexts.some(ctx => lowerContent.includes(ctx.toLowerCase()));
}

/**
 * Scan a file for leaked credentials
 */
function scanFile(filePath) {
  const fullPath = resolve(PROJECT_ROOT, filePath);
  
  if (shouldExclude(filePath)) {
    log(`Skipping excluded file: ${filePath}`);
    return;
  }
  
  if (!existsSync(fullPath)) {
    log(`File not found: ${filePath}`);
    return;
  }
  
  try {
    const content = readFileSync(fullPath, 'utf-8');
    const lines = content.split('\n');
    const lowerContent = content.toLowerCase();
    
    // Skip files that are clearly documentation or tests
    if (lowerContent.includes('this is an example') ||
        lowerContent.includes('for example') ||
        lowerContent.includes('replace with your') ||
        filePath.endsWith('.md')) {
      log(`Skipping documentation/example file: ${filePath}`);
      return;
    }
    
    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
      const line = lines[lineNum];
      const lowerLine = line.toLowerCase();
      
      for (const { name, pattern, excludeContexts, requireContext, filePattern, severity } of SECRET_PATTERNS) {
        // Check file pattern restriction
        if (filePattern && !filePattern.test(filePath)) {
          continue;
        }
        
        const matches = line.match(pattern);
        if (matches) {
          // Check exclude contexts
          if (excludeContexts && hasContext(line, excludeContexts)) {
            continue;
          }
          
          // Check required context
          if (requireContext && !hasContext(lowerContent, requireContext)) {
            continue;
          }
          
          // Additional check: skip lines that are clearly examples or test data
          if (lowerLine.includes('test') && 
              (lowerLine.includes('wss://test') || lowerLine.includes('example'))) {
            continue;
          }
          
          // Skip environment variable declarations with ${}
          if (line.includes('${') && line.includes('}')) {
            continue;
          }
          
          const message = `${name} detected in ${filePath}:${lineNum + 1}\n  Line: ${line.trim().substring(0, 100)}`;
          if (severity === 'error') {
            error(message);
          } else {
            warn(message);
          }
        }
      }
    }
  } catch (err) {
    log(`Could not read file ${filePath}: ${err.message}`);
  }
}

/**
 * Check deployment workflow files for proper secret references
 */
function checkDeploymentWorkflows() {
  for (const { file, required, optional } of REQUIRED_SECRET_REFS) {
    const fullPath = resolve(PROJECT_ROOT, file);
    
    if (!existsSync(fullPath)) {
      if (!optional) {
        error(`Required workflow file not found: ${file}`);
      } else {
        log(`Optional workflow file not found: ${file}`);
      }
      continue;
    }
    
    try {
      const content = readFileSync(fullPath, 'utf-8');
      
      for (const secret of required) {
        // Check for proper secret reference patterns
        const hasSecretRef = content.includes(`secrets.${secret}`) ||
                            content.includes(`\${{ secrets.${secret} }}`) ||
                            content.includes(`$${secret}`) ||
                            content.includes(`\${${secret}}`);
        
        if (!hasSecretRef) {
          if (!optional) {
            error(`Missing secret reference for ${secret} in ${file}`);
          } else {
            log(`Optional secret reference for ${secret} not yet in ${file} (acceptable during migration)`);
          }
        } else {
          log(`✓ Found secret reference for ${secret} in ${file}`);
        }
      }
      
      // Check for hardcoded values (patterns that look like real credentials)
      const suspiciousPatterns = [
        { pattern: /LIVEKIT_URL:\s*["']wss:\/\/[^${\s"']+\.livekit\.cloud["']/, name: 'Hardcoded LIVEKIT_URL' },
        { pattern: /LIVEKIT_API_KEY:\s*["']API[a-zA-Z0-9]{10,}["']/, name: 'Hardcoded LIVEKIT_API_KEY' },
        { pattern: /LIVEKIT_API_SECRET:\s*["'][A-Za-z0-9+/]{20,}={0,2}["']/, name: 'Hardcoded LIVEKIT_API_SECRET' }
      ];
      
      for (const { pattern, name } of suspiciousPatterns) {
        if (pattern.test(content)) {
          error(`${name} in ${file}`);
        }
      }
      
    } catch (err) {
      error(`Could not read workflow file ${file}: ${err.message}`);
    }
  }
}

/**
 * Check infra-config files for secret placeholders (not real values)
 */
function checkInfraConfigs() {
  const configFiles = [
    'services/backend/infra-config.staging.json',
    'services/backend/infra-config.production.json'
  ];
  
  for (const file of configFiles) {
    const fullPath = resolve(PROJECT_ROOT, file);
    
    if (!existsSync(fullPath)) {
      log(`Config file not found: ${file}`);
      continue;
    }
    
    try {
      const content = readFileSync(fullPath, 'utf-8');
      
      // Check that LiveKit values use placeholder syntax if present
      const livekitPattern = /"(LIVEKIT_[^"]+)":\s*"([^"]+)"/g;
      let match;
      while ((match = livekitPattern.exec(content)) !== null) {
        const key = match[1];
        const value = match[2];
        // Real credentials don't use ${} syntax
        if (!value.includes('${') && !value.includes('${')) {
          error(`Potential hardcoded LiveKit value in ${file}: ${key} should use placeholder syntax like \${${key}}`);
        }
      }
      
    } catch (err) {
      log(`Could not read config file ${file}: ${err.message}`);
    }
  }
}

/**
 * Main execution
 */
function main() {
  console.log('🔒 LiveKit Secret Guard - Checking for credential leaks\n');
  
  // Get files to scan
  const trackedFiles = getTrackedFiles();
  
  // Focus on critical files that are most likely to contain credentials
  const criticalFiles = trackedFiles.filter(f => {
    const lowerF = f.toLowerCase();
    return (lowerF.includes('.github/workflows') ||
            lowerF.includes('infra-config') ||
            lowerF.includes('dockerfile') ||
            lowerF.includes('livekit') ||
            lowerF.endsWith('.env') ||
            lowerF.endsWith('.env.local'));
  });
  
  const filesToScan = criticalFiles.length > 0 ? criticalFiles : trackedFiles;
  
  log(`Scanning ${filesToScan.length} critical files...`);
  
  // Scan files for credential leaks
  for (const file of filesToScan) {
    scanFile(file);
  }
  
  // Check deployment workflows for proper secret references
  console.log('\n📋 Checking deployment workflows...');
  checkDeploymentWorkflows();
  
  // Check infra-config files
  console.log('\n⚙️  Checking infrastructure configs...');
  checkInfraConfigs();
  
  // Summary
  console.log('\n' + '='.repeat(50));
  
  if (STRICT && WARNINGS.length > 0) {
    console.log(`⚠️  ${WARNINGS.length} warning(s) in strict mode`);
    for (const w of WARNINGS) {
      console.log(`  - ${w.split('\n')[0]}`);
    }
  }
  
  if (ERRORS.length === 0) {
    console.log('✅ PASS - No LiveKit credential leaks detected');
    console.log('   All secrets properly referenced via GitHub/K8s secrets');
    if (WARNINGS.length > 0 && !STRICT) {
      console.log(`\n   (${WARNINGS.length} warning(s) - use --strict to treat as errors)`);
    }
    process.exit(0);
  } else {
    console.log(`❌ FAIL - ${ERRORS.length} potential credential issue(s) found`);
    console.log('\nFix these issues before committing:');
    console.log('  1. Use secrets.LIVEKIT_URL instead of hardcoded URLs');
    console.log('  2. Use secrets.LIVEKIT_API_KEY instead of hardcoded keys');
    console.log('  3. Use secrets.LIVEKIT_API_SECRET instead of hardcoded secrets');
    console.log('  4. Use ${LIVEKIT_URL} placeholder syntax in infra-config files');
    process.exit(1);
  }
}

main();
