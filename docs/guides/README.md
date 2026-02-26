# Implementation Guides
Last Updated: 2026-02-26


> **Practical Documentation for Day-to-Day Development**

These guides provide actionable, code-ready documentation for implementing the Khanect OMNI design system. Keep these open while coding.

---

## 📚 Available Guides

### Primary Guides

| Guide | Purpose | When to Use |
|-------|---------|-------------|
| **TOKENS_QUICK_REFERENCE.md** | One-page cheat sheet of all tokens | **Keep this open while coding** |
| **INTEGRATION_EXAMPLES.md** | Complete component examples | Building new components, copy/paste templates |
| **DESIGN_TOKENS_REFERENCE.md** | Complete token specifications and values | Setting up tokens, resolving inconsistencies |
| **IMPLEMENTATION_CHECKLIST.md** | Prioritized action items (P0/P1/P2) | Sprint planning, code reviews, tracking progress |
| **IMPLEMENTATION_LAYER_GUIDE.md** | Overview of all documentation | Onboarding, understanding the docs structure |
| **RADIX_TO_BASE_UI_MIGRATION.md** | UI library migration guide | Migrating components from Radix to Base UI |

---

## 🚀 Quick Start

### 1. First Time Here?
👉 **START WITH: `../IMPLEMENTATION_WORKFLOW.md`** — Task-based guide (what to read when)

Then read: **./IMPLEMENTATION_LAYER_GUIDE.md** — Understand the docs structure

Learn:
- How this documentation is organized
- Which docs to use when
- Workflow for different roles

### 2. Building Components?
👉 Keep Open: **TOKENS_QUICK_REFERENCE.md**

Quick access to:
- Spacing values
- Typography sizes
- Color tokens
- Animation durations
- Border radius values

### 3. Need Code Examples?
👉 Reference: **./INTEGRATION_EXAMPLES.md**

Complete implementations of:
- PatientCard (all 5 design systems)
- StatsCard (Bento grid)
- Sidebar (GSAP animations)
- Critical Alert (medical context)
- Form Input

### 4. Tracking Tasks?
👉 Check: **./IMPLEMENTATION_CHECKLIST.md**

Prioritized tasks:
- P0: Critical fixes (destructive color, alert animations)
- P1: High priority (component standardization)
- P2: Medium priority (code organization)

### 5. Token Specifications?
👉 Reference: **./DESIGN_TOKENS_REFERENCE.md**

Complete specs for:
- CSS custom properties
- Tailwind v4 @theme configuration
- TypeScript token objects
- All spacing, color, typography, animation, layout tokens

---

## 🎯 Use Cases

### "What's the spacing for card padding?"
→ **TOKENS_QUICK_REFERENCE.md** → Spacing table → `p-4` = 16px

### "How do I build a PatientCard?"
→ **./INTEGRATION_EXAMPLES.md** → Copy PatientCard template

### "What's the standard animation duration?"
→ **TOKENS_QUICK_REFERENCE.md** → Animation table → `duration-fast` = 200ms

### "What should I work on next?"
→ **./IMPLEMENTATION_CHECKLIST.md** → Check P0/P1 items

### "Are we using 272px or 256px for sidebar?"
→ **./DESIGN_TOKENS_REFERENCE.md** → Confirmed: 272px

---

## 🔄 Relationship to Playbooks

```
.playbooks/TYPOGRAPHY_PLAYBOOK.md     →  Detailed theory (1443 lines)
         ↓
DESIGN_TOKENS_REFERENCE.md            →  Condensed token values
         ↓
TOKENS_QUICK_REFERENCE.md             →  One-page cheat sheet
```

**Playbooks** = Why (theory, research)  
**Guides** = How (practical implementation)

---

## 🏥 Medical Context

All guides include **hospital SaaS specific patterns**:

- **Critical alerts** — 0ms animation delay
- **Destructive color** — Life-threatening only
- **Tabular numbers** — Aligned vitals display
- **Monospace fonts** — Medical record numbers
- **Priority borders** — Left border indicators
- **Accessibility** — WCAG AA/AAA compliance

---

## 📁 File Organization

```
guides/
├── README.md                          # This file
├── IMPLEMENTATION_LAYER_GUIDE.md      # Documentation overview
├── DESIGN_TOKENS_REFERENCE.md         # Master token values
├── TOKENS_QUICK_REFERENCE.md          # Cheat sheet
├── INTEGRATION_EXAMPLES.md            # Component patterns
├── IMPLEMENTATION_CHECKLIST.md        # Action items
└── RADIX_TO_BASE_UI_MIGRATION.md      # UI migration guide
```

---

## 💡 Pro Tips

1. **Print TOKENS_QUICK_REFERENCE.md** — Keep at your desk
2. **Bookmark ./INTEGRATION_EXAMPLES.md** — Copy patterns frequently
3. **Check ./IMPLEMENTATION_CHECKLIST.md** — Before each sprint
4. **Reference ./DESIGN_TOKENS_REFERENCE.md** — When resolving conflicts

---

**Related:**
- Detailed theory: `../playbooks/`
- Source research: `../../.planning/research/`
- Project overview: `../../AGENTS.md`

