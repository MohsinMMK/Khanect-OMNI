# Khanect OMNI Design System Documentation
Last Updated: 2026-02-26


> **Hospital Management SaaS Design System Documentation**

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

## 📂 Folder Structure

```
docs/                           # Daily developer documentation
├── README.md                      # This file - Documentation overview
├── IMPLEMENTATION_WORKFLOW.md     # ⭐ Start here for tasks
├── guides/                        # Practical implementation guides
│   ├── README.md                 # Implementation guides overview
│   ├── DESIGN_TOKENS_REFERENCE.md    # Master token values
│   ├── TOKENS_QUICK_REFERENCE.md     # One-page cheat sheet
│   ├── INTEGRATION_EXAMPLES.md       # Practical component patterns
│   ├── IMPLEMENTATION_CHECKLIST.md   # Prioritized action items
│   └── IMPLEMENTATION_LAYER_GUIDE.md # How to use these docs
└── REFACTOR_PHASES_HANDOFF.md     # Active refactoring work

.planning/                      # Reference & planning docs
├── research/
│   ├── playbooks/               # Design theory (moved from docs/)
│   │   ├── TYPOGRAPHY_PLAYBOOK.md
│   │   ├── COMPONENT_DESIGN_PLAYBOOK.md
│   │   └── ...
│   ├── sajid-*.md               # Source research
│   └── FIGMA_SOFTWARE_COLORS_ANALYSIS.md
├── phases/
│   └── plans/                   # Historical phase docs (moved from docs/)
│       ├── 2026-02-23-phase17-monorepo-plan.md
│       └── ...
└── codebase/                    # Architecture docs
    ├── STACK.md
    ├── ARCHITECTURE.md
    └── ...
```

---

## 🎯 Quick Navigation

### For Developers (Daily Use)

| Document                          | Path                                 | Purpose                                         |
| --------------------------------- | ------------------------------------ | ----------------------------------------------- |
| **🚀 IMPLEMENTATION_WORKFLOW.md** | `IMPLEMENTATION_WORKFLOW.md`         | **START HERE** - Minimal path, task-based guide |
| **Tokens Quick Reference**        | `guides/TOKENS_QUICK_REFERENCE.md`   | Keep this open while coding                     |
| **Integration Examples**          | `guides/INTEGRATION_EXAMPLES.md`     | Copy-paste component templates                  |
| **Implementation Checklist**      | `guides/IMPLEMENTATION_CHECKLIST.md` | Track compliance tasks                          |
| **Design Tokens Reference**       | `guides/DESIGN_TOKENS_REFERENCE.md`  | Complete token specifications                   |

**Start here:** `IMPLEMENTATION_WORKFLOW.md` → `guides/IMPLEMENTATION_LAYER_GUIDE.md`

### For Designers (Theory & Research)

| Document                | Path                                     | Purpose                                  |
| ----------------------- | ---------------------------------------- | ---------------------------------------- |
| **Typography Playbook** | `playbooks/TYPOGRAPHY_PLAYBOOK.md`       | Complete typography system (1443 lines)  |
| **Component Design**    | `playbooks/COMPONENT_DESIGN_PLAYBOOK.md` | Atomic design architecture (1999+ lines) |
| **Spacing Systems**     | `playbooks/SPACING_SYSTEMS_PLAYBOOK.md`  | 8pt grid methodology (1174 lines)        |
| **Animations**          | `playbooks/ANIMATIONS_PLAYBOOK.md`       | Motion design principles (1641 lines)    |

### Source Research Material

Research specs in `.planning/research/`:

**Playbooks** (detailed theory): `.planning/research/playbooks/`
- `TYPOGRAPHY_PLAYBOOK.md` - Complete typography system
- `COMPONENT_DESIGN_PLAYBOOK.md` - Atomic design architecture
- `SPACING_SYSTEMS_PLAYBOOK.md` - 8pt grid methodology
- `ANIMATIONS_PLAYBOOK.md` - Motion design principles
- `COLOR_THEORY_PLAYBOOK.md` - Color system theory
- And more...

**Source Research**: `.planning/research/sajid-*.md`
- `sajid-typography.md`, `sajid-spacing-systems.md`, etc.

**Phase Plans**: `.planning/phases/plans/`
- Historical phase documentation (17-21)

---

## 📊 THE PROGRESSIVE APPROACH

### Level 1: Survival (20 minutes)

**Files:** 3 guides only

- `IMPLEMENTATION_WORKFLOW.md`
- `guides/TOKENS_QUICK_REFERENCE.md`
- `guides/INTEGRATION_EXAMPLES.md`

**Result:** You can build components.

### Level 2: Competence (1 hour)

**Files:** Level 1 + 2 more

- `guides/IMPLEMENTATION_CHECKLIST.md`
- `guides/DESIGN_TOKENS_REFERENCE.md`

**Result:** You can set up projects properly.

### Level 3: Mastery (2-3 hours)

**Files:** Level 2 + playbooks

- Read `COMPONENT_DESIGN_PLAYBOOK.md`
- Read `SPACING_SYSTEMS_PLAYBOOK.md`

**Result:** You understand the system deeply.

### Level 4: Expert (5+ hours)

**Files:** Everything

- All playbooks
- All research in `.planning/research/`

**Result:** You can teach others and extend the system.

---

## 🚫 AVOID THIS MISTAKE

```bash
# DON'T read everything first!
cat .planning/research/playbooks/*.md  # 10,000 lines - 5 hours (reference only)
cat docs/guides/*.md                    # 2,000 lines - 1 hour
cat .planning/research/sajid-*.md      # 30,000 lines - 15 hours (deep research)

# Total: 21 hours before writing code ❌
```

## ✅ DO THIS INSTEAD

```bash
# Read the workflow guide (5 min)
cat docs/IMPLEMENTATION_WORKFLOW.md

# Keep quick ref open (always)
open docs/guides/TOKENS_QUICK_REFERENCE.md

# Look up examples as needed (2 min each)
grep "ComponentName" docs/guides/INTEGRATION_EXAMPLES.md

# Deep reference when needed (playbooks moved to .planning/)
open .planning/research/playbooks/COMPONENT_DESIGN_PLAYBOOK.md

# Total: 20 minutes, then coding ✅
```

---

## 🏥 Khanect OMNI Context

- **Stack:** Next.js 16.2.0, Tailwind CSS v4.0.14, Base UI, TypeScript 5.9.2
- **Mobile:** Expo SDK 54, React Native 0.82.0
- **Design:** Minimal Monochromatic with Subtle Glassmorphism
- **Personas:** Admin (Command Center), Provider (Clinical), Fulfillment (Service), Facilities (Taskmaster)
- **Compliance:** WCAG AA/AAA accessibility, HIPAA requirements

---

**Version:** 1.1.0  
**Last Updated:** 2026-02-23

