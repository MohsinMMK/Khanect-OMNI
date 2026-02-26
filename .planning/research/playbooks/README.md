# Design System Playbooks
Last Updated: 2026-02-26


> **Comprehensive Design System Reference Material**

These playbooks contain detailed theory, research, and methodology for the Khanect OMNI design system. Each playbook is 1000+ lines of in-depth guidance.

---

## 📚 Available Playbooks

### Core Systems

| Playbook | Lines | Topic | Key Content |
|----------|-------|-------|-------------|
| **TYPOGRAPHY_PLAYBOOK.md** | 311 | Typography system | Inter font, Major Third scale, medical data display |
| **COMPONENT_DESIGN_PLAYBOOK.md** | 1999+ | Component architecture | Atomic Design, CVA patterns, compound components |
| **SPACING_SYSTEMS_PLAYBOOK.md** | 1174 | 8pt grid system | Micro/macro spacing, semantic tokens, hospital layouts |
| **ANIMATIONS_PLAYBOOK.md** | 1641 | Motion design | Duration scales, easing functions, reduced-motion |

### Supporting Systems

| Playbook | Topic | Key Content |
|----------|-------|-------------|
| **COLOR_THEORY_PLAYBOOK.md** | Color system | Monochromatic palette, 60-30-10 rule, priority indicators |
| **LAYOUTS_AND_GRID_SYSTEMS_PLAYBOOK.md** | Grid system | 12-column grid, bento layouts, breakpoints |
| **DESIGN_WORKFLOW_PLAYBOOK.md** | Design process | Figma workflows, design-to-dev handoff, QA process |
| **CSS_TIPS_TECHNIQUES_PLAYBOOK.md** | 1564 | CSS best practices | Tailwind v4 patterns, custom properties, performance |
| **VISUAL_HIERARCHY_PLAYBOOK.md** | 886 | Visual hierarchy | Contrast, scale, grouping, medical data prioritization |

---

## 🎯 When to Use Playbooks

### Use These For:
- **Deep dives** into design system theory
- **Understanding "why"** decisions were made
- **Research and learning** about design principles
- **Training new designers** on the system
- **Academic or theoretical reference**

### Don't Use These For:
- ❌ Day-to-day coding (use `guides/` instead)
- ❌ Quick token lookups (use `guides/TOKENS_QUICK_REFERENCE.md`)
- ❌ Copy-paste component code (use `guides/INTEGRATION_EXAMPLES.md`)

---

## 🔄 Relationship to Other Docs

```
.planning/research/sajid-*.md    →  Source research material
         ↓
docs/playbooks/*.md             →  Polished, comprehensive playbooks
         ↓
docs/guides/DESIGN_TOKENS_REFERENCE.md  →  Condensed token values
         ↓
docs/guides/TOKENS_QUICK_REFERENCE.md   →  Quick lookup cheat sheet
```

---

## 🏥 Khanect OMNI Specifics

All playbooks are tailored for **hospital SaaS interfaces** with:

- **HIPAA compliance** considerations
- **Medical data visibility** requirements
- **Accessibility standards** (WCAG AA/AAA)
- **Role-based personas** (Admin, Provider, Fulfillment, Facilities)
- **Critical alert handling** (life-threatening condition indicators)

---

## 📖 Reading Recommendations

### For Developers
Start with: `COMPONENT_DESIGN_PLAYBOOK.md` → `SPACING_SYSTEMS_PLAYBOOK.md` → `TYPOGRAPHY_PLAYBOOK.md`

### For Designers
Start with: `DESIGN_WORKFLOW_PLAYBOOK.md` → `COLOR_THEORY_PLAYBOOK.md` → `VISUAL_HIERARCHY_PLAYBOOK.md`

### For Design System Maintainers
Read all playbooks + source research in `.planning/research/`

---

**Related:**
- Implementation guides: `../guides/`
- Source research: `../../.planning/research/`
- Project overview: `../../AGENTS.md`

