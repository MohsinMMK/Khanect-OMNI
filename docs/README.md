# Khanect OMNI Design System Documentation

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
docs/
├── README.md                      # This file - Documentation overview
├── IMPLEMENTATION_WORKFLOW.md     # ⭐ Start here for tasks
├── playbooks/                     # Detailed design system reference material
│   ├── README.md                 # Playbooks guide
│   ├── ANIMATIONS_PLAYBOOK.md
│   ├── COLOR_THEORY_PLAYBOOK.md
│   ├── COMPONENT_DESIGN_PLAYBOOK.md
│   ├── DESIGN_WORKFLOW_PLAYBOOK.md
│   ├── LAYOUTS_AND_GRID_SYSTEMS_PLAYBOOK.md
│   ├── SPACING_SYSTEMS_PLAYBOOK.md
│   ├── TYPOGRAPHY_PLAYBOOK.md
│   ├── CSS_TIPS_TECHNIQUES_PLAYBOOK.md
│   └── VISUAL_HIERARCHY_PLAYBOOK.md
│
├── guides/                        # Practical implementation guides
│   ├── README.md                 # Implementation guides overview
│   ├── DESIGN_TOKENS_REFERENCE.md    # Master token values
│   ├── TOKENS_QUICK_REFERENCE.md     # One-page cheat sheet
│   ├── INTEGRATION_EXAMPLES.md       # Practical component patterns
│   ├── IMPLEMENTATION_CHECKLIST.md   # Prioritized action items
│   └── IMPLEMENTATION_LAYER_GUIDE.md # How to use these docs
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

- `sajid-typography.md` - Source typography research
- `sajid-spacing-systems.md` - Source spacing research
- `sajid-animations.md` - Source animation research
- `sajid-color-theory.md` - Source color research
- `sajid-layouts-grids.md` - Source layout research
- `sajid-component-design.md` - Source component research
- `sajid-css-tips.md` - Source CSS techniques
- `sajid-design-workflows.md` - Source workflow patterns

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
cat docs/playbooks/*.md    # 10,000 lines - 5 hours
cat docs/guides/*.md        # 2,000 lines - 1 hour
cat .planning/research/*.md # 30,000 lines - 15 hours!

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

# Total: 20 minutes, then coding ✅
```

---

## 🏥 Khanect OMNI Context

- **Stack:** Next.js 16.1.6, Tailwind CSS v4, shadcn/ui, TypeScript
- **Design:** Minimal Monochromatic with Subtle Glassmorphism
- **Personas:** Admin (Command Center), Provider (Clinical), Fulfillment (Service), Facilities (Taskmaster)
- **Compliance:** WCAG AA/AAA accessibility, HIPAA requirements

---

**Version:** 1.0.0  
**Last Updated:** 2026-02-14
