# START HERE
## Khanect OMNI Design System Documentation

> **New to this project? Read this first.**

---

## 2026-02-14 Update

- Runtime color theme system is now active (`slate`, `warm`, `cool`, `sage`, `rose`).
- Theme is persisted via `localStorage['app-color-theme']` and applied with `data-color-theme`.
- Continue token cleanup using `guides/IMPLEMENTATION_CHECKLIST.md` before adding new UI.

---

## ⚡ THE 5-MINUTE START

### I just want to start coding

1. **Open this file:** `IMPLEMENTATION_WORKFLOW.md`
2. **Find your task:** Look up what you're working on
3. **Read only that section:** 2-5 minutes
4. **Start coding**

---

## 📚 WHAT EXISTS HERE

### For Daily Coding (6 files)

| File | Purpose | When to Use |
|------|---------|-------------|
| **`IMPLEMENTATION_WORKFLOW.md`** | **What to read when** | ⭐ START HERE |
| `guides/TOKENS_QUICK_REFERENCE.md` | **Cheat sheet** | Keep open while coding |
| `guides/INTEGRATION_EXAMPLES.md` | **Code patterns** | Copy component templates |
| `guides/IMPLEMENTATION_CHECKLIST.md` | **Tasks** | Sprint planning & reviews |
| `guides/DESIGN_TOKENS_REFERENCE.md` | **Complete tokens** | Project setup |
| `guides/IMPLEMENTATION_LAYER_GUIDE.md` | **Docs guide** | Understand structure |

### For Deep Research (10 files in `playbooks/`)

Only read these if you need to understand the "why" behind design decisions.

---

## 🎯 EXAMPLE: "I need to work on spacing"

### ❌ DON'T do this:
- Read all 10 playbooks (10,000+ lines)
- Read all guides (2,000+ lines)
- Spend 8 hours reading

### ✅ DO this:
```bash
# Open the workflow guide
cat docs/IMPLEMENTATION_WORKFLOW.md | grep -A 20 "I need to set up tokens/spacing"

# Result: Tells you to read DESIGN_TOKENS_REFERENCE.md spacing section only

# Copy the tokens
cat docs/guides/DESIGN_TOKENS_REFERENCE.md | grep -A 30 "SPACING TOKENS"

# Done in 10 minutes
```

---

## 🎯 EXAMPLE: "I'm building a PatientCard"

### ❌ DON'T do this:
- Read Component Design Playbook (2,343 lines)
- Read Spacing Playbook (907 lines)
- Read Color Theory Playbook (1,678 lines)
- Spend 3 hours reading

### ✅ DO this:
```bash
# Open integration examples
grep -A 50 "PatientCard" docs/guides/INTEGRATION_EXAMPLES.md

# Copy the code
# Adapt to your needs

# Check specific values in quick ref
grep "p-4\|gap-2" docs/guides/TOKENS_QUICK_REFERENCE.md

# Done in 15 minutes
```

---

## 📊 THE PROGRESSIVE APPROACH

### Level 1: Survival (20 minutes)
**Files:** 3 guides only
- `IMPLEMENTATION_WORKFLOW.md`
- `guides/TOKENS_QUICK_REFERENCE.md`
- `guides/INTEGRATION_EXAMPLES.md`

**Result:** You can build components.

---

### Level 2: Competence (1 hour)
**Files:** Level 1 + 2 more
- `guides/IMPLEMENTATION_CHECKLIST.md`
- `guides/DESIGN_TOKENS_REFERENCE.md`

**Result:** You can set up projects properly.

---

### Level 3: Mastery (2-3 hours)
**Files:** Level 2 + playbooks
- Read `COMPONENT_DESIGN_PLAYBOOK.md`
- Read `SPACING_SYSTEMS_PLAYBOOK.md`

**Result:** You understand the system deeply.

---

### Level 4: Expert (5+ hours)
**Files:** Everything
- All playbooks
- All research in `.planning/research/`

**Result:** You can teach others and extend the system.

---

## 🚫 AVOID THIS MISTAKE

```bash
# DON'T read everything first!
cat docs/playbooks/*.md    # 10,000 lines - 5 hours
cat docs/guides/*.md        # 2,000 lines - 1 hour
cat .planning/research/*.md # 30,000 lines - 15 hours!

# Total: 21 hours before writing code ❌
```

---

## ✅ DO THIS INSTEAD

```bash
# Read the workflow guide (5 min)
cat docs/IMPLEMENTATION_WORKFLOW.md

# Keep quick ref open (always)
open docs/guides/TOKENS_QUICK_REFERENCE.md

# Look up examples as needed (2 min each)
grep "ComponentName" docs/guides/INTEGRATION_EXAMPLES.md

# Total: 20 minutes, then coding ✅
```

---

## 🎬 QUICK DECISIONS

| If you want to... | Read this |
|-------------------|-----------|
| Start a new project | `IMPLEMENTATION_WORKFLOW.md` → "I need to set up tokens" |
| Build a component | `IMPLEMENTATION_WORKFLOW.md` → "I'm building a component" |
| Fix a bug | `IMPLEMENTATION_WORKFLOW.md` → "I need to fix a spacing issue" |
| Understand tokens | `guides/TOKENS_QUICK_REFERENCE.md` |
| Copy code | `guides/INTEGRATION_EXAMPLES.md` |
| Check my work | `guides/IMPLEMENTATION_CHECKLIST.md` |
| Learn the "why" | `playbooks/` (pick relevant one) |

---

## 📁 FOLDER STRUCTURE

```
docs/
├── START_HERE.md                    ⭐ You are here
├── IMPLEMENTATION_WORKFLOW.md       ⭐ Start here for tasks
│
├── guides/                          # Daily coding (6 files)
│   ├── TOKENS_QUICK_REFERENCE.md    # Cheat sheet
│   ├── INTEGRATION_EXAMPLES.md      # Code patterns
│   ├── IMPLEMENTATION_CHECKLIST.md  # Tasks
│   ├── DESIGN_TOKENS_REFERENCE.md   # Full tokens
│   └── IMPLEMENTATION_LAYER_GUIDE.md
│
└── playbooks/                       # Deep research (10 files)
    ├── TYPOGRAPHY_PLAYBOOK.md
    ├── SPACING_SYSTEMS_PLAYBOOK.md
    ├── COMPONENT_DESIGN_PLAYBOOK.md
    └── ... (7 more)
```

---

## 💡 REMEMBER

> **Don't read everything. Read what you need, when you need it.**

The documentation is organized in layers:
- **Workflow** → Tells you what to read
- **Guides** → Practical implementation
- **Playbooks** → Deep theory

**Start with the workflow. Everything else follows.**

---

**Next:** Open `IMPLEMENTATION_WORKFLOW.md` and find your task.
