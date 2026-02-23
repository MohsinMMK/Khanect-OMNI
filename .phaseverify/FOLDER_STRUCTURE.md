# Phase Verification Folder Structure

> Understanding the organization of phase verification files

## Overview

The `.phaseverify/` directory contains verification protocols for project phases. It's organized into two tiers based on phase maturity.

## Directory Structure

```
.phaseverify/
├── README.md                    # Framework overview
├── FOLDER_STRUCTURE.md          # This file
├── INDEX.md                     # Project-specific phase index
├── QUICKSTART.md               # Quick reference
├── HOW_TO_USE.md               # Detailed usage guide
├── TEMPLATE.md                 # Template for new phases
│
├── phases-foundation/          # 🏗️ FOUNDATION PHASES
│   ├── README.md               # Overview
│   ├── STATUS.md               # Quick status check
│   └── phase-*.md              # Concise verification files
│
├── phases-active/              # 🚀 ACTIVE PHASES
│   ├── README.md               # Overview
│   ├── STATUS.md               # Quick status check
│   └── phase-*.md              # Detailed verification files
│
└── reports/                    # 📊 GENERATED REPORTS
    ├── YYYY-MM-DD-all-phases-summary.md
    └── YYYY-MM-DD-phase-XX-report.md
```

## Two-Tier System

### 1. Foundation Phases (`phases-foundation/`)

**What:** Early project phases that are baselined and stable

**Characteristics:**
- Concise verification files
- Basic sanity checks
- Low priority for re-verification
- Usually marked as "Complete"

**When to verify:**
- Only if issues arise
- Major refactoring
- Explicit request

**File size:** Small (~1 KB each)

### 2. Active Phases (`phases-active/`)

**What:** Recent phases that need thorough validation

**Characteristics:**
- Detailed verification protocols
- Step-by-step checklists
- Parallel subagent strategies
- High priority before production

**When to verify:**
- Before production deployment
- Security audits
- Compliance reviews

**File size:** Larger (~2-4 KB each)

## Reports Folder

Contains **generated output** from verification runs.

**Naming convention:**
- `YYYY-MM-DD-all-phases-summary.md` - Multi-phase summary
- `YYYY-MM-DD-phase-XX-report.md` - Single phase report

**When created:**
- After completing any verification
- Never edit manually (regenerate instead)

## Quick Identification

| Folder | Detail Level | Priority | Typical Status |
|--------|--------------|----------|----------------|
| `phases-foundation/` | Concise | Low | Complete |
| `phases-active/` | Detailed | High | Mixed |
| `reports/` | Generated | N/A | Output only |

## For New Agents

1. **Start here:** Read `README.md`
2. **Check status:** Look at `INDEX.md`
3. **Find phases:** Browse `phases-foundation/` or `phases-active/`
4. **Run verification:** Follow phase file instructions
5. **Generate report:** Save to `reports/`

## Project Setup

When setting up in a new project:

1. Copy entire `.phaseverify/` structure
2. Edit `INDEX.md` with your project's phases
3. Create phase files from `TEMPLATE.md`
4. Place early phases in `phases-foundation/`
5. Place recent phases in `phases-active/`

---

**Framework Version:** 1.0
