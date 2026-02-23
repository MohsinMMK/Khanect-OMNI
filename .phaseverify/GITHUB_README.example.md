# Phase Verification Skill

> Reusable skill for autonomous phase-based project verification

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/yourusername/phase-verification-skill)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## What is This?

A framework that allows AI agents to autonomously verify software project phases using structured protocols. Works with any project that has defined phases or milestones.

## ✨ Features

- ✅ **Two-tier verification**: Foundation (concise) + Active (detailed)
- ✅ **Autonomous execution**: Agents follow protocols without human intervention
- ✅ **Parallel verification**: Use subagents for efficiency
- ✅ **Report generation**: Automated report creation
- ✅ **Neutral templates**: Works with any tech stack or project type
- ✅ **No dependencies**: Pure markdown, works anywhere

## 🚀 Quick Start

### Installation

```bash
# Option 1: Clone to your project
git clone https://github.com/yourusername/phase-verification-skill.git
cp -r phase-verification-skill/.phaseverify /your/project/

# Option 2: Download and extract
# Download zip from GitHub releases and extract .phaseverify/ folder

# Option 3: NPM (if published)
npm install phase-verification-skill
npx phase-verification-skill init
```

### Setup

```bash
cd /your/project/.phaseverify

# 1. Edit INDEX.md with your phases
$EDITOR INDEX.md

# 2. Customize phase files
$EDITOR phases-foundation/*.md
$EDITOR phases-active/*.md
```

### Usage

Once installed, AI agents can verify phases:

```
User: "Verify Phase 15"

Agent:
1. Reads .phaseverify/INDEX.md
2. Finds Phase 15 in phases-active/
3. Reads phase-15-security.md
4. Executes verification checklist
5. Generates report
6. Outputs summary:
   
   Phase 15: ✅ PASS (85%)
   - Access Controls: ✅
   - Audit Logging: ✅
   - Application Security: ⚠️
   
   Report: reports/2024-01-15-phase-15-report.md
```

## 📁 What's Included

```
.phaseverify/
├── START_HERE.md          ← Start here
├── SETUP.md               ← Installation guide
├── README.md              ← Framework overview
├── SKILL.md               ← For AI agents
├── INDEX.md               ← Your phases (customize)
│
├── phases-foundation/     ← Early phases
│   └── phase-*.md
│
├── phases-active/         ← Recent phases
│   └── phase-*.md
│
└── reports/               ← Generated reports
```

## 📖 Documentation

| File | Purpose |
|------|---------|
| [START_HERE.md](.phaseverify/START_HERE.md) | Quick start guide |
| [SETUP.md](.phaseverify/SETUP.md) | Detailed installation |
| [HOW_TO_USE.md](.phaseverify/HOW_TO_USE.md) | Usage scenarios |
| [SKILL.md](.phaseverify/SKILL.md) | Agent documentation |
| [FOLDER_STRUCTURE.md](.phaseverify/FOLDER_STRUCTURE.md) | Organization guide |

## 🎯 Use Cases

- **Before production deployment**: Verify all active phases
- **Security audits**: Comprehensive security review
- **Compliance checks**: Regulatory requirement verification
- **Project handoffs**: Ensure completeness before transfer
- **Code reviews**: Structured review process

## 🛠️ Customization

### 1. Define Your Phases

Edit `.phaseverify/INDEX.md`:

```markdown
| Phase | Name | Status | Last Verified |
|-------|------|--------|---------------|
| 01 | Foundation | ✅ Complete | 2024-01-01 |
| 02 | Core Features | ✅ Complete | 2024-01-01 |
| 03 | Security | ⚠️ Partial | 2024-01-15 |
```

### 2. Create Phase Files

Copy `TEMPLATE.md` to create new phases:

```bash
cp .phaseverify/TEMPLATE.md .phaseverify/phases-active/phase-03-security.md
```

Fill in:
- Objectives
- Deliverables
- Verification steps
- Success criteria

### 3. Run Verification

```
Agent reads phase file → Executes checks → Generates report
```

## 📊 Example Report

```markdown
# Phase 15 Verification Report

| Area | Status | Score |
|------|--------|-------|
| Access Controls | ✅ | 100% |
| Audit Logging | ✅ | 100% |
| Application Security | ⚠️ | 75% |

## Issues Found

| Priority | Issue | Fix |
|----------|-------|-----|
| 🟡 HIGH | Missing health endpoint | Create /api/health |

## Verdict

⚠️ PARTIAL - Fix before production
```

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md).

## 📝 License

MIT License - feel free to use in any project!

## 🙏 Acknowledgments

Created with the Carl + GSD workflow in mind.

---

**Ready to verify?** Start with [START_HERE.md](.phaseverify/START_HERE.md)!
