# Publishing the Phase Verification Skill

> Guide for sharing this skill on GitHub and other platforms

## Option 1: GitHub Repository (Recommended)

### Step 1: Create Repository Structure

```
phase-verification-skill/
├── README.md                 # Main project readme
├── LICENSE                   # MIT or your preferred license
├── .gitignore               # Ignore reports/ folder
├── package.json             # Optional: for npm distribution
│
└── .phaseverify/            # THE SKILL FOLDER
    ├── START_HERE.md
    ├── SETUP.md
    ├── README.md
    ├── SKILL.md
    ├── FOLDER_STRUCTURE.md
    ├── INDEX.md
    ├── QUICKSTART.md
    ├── HOW_TO_USE.md
    ├── TEMPLATE.md
    ├── phases-foundation/
    │   ├── README.md
    │   ├── STATUS.md
    │   └── phase-*.md
    ├── phases-active/
    │   ├── README.md
    │   ├── STATUS.md
    │   └── phase-*.md
    └── reports/
        └── .gitkeep         # Keep folder but ignore contents
```

### Step 2: Create GitHub README.md

Create a new `README.md` in the root (outside `.phaseverify/`):

```markdown
# Phase Verification Skill

> Reusable skill for autonomous phase-based project verification

## What is This?

A framework that allows AI agents to autonomously verify software project phases using structured protocols. Works with any project that has defined phases or milestones.

## Features

- ✅ **Two-tier verification**: Foundation (concise) + Active (detailed)
- ✅ **Autonomous execution**: Agents follow protocols without human intervention
- ✅ **Parallel verification**: Use subagents for efficiency
- ✅ **Report generation**: Automated report creation
- ✅ **Neutral templates**: Works with any tech stack or project type

## Quick Install

```bash
# Clone to your project
git clone https://github.com/YOUR_USERNAME/phase-verification-skill.git
cp -r phase-verification-skill/.phaseverify /your/project/

