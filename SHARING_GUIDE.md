# Sharing Your Phase Verification Skill

> Complete guide for distributing this skill

## What You Have

You now have a complete, neutral, reusable phase verification framework in the `.phaseverify/` folder.

## Quick Share Options

### Option 1: GitHub (Recommended)

**Best for:** Open source sharing, community contributions

1. **Create a new GitHub repo** (e.g., `phase-verification-skill`)

2. **Copy files:**
   ```bash
   # Create repo structure
   mkdir phase-verification-skill
   cd phase-verification-skill
   
   # Copy the skill folder
   cp -r /path/to/.phaseverify .
   
   # Add the example GitHub README
   cp .phaseverify/GITHUB_README.example.md README.md
   
   # Create .gitignore
   cat > .gitignore << 'EOF'
   .phaseverify/reports/*.md
   !.phaseverify/reports/.gitkeep
   .DS_Store
   .vscode/
   .idea/
   EOF
   
   # Create .gitkeep for reports
   touch .phaseverify/reports/.gitkeep
   
   # Add license
   curl -L -o LICENSE https://api.github.com/licenses/mit
   ```

3. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial release: Phase Verification Skill v1.0"
   git remote add origin https://github.com/YOUR_USERNAME/phase-verification-skill.git
   git push -u origin main
   ```

4. **Share the link:**
   ```
   https://github.com/YOUR_USERNAME/phase-verification-skill
   ```

### Option 2: Simple ZIP Download

**Best for:** Quick sharing, private distribution

1. **Create a clean zip:**
   ```bash
   # Remove any project-specific files first
   cd /path/to/your/project
   
   # Create zip
   zip -r phase-verification-skill-v1.0.0.zip .phaseverify/ \
     -x ".phaseverify/reports/*" \
     -x "*.git*" \
     -x "node_modules/*"
   ```

2. **Share via:**
   - GitHub Releases (attach to release)
   - Google Drive / Dropbox
   - Your website
   - Email

3. **Installation instructions for users:**
   ```bash
   # Download and extract
   unzip phase-verification-skill-v1.0.0.zip -d /your/project/
   
   # Or use the installer script
   chmod +x .phaseverify/install.sh
   ./.phaseverify/install.sh
   ```

### Option 3: NPM Package

**Best for:** Node.js/JavaScript projects

1. **Create package.json:**
   ```bash
   mkdir phase-verification-skill-npm
   cd phase-verification-skill-npm
   
   cat > package.json << 'EOF'
   {
     "name": "phase-verification-skill",
     "version": "1.0.0",
     "description": "Reusable skill for autonomous phase-based project verification",
     "main": "index.js",
     "scripts": {
       "postinstall": "node scripts/postinstall.js"
     },
     "keywords": ["verification", "ai-agent", "project-management"],
     "author": "Your Name",
     "license": "MIT",
     "files": [".phaseverify/", "scripts/", "README.md"]
   }
   EOF
   ```

2. **Add postinstall script:**
   ```bash
   mkdir scripts
   cp .phaseverify/install.sh scripts/postinstall.js
   ```

3. **Publish:**
   ```bash
   npm login
   npm publish
   ```

4. **Users install with:**
   ```bash
   npm install phase-verification-skill
   ```

## What to Include

### Required Files

```
.phaseverify/ (entire folder)
â”œâ”€â”€ START_HERE.md
â”œâ”€â”€ SETUP.md
â”œâ”€â”€ README.md
â”œâ”€â”€ SKILL.md
â”œâ”€â”€ FOLDER_STRUCTURE.md
â”œâ”€â”€ INDEX.md
â”œâ”€â”€ QUICKSTART.md
â”œâ”€â”€ HOW_TO_USE.md
â”œâ”€â”€ TEMPLATE.md
â”œâ”€â”€ PUBLISHING.md (optional)
|-- phases/
|   |-- README.md
|   |-- STATUS.md
|   `-- phase-*.md (all 21 files)
â””â”€â”€ reports/
    â””â”€â”€ .gitkeep
```

### Optional Files

- `install.sh` - Installation script
- `LICENSE` - MIT license
- `CHANGELOG.md` - Version history
- `CONTRIBUTING.md` - Contribution guide

## What NOT to Include

âŒ **Don't include:**
- Generated reports in `reports/` folder (add to .gitignore)
- Project-specific content (keep templates generic)
- Node modules or dependencies
- IDE-specific files

## README Template for Your Repo

Replace `GITHUB_README.example.md` content with:

```markdown
# Phase Verification Skill
Last Updated: 2026-02-26


> Reusable skill for autonomous phase-based project verification

## Quick Install

\`\`\`bash
git clone https://github.com/YOUR_USERNAME/phase-verification-skill.git
cp -r phase-verification-skill/.phaseverify /your/project/
\`\`\`

## Usage

Once installed, AI agents can verify phases:

\`\`\`
User: "Verify Phase 15"
Agent: Automatically executes and reports
\`\`\`

## Documentation

- [Setup Guide](.phaseverify/SETUP.md)
- [How to Use](.phaseverify/HOW_TO_USE.md)

## License

MIT
```

## Versioning

Use semantic versioning:

- `1.0.0` - Initial stable release
- `1.1.0` - New features added
- `1.1.1` - Bug fixes
- `2.0.0` - Breaking changes

Tag releases:
```bash
git tag v1.0.0
git push origin v1.0.0
```

## Sharing Checklist

Before publishing:

- [ ] All files are neutral (no project-specific content)
- [ ] `INDEX.md` has template placeholders
- [ ] All phase files use `[Status]` placeholders
- [ ] `reports/` folder has `.gitkeep`
- [ ] `.gitignore` excludes generated reports
- [ ] README explains installation clearly
- [ ] License file included (MIT recommended)
- [ ] Version number is set
- [ ] Tested in a fresh project

## Where to Share

### Platforms

- **GitHub** - Primary, for open source
- **GitLab** - Alternative to GitHub
- **Bitbucket** - Another option
- **NPM** - For Node.js developers
- **Your blog/website** - For discoverability

### Communities

Share in:
- Reddit: r/webdev, r/programming, r/AI_Agents
- Twitter/X: Post with screenshots
- LinkedIn: Professional network
- Discord: AI/development servers
- Hacker News: Show HN post

## Example Tweet/Post

```
ðŸš€ Just published Phase Verification Skill!

A framework for AI agents to autonomously verify project phases.

âœ… Two-tier verification (foundation + active)
âœ… Parallel subagent execution
âœ… Automated report generation
âœ… Works with any tech stack

GitHub: github.com/YOUR_USERNAME/phase-verification-skill

#AI #DeveloperTools #ProjectManagement
```

## Getting Feedback

After sharing, ask for:
- Feature requests
- Bug reports
- Documentation improvements
- Example projects using the skill

## Next Steps

1. âœ… Make sure everything is neutral/generic
2. âœ… Create GitHub repo
3. âœ… Push all files
4. âœ… Write good README
5. âœ… Share on social media
6. âœ… Add to relevant directories/lists

---

**Ready to share?** Pick Option 1 (GitHub) and start there! ðŸš€


