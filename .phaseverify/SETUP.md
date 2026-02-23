# Setting Up Phase Verification in a New Project

> How to install and use the phase verification framework

## What You Need

You need the **entire `.phaseverify/` folder**, not just `SKILL.md`.

## Installation

### Option 1: Copy the Folder

```bash
# Copy the entire .phaseverify/ folder to your project
cp -r /path/to/.phaseverify /your/project/
```

### Option 2: Manual Setup

Create this structure in your project:

```
your-project/
├── .phaseverify/          <- COPY THIS FOLDER
│   ├── README.md
│   ├── SKILL.md
│   ├── FOLDER_STRUCTURE.md
│   ├── INDEX.md
│   ├── QUICKSTART.md
│   ├── HOW_TO_USE.md
│   ├── TEMPLATE.md
│   ├── phases-foundation/
│   │   ├── README.md
│   │   ├── STATUS.md
│   │   └── phase-*.md
│   ├── phases-active/
│   │   ├── README.md
│   │   ├── STATUS.md
│   │   └── phase-*.md
│   └── reports/
│
└── your-project-files...
```

## Configuration

### Step 1: Customize INDEX.md

Edit `.phaseverify/INDEX.md`:

```markdown
| Phase | Name | Status | Last Verified | Report |
|-------|------|--------|---------------|--------|
| 01 | Your Phase 1 | ✅ Complete | - | - |
| 02 | Your Phase 2 | ⚠️ Partial | 2024-01-15 | [Report] |
| ... | ... | ... | ... | ... |
```

### Step 2: Customize Phase Files

For each phase in your project:

1. Copy `TEMPLATE.md` to appropriate folder:
   - Early phases → `phases-foundation/phase-XX-name.md`
   - Recent phases → `phases-active/phase-XX-name.md`

2. Fill in the template:
   - Objectives
   - Deliverables
   - Verification steps
   - Success criteria

### Step 3: Update STATUS.md Files

Edit `.phaseverify/phases-foundation/STATUS.md` and `.phaseverify/phases-active/STATUS.md` with your phase information.

## Usage

Once set up, agents can use the skill:

```
User: "Verify Phase 2"

Agent:
1. Read .phaseverify/INDEX.md
2. Found Phase 2 in phases-active/
3. Read .phaseverify/phases-active/phase-2-*.md
4. Execute verification
5. Report results
```

## Quick Test

To verify it's working:

```bash
# Check folder exists
ls .phaseverify/

# Check phase files exist
ls .phaseverify/phases-*/phase-*.md

# Check INDEX.md is customized
cat .phaseverify/INDEX.md
```

## Troubleshooting

### "Cannot find phase file"
- Ensure `.phaseverify/` is in project root
- Check phase file naming: `phase-XX-descriptive-name.md`

### "INDEX.md is empty"
- You need to customize INDEX.md with your phases
- The default is a template with placeholders

### "No verification steps"
- Phase files are templates
- You need to fill in the verification checklists

## Files Summary

| File | Purpose | Customization Needed? |
|------|---------|----------------------|
| `README.md` | Overview | No |
| `SKILL.md` | Skill documentation | No |
| `FOLDER_STRUCTURE.md` | Structure guide | No |
| `INDEX.md` | Phase list | **Yes** |
| `QUICKSTART.md` | Quick reference | No |
| `HOW_TO_USE.md` | Usage guide | No |
| `TEMPLATE.md` | Create new phases | No |
| `phases-foundation/*.md` | Foundation phases | **Yes** |
| `phases-active/*.md` | Active phases | **Yes** |
| `reports/` | Generated output | N/A |

## Important

- **SKILL.md** is just documentation
- **The entire folder** is required for the skill to work
- **INDEX.md and phase files** must be customized for your project
- **Reports folder** starts empty (populated by verification runs)

---

**Setup Version:** 1.0