# Or download zip and extract .phaseverify/ folder
```

## Usage

Once installed, agents can:

```
User: "Verify Phase 15"
Agent: Automatically reads .phaseverify/ → Executes → Reports results
```

## Documentation

- [Setup Guide](.phaseverify/SETUP.md) - Installation instructions
- [How to Use](.phaseverify/HOW_TO_USE.md) - Usage scenarios
- [Skill Documentation](.phaseverify/SKILL.md) - For AI agents
- [Folder Structure](.phaseverify/FOLDER_STRUCTURE.md) - Organization guide

## Customization

1. Edit `.phaseverify/INDEX.md` with your phases
2. Fill in `.phaseverify/phases-foundation/*.md`
3. Fill in `.phaseverify/phases-active/*.md`
4. Start verifying!

## License

MIT - Feel free to use in any project!
```

### Step 3: Create .gitignore

```gitignore
# Ignore generated reports
.phaseverify/reports/*.md

# But keep the folder
!.phaseverify/reports/.gitkeep

# Ignore OS files
.DS_Store
Thumbs.db

# Ignore editor files
.vscode/
.idea/
*.swp
*.swo
```

### Step 4: Create reports/.gitkeep

```bash
touch .phaseverify/reports/.gitkeep
```

### Step 5: Push to GitHub

```bash
# Initialize repo
git init

# Add files
git add .

# Commit
git commit -m "Initial commit: Phase Verification Skill v1.0"

# Add remote
git remote add origin https://github.com/YOUR_USERNAME/phase-verification-skill.git

# Push
git push -u origin main
```

---

## Option 2: NPM Package (For Node.js Projects)

### Step 1: Create package.json

```json
{
  "name": "phase-verification-skill",
  "version": "1.0.0",
  "description": "Reusable skill for autonomous phase-based project verification",
  "main": "index.js",
  "scripts": {
    "init": "node scripts/init.js",
    "verify": "node scripts/verify.js"
  },
  "keywords": [
    "verification",
    "project-management",
    "ai-agent",
    "phase-tracking",
    "skill"
  ],
  "author": "Your Name",
  "license": "MIT",
  "files": [
    ".phaseverify/",
    "scripts/",
    "README.md"
  ],
  "bin": {
    "phase-verify": "./bin/cli.js"
  }
}
```

### Step 2: Create Installation Script

Create `scripts/init.js`:

```javascript
#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const sourceDir = path.join(__dirname, '..', '.phaseverify');
const targetDir = path.join(process.cwd(), '.phaseverify');

// Copy .phaseverify to user's project
function copyFolder(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const files = fs.readdirSync(src);
  files.forEach(file => {
    const srcFile = path.join(src, file);
    const destFile = path.join(dest, file);
    
    if (fs.lstatSync(srcFile).isDirectory()) {
      copyFolder(srcFile, destFile);
    } else {
      fs.copyFileSync(srcFile, destFile);
    }
  });
}

console.log('Installing Phase Verification Skill...');
copyFolder(sourceDir, targetDir);
console.log('✅ Installed to .phaseverify/');
console.log('');
console.log('Next steps:');
console.log('1. Edit .phaseverify/INDEX.md with your phases');
console.log('2. Customize phase files in phases-foundation/ and phases-active/');
console.log('3. Start verifying!');
```

### Step 3: Publish to NPM

```bash
# Login to npm
npm login

# Publish
npm publish

# Users can then install:
# npm install phase-verification-skill
# npx phase-verification-skill init
```

---

## Option 3: Direct Download (Simplest)

### Create a Zip Distribution

```bash
# Create zip excluding reports
cd /path/to/your/project
zip -r phase-verification-skill.zip .phaseverify/ \
  -x ".phaseverify/reports/*" \
  -x ".phaseverify/reports/.gitkeep"

# Upload to:
# - GitHub Releases
# - Your website
# - File sharing service
```

### Installation via Zip

```bash
# Download and extract
curl -L -o phase-verification-skill.zip https://your-site.com/phase-verification-skill.zip
unzip phase-verification-skill.zip -d /your/project/
```

---

## Option 4: Git Submodule (For Integration)

Users can add as a submodule:

```bash
# Add as submodule
git submodule add https://github.com/YOUR_USERNAME/phase-verification-skill.git .phaseverify

# Or symlink
git clone https://github.com/YOUR_USERNAME/phase-verification-skill.git ~/phase-verification-skill
ln -s ~/phase-verification-skill/.phaseverify /your/project/.phaseverify
```

---

## Sharing Checklist

Before publishing, ensure:

- [ ] All files are neutral/generic (no project-specific content)
- [ ] `INDEX.md` has placeholder template
- [ ] All phase files have `[Status]` placeholders
- [ ] `reports/` folder has `.gitkeep`
- [ ] `.gitignore` excludes generated reports
- [ ] README explains installation
- [ ] License file included (MIT recommended)
- [ ] Version number consistent

---

## Marketing Your Skill

### Good README Sections:

1. **What is This?** - One sentence description
2. **Why Use It?** - Benefits
3. **Quick Start** - Installation in 1-2 commands
4. **Demo** - Example usage
5. **Documentation** - Links to detailed docs
6. **Contributing** - How others can help

### Tags/Keywords:

- `ai-agent`
- `project-verification`
- `phase-tracking`
- `automation`
- `project-management`
- `skill`
- `framework`

---

## Versioning

Use semantic versioning:

- `1.0.0` - Initial release
- `1.1.0` - New features
- `1.1.1` - Bug fixes
- `2.0.0` - Breaking changes

Update version in:
- Git tags: `git tag v1.0.0`
- package.json (if NPM)
- README.md

---

## Example GitHub Repo Structure

```
https://github.com/yourusername/phase-verification-skill
├── README.md              # Main project readme
├── LICENSE                # MIT license
├── CHANGELOG.md           # Version history
├── CONTRIBUTING.md        # How to contribute
│
├── .phaseverify/          # THE SKILL
│   ├── START_HERE.md
│   ├── SETUP.md
│   ├── README.md
│   ├── SKILL.md
│   └── ... (all skill files)
│
├── examples/              # Example usage
│   ├── example-project-1/
│   └── example-project-2/
│
└── docs/                  # Additional documentation
    ├── advanced-usage.md
    └── best-practices.md
```

---

## Quick Links for Users

After publishing, share these links:

```
GitHub: https://github.com/YOUR_USERNAME/phase-verification-skill
NPM: https://www.npmjs.com/package/phase-verification-skill
Docs: https://github.com/YOUR_USERNAME/phase-verification-skill#readme
```

---

**Ready to share your skill!** 🚀
