/**
 * Sync Agent Documentation Files
 * 
 * This script keeps AGENTS.md, CLAUDE.md, and GEMINI.md in sync.
 * AGENTS.md is the master file - changes are copied to the others.
 * 
 * Usage: node scripts/sync-agents.js
 * Or via npm: npm run sync-agents
 */

/* eslint-disable */
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const MASTER_FILE = 'AGENTS.md';
const SYNC_FILES = ['CLAUDE.md', 'GEMINI.md'];

function syncAgentDocs() {
  const masterPath = path.join(ROOT_DIR, MASTER_FILE);
  
  // Check if master file exists
  if (!fs.existsSync(masterPath)) {
    console.error(`❌ Master file not found: ${MASTER_FILE}`);
    process.exit(1);
  }

  // Read master content
  const masterContent = fs.readFileSync(masterPath, 'utf8');
  console.log(`📖 Read master file: ${MASTER_FILE}`);

  // Sync to other files
  let synced = 0;
  for (const file of SYNC_FILES) {
    const targetPath = path.join(ROOT_DIR, file);
    
    // Check if content is different (or file doesn't exist)
    let needsUpdate = true;
    if (fs.existsSync(targetPath)) {
      const currentContent = fs.readFileSync(targetPath, 'utf8');
      needsUpdate = currentContent !== masterContent;
    }

    if (needsUpdate) {
      fs.writeFileSync(targetPath, masterContent, 'utf8');
      console.log(`✅ Synced: ${file}`);
      synced++;
    } else {
      console.log(`⏭️  Already in sync: ${file}`);
    }
  }

  console.log(`\n🎉 Done! ${synced} file(s) updated.`);
}

// Run sync
syncAgentDocs();
