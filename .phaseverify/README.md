# Phase Verification Framework

> Reusable skill for autonomous phase-based project verification

## What is This?

A framework for verifying software project phases using structured protocols. Works with any project that has defined phases or milestones.

## Quick Start

```
1. Read: FOLDER_STRUCTURE.md  # Understand the organization
2. Check: INDEX.md            # See all phases and status
3. Verify: Follow the phase file instructions
4. Report: Generate findings in reports/
```

## Folder Structure

```
.phaseverify/
├── README.md                    # This file
├── FOLDER_STRUCTURE.md          # Organization guide
├── INDEX.md                     # Project-specific phase index
├── QUICKSTART.md               # Quick reference
├── HOW_TO_USE.md               # Detailed usage
├── TEMPLATE.md                 # Create new phases
│
├── phases-foundation/          # 🏗️ FOUNDATION PHASES
│   ├── README.md               # Overview
│   ├── STATUS.md               # Quick status
│   └── phase-*.md              # Concise verification files
│
├── phases-active/              # 🚀 ACTIVE PHASES
│   ├── README.md
│   ├── STATUS.md               # Quick status
│   └── phase-*.md              # Detailed verification files
│
└── reports/                    # 📊 Generated reports
    └── YYYY-MM-DD-*.md
```

## How It Works

1. **Foundation phases** (`phases-foundation/`): Early project work, baselined, stable
   - Concise verification files
   - Sanity checks only
   - Low priority

2. **Active phases** (`phases-active/`): Recent work, needs verification
   - Detailed verification protocols
   - Full checklists with subagents
   - High priority before production

3. **Reports** (`reports/`): Generated output from verification runs

## Usage

### Verify a Phase

```
Read: phases-active/phase-XX-name.md
Execute: Follow the verification steps
Generate report in: reports/
```

### Check All Phases

```
Read: INDEX.md
For each active phase:
    Execute verification
Update INDEX.md with results
```

## Setting Up in a New Project

⚠️ **Important:** You need the **entire `.phaseverify/` folder**, not just `SKILL.md`.

### Quick Setup

```bash
# 1. Copy the entire folder to your project
cp -r /path/to/.phaseverify /your/project/

# 2. Customize INDEX.md with your phases
edit .phaseverify/INDEX.md

# 3. Customize phase files
edit .phaseverify/phases-foundation/*.md
edit .phaseverify/phases-active/*.md

# 4. Done! Ready to verify
```

### Detailed Setup

See [SETUP.md](SETUP.md) for complete instructions.

---

**Framework Version:** 1.0
