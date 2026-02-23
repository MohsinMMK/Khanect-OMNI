# 🚀 START HERE

> Quick guide to using the Phase Verification Framework

## What Is This?

A **reusable skill** for verifying software project phases autonomously using structured protocols.

## ⚠️ IMPORTANT: You Need the ENTIRE Folder

**`SKILL.md` alone won't work.** You need the complete `.phaseverify/` folder structure.

## Quick Setup (2 Minutes)

### Step 1: Copy the Folder

```bash
# Copy entire .phaseverify/ folder to your project
cp -r /path/to/.phaseverify /your/project/

# Or manually copy all files and folders
```

### Step 2: Customize

1. **Edit `INDEX.md`** - Add your project's phases
2. **Edit phase files** - Fill in `phases-foundation/*.md` and `phases-active/*.md`
3. **Update STATUS.md files** - Add your phase status

### Step 3: Use

```
User: "Verify Phase 15"
Agent: Automatically reads files and executes verification
```

## File Overview

| File | Purpose | Read This If... |
|------|---------|-----------------|
| `START_HERE.md` | Quick start guide | You're new to this |
| `SETUP.md` | Detailed setup instructions | You need installation help |
| `README.md` | Framework overview | You want to understand how it works |
| `SKILL.md` | Skill documentation for agents | You're an agent using this |
| `FOLDER_STRUCTURE.md` | Explains folder organization | You're confused about folders |
| `INDEX.md` | Your project's phases | You need to see all phases |
| `QUICKSTART.md` | Command reference | You need quick commands |
| `HOW_TO_USE.md` | Usage scenarios | You want usage examples |

## Folder Structure

```
.phaseverify/
├── START_HERE.md          <- YOU ARE HERE
├── SETUP.md               <- Installation guide
├── README.md              <- Overview
├── SKILL.md               <- Skill documentation
├── INDEX.md               <- Your phases (CUSTOMIZE)
│
├── phases-foundation/     <- Early phases (CUSTOMIZE)
│   ├── STATUS.md
│   └── phase-*.md
│
├── phases-active/         <- Recent phases (CUSTOMIZE)
│   ├── STATUS.md
│   └── phase-*.md
│
└── reports/               <- Generated reports (auto-created)
```

## What Gets Customized?

**You MUST customize:**
- `INDEX.md` - Your phase list
- `phases-foundation/*.md` - Your foundation phases
- `phases-active/*.md` - Your active phases
- `phases-foundation/STATUS.md` - Your foundation status
- `phases-active/STATUS.md` - Your active status

**DON'T customize:**
- `README.md`
- `SKILL.md`
- `FOLDER_STRUCTURE.md`
- `QUICKSTART.md`
- `HOW_TO_USE.md`
- `TEMPLATE.md`

## How It Works

```
User says: "Verify Phase 15"
    ↓
Agent reads: .phaseverify/INDEX.md
    ↓
Agent finds: Phase 15 is in phases-active/
    ↓
Agent reads: .phaseverify/phases-active/phase-15-*.md
    ↓
Agent executes: Verification checklist
    ↓
Agent generates: .phaseverify/reports/YYYY-MM-DD-phase-15-report.md
    ↓
Agent outputs: Summary with status
```

## Common Issues

### "Can't find phase file"
→ Ensure you copied the ENTIRE `.phaseverify/` folder

### "INDEX.md is empty"
→ You need to fill it with your project's phases

### "No verification steps"
→ Phase files are templates - fill them in

## Next Steps

1. Read [SETUP.md](SETUP.md) for detailed installation
2. Read [README.md](README.md) to understand the framework
3. Customize [INDEX.md](INDEX.md) with your phases
4. Start verifying!

---

**Framework Version:** 1.0
