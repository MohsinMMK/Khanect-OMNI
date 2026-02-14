# Khanect OMNI Documentation

> **Hospital Management SaaS Design System Documentation**

---

## 📁 Folder Structure

```
docs/
├── README.md                      # This file - Documentation overview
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
│
└── linkguard-implementation.md    # Technical implementation docs
```

---

## 🎯 Quick Navigation

### For Developers (Daily Use)

| Document | Path | Purpose |
|----------|------|---------|
| **🚀 IMPLEMENTATION_WORKFLOW.md** | `IMPLEMENTATION_WORKFLOW.md` | **START HERE** - Minimal path, task-based guide |
| **Tokens Quick Reference** | `guides/TOKENS_QUICK_REFERENCE.md` | Keep this open while coding |
| **Integration Examples** | `guides/INTEGRATION_EXAMPLES.md` | Copy-paste component templates |
| **Implementation Checklist** | `guides/IMPLEMENTATION_CHECKLIST.md` | Track compliance tasks |
| **Design Tokens Reference** | `guides/DESIGN_TOKENS_REFERENCE.md` | Complete token specifications |

**Start here:** `IMPLEMENTATION_WORKFLOW.md` → `guides/IMPLEMENTATION_LAYER_GUIDE.md`

### For Designers (Theory & Research)

| Document | Path | Purpose |
|----------|------|---------|
| **Typography Playbook** | `playbooks/TYPOGRAPHY_PLAYBOOK.md` | Complete typography system (1443 lines) |
| **Component Design** | `playbooks/COMPONENT_DESIGN_PLAYBOOK.md` | Atomic design architecture (1999+ lines) |
| **Spacing Systems** | `playbooks/SPACING_SYSTEMS_PLAYBOOK.md` | 8pt grid methodology (1174 lines) |
| **Animations** | `playbooks/ANIMATIONS_PLAYBOOK.md` | Motion design principles (1641 lines) |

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

## 📖 Documentation Types

### Playbooks (`playbooks/`)
**Purpose:** Comprehensive reference material (1000+ lines each)  
**Audience:** Design system maintainers, advanced users, researchers  
**Content:** Theory, methodology, research, detailed explanations  
**When to use:** Deep dives, understanding "why", research

### Guides (`guides/`)
**Purpose:** Practical implementation documentation  
**Audience:** All developers (day-to-day coding)  
**Content:** Token values, code examples, checklists, cheat sheets  
**When to use:** Building components, quick lookups, sprint work

---

## 🚀 Getting Started

### New to the Project?

1. Read `guides/IMPLEMENTATION_LAYER_GUIDE.md` - Understand the documentation structure
2. Keep `guides/TOKENS_QUICK_REFERENCE.md` open while coding
3. Reference `guides/INTEGRATION_EXAMPLES.md` when building components

### Building a New Component?

1. Check `guides/INTEGRATION_EXAMPLES.md` for similar patterns
2. Reference `guides/TOKENS_QUICK_REFERENCE.md` for token values
3. Verify against `guides/IMPLEMENTATION_CHECKLIST.md`

### Researching Design Decisions?

1. Browse `playbooks/` for detailed theory
2. Check `.planning/research/` for source material
3. Review `guides/DESIGN_TOKENS_REFERENCE.md` for current standards

---

## 🏥 Khanect OMNI Context

- **Stack:** Next.js 16.1.6, Tailwind CSS v4, shadcn/ui, TypeScript
- **Design:** Minimal Monochromatic with Subtle Glassmorphism
- **Personas:** Admin (Command Center), Provider (Clinical), Fulfillment (Service), Facilities (Taskmaster)
- **Compliance:** WCAG AA/AAA accessibility, HIPAA requirements

---

**Version:** 1.0.0  
**Last Updated:** 2026-02-13
