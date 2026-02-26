# Implementation Workflow
Last Updated: 2026-02-26


## Khanect OMNI Design System

> **Purpose:** The minimal path to implement the design system without reading every file. Task-based guidance for developers.

---

## 🎯 THE MINIMUM PATH (Read These 3 Files Only)

If you only read **3 files**, read these:

| Order | File                                 | Purpose                          | Time        |
| ----- | ------------------------------------ | -------------------------------- | ----------- |
| 1     | `guides/TOKENS_QUICK_REFERENCE.md`   | **Lookup tokens while coding**   | 5 min scan  |
| 2     | `guides/INTEGRATION_EXAMPLES.md`     | **Copy patterns for components** | 10 min scan |
| 3     | `guides/IMPLEMENTATION_CHECKLIST.md` | **Know what to implement**       | 5 min scan  |

**Total:** 20 minutes → Ready to code.

---

## 📋 TASK-BASED GUIDE

### "I need to set up tokens/spacing"

**Read:** `guides/DESIGN_TOKENS_REFERENCE.md` (Section 1: Spacing Tokens only)

**Do:**

```bash
# 1. Copy tokens to your globals.css
cat docs/guides/DESIGN_TOKENS_REFERENCE.md | grep -A 50 "SPACING TOKENS"

# 2. Add to Tailwind v4 @theme
cat docs/guides/DESIGN_TOKENS_REFERENCE.md | grep -A 30 "Tailwind v4 @theme"
```

**Don't read:**

- ❌ Full playbooks (too much theory)
- ❌ Integration examples (not ready yet)
- ❌ Specs (too detailed)

---

### "I'm building a new component"

**Read:**

1. `guides/INTEGRATION_EXAMPLES.md` → Find similar component
2. `guides/TOKENS_QUICK_REFERENCE.md` → Check specific values

**Do:**

```bash
# 1. Find pattern
grep -A 30 "PatientCard" docs/guides/INTEGRATION_EXAMPLES.md

# 2. Check spacing values
grep "p-4\|gap-2" docs/guides/TOKENS_QUICK_REFERENCE.md

# 3. Copy and adapt
```

**Don't read:**

- ❌ Component Design Playbook (unless architecture questions)
- ❌ Full token reference (use quick ref)

---

### "I need to fix a spacing issue"

**Read:** `guides/TOKENS_QUICK_REFERENCE.md` → Spacing section only

**Do:**

```bash
# Check the 8pt scale
grep -A 10 "8pt Grid" docs/guides/TOKENS_QUICK_REFERENCE.md

# Verify your value is 8pt-aligned
# 4, 8, 12, 16, 24, 32, 48, 64, 96 ✓
# 5, 10, 15, 20, 25 ✗
```

---

### "I need to implement the color system"

**Read:** `guides/DESIGN_TOKENS_REFERENCE.md` (Section 2: Color Tokens)

**Do:**

```bash
# Copy CSS variables
cat docs/guides/DESIGN_TOKENS_REFERENCE.md | grep -A 60 "COLOR TOKENS"

# Check runtime theme selectors and keys
grep -A 20 "Runtime Color Theme Variants" docs/guides/DESIGN_TOKENS_REFERENCE.md
```

---

### "I need to wire runtime color themes"

**Read:**

1. `guides/DESIGN_TOKENS_REFERENCE.md` -> Runtime Theme Wiring
2. `guides/TOKENS_QUICK_REFERENCE.md` -> Colors section

**Do:**

```bash
# 1. Verify theme selectors exist in globals.css
rg "data-color-theme=\"(slate|warm|cool|sage|rose)\"" src/app/globals.css

# 2. Verify runtime hook usage
rg "useColorTheme|app-color-theme|color-theme-changed" src/

# 3. Verify Appearance settings integration
rg "Color Theme|setColorTheme" src/components/settings/appearance/AppearanceTab.tsx
```

---

### "I need animation timing"

**Read:** `guides/TOKENS_QUICK_REFERENCE.md` → Animation section

**Do:**

```bash
# Copy Framer Motion defaults
grep -A 10 "Framer Motion" docs/guides/TOKENS_QUICK_REFERENCE.md
```

---

### "I need typography for this text"

**Read:** `guides/TOKENS_QUICK_REFERENCE.md` → Typography table

**Do:**

```bash
# Find the right token
grep -E "text-h[1-6]|text-body" docs/guides/TOKENS_QUICK_REFERENCE.md
```

---

## 🗂️ PROGRESSIVE DEPTH STRATEGY

### Level 1: Just Get Started (20 min)

**Files:** 3 guides only

- `TOKENS_QUICK_REFERENCE.md`
- `INTEGRATION_EXAMPLES.md`
- `IMPLEMENTATION_CHECKLIST.md`

**Outcome:** Can build components using tokens

---

### Level 2: Deep Implementation (1 hour)

**Files:** Level 1 + 2 more guides

- `DESIGN_TOKENS_REFERENCE.md` (complete)
- `IMPLEMENTATION_LAYER_GUIDE.md` (workflow understanding)

**Outcome:** Understand the full token system, can set up projects

---

### Level 3: Design System Expert (2-3 hours)

**Files:** Level 2 + 2-3 playbooks

- `COMPONENT_DESIGN_PLAYBOOK.md` (architecture)
- `SPACING_SYSTEMS_PLAYBOOK.md` (8pt grid theory)
- `TYPOGRAPHY_PLAYBOOK.md` (type scale)

**Outcome:** Can extend/modify the design system

---

### Level 4: Maintainer (5+ hours)

**Files:** All playbooks + research

- All 10 playbooks
- `.planning/research/sajid-*.md` (source material)

**Outcome:** Can teach others, make system-wide decisions

---

## 🎬 SPECIFIC WORKFLOWS

### Workflow 1: New Project Setup

```bash
# Step 1: Copy tokens (5 min)
cp docs/guides/DESIGN_TOKENS_REFERENCE.md ./tokens-reference.md
# Extract CSS section into globals.css

# Step 2: Configure Tailwind (5 min)
# Copy @theme block from DESIGN_TOKENS_REFERENCE.md

# Step 3: Create tokens.ts (5 min)
# Copy TypeScript object from DESIGN_TOKENS_REFERENCE.md

# Step 4: Verify with checklist (5 min)
# Check IMPLEMENTATION_CHECKLIST.md P0 items
```

**Total:** 20 minutes → Project ready

---

### Workflow 2: Build PatientCard Component

```bash
# Step 1: Find pattern (2 min)
open docs/guides/INTEGRATION_EXAMPLES.md
# Search: "PatientCard"

# Step 2: Copy template (2 min)
# Copy the complete component code

# Step 3: Adapt to your data (10 min)
# Change props, adjust content

# Step 4: Verify tokens (2 min)
open docs/guides/TOKENS_QUICK_REFERENCE.md
# Check: spacing, typography, colors
```

**Total:** 16 minutes → Component built

---

### Workflow 3: Fix Inconsistency

```bash
# Step 1: Identify issue (2 min)
# Sidebar width is wrong

# Step 2: Check master token (2 min)
grep "sidebar-width" docs/guides/DESIGN_TOKENS_REFERENCE.md
# Result: 272px

# Step 3: Check quick ref (1 min)
grep "sidebar" docs/guides/TOKENS_QUICK_REFERENCE.md

# Step 4: Fix and verify (5 min)
# Update code to 272px
```

**Total:** 10 minutes → Issue resolved

---

### Workflow 4: Code Review

```bash
# Step 1: Check checklist (5 min)
open docs/guides/IMPLEMENTATION_CHECKLIST.md
# Look for: Component-specific checklists

# Step 2: Verify tokens (5 min)
# Check: Are they using semantic tokens?
grep -E "bg-zinc|text-zinc|bg-\[" src/components/BadComponent.tsx

# Step 3: Reference examples (3 min)
# Compare to INTEGRATION_EXAMPLES.md patterns
```

**Total:** 13 minutes → Review complete

---

## 🚫 DON'T DO THIS

### ❌ The "Read Everything" Approach

```bash
# DON'T do this:
cat docs/playbooks/*.md          # 10,000 lines!
cat docs/guides/*.md              # 2,000 more
cat .planning/research/*.md       # 30,000 more!
```

**Time wasted:** 8+ hours before writing any code.

---

### ❌ The "Guess the Token" Approach

```tsx
// DON'T do this:
<div className="p-[15px] gap-[18px]">  /* Wrong! */

// DO this instead:
<div className="p-4 gap-3">           /* Use quick ref */
```

**Fix:** Check `TOKENS_QUICK_REFERENCE.md` first.

---

### ❌ The "Copy from Old Code" Approach

```tsx
// DON'T do this:
// Copying from an old component that used wrong values
<div className="w-64">  /* Was this 256px or 272px? */

// DO this instead:
// Check the master reference
grep "sidebar-width" docs/guides/DESIGN_TOKENS_REFERENCE.md
```

---

## ✅ DO THIS INSTEAD

### ✅ The "Quick Ref First" Rule

```bash
# Before using ANY value, check:
1. Open docs/guides/TOKENS_QUICK_REFERENCE.md
2. Find the section (spacing/typography/color)
3. Use the token
4. Close the file
```

**Time:** 30 seconds per value.

---

### ✅ The "Pattern Copy" Rule

```bash
# Before building a component:
1. Open docs/guides/INTEGRATION_EXAMPLES.md
2. Find similar component
3. Copy the structure
4. Adapt to your needs
```

**Time:** 2 minutes to start with correct patterns.

---

### ✅ The "Checklist Verification" Rule

```bash
# Before marking task complete:
1. Open docs/guides/IMPLEMENTATION_CHECKLIST.md
2. Find relevant component checklist
3. Verify all items
4. Mark done
```

---

## 📊 TIME COMPARISON

| Approach             | Time to First Component | Accuracy | Maintainability |
| -------------------- | ----------------------- | -------- | --------------- |
| **Read everything**  | 8+ hours                | High     | High            |
| **Use quick ref** ✅ | 20 min                  | High     | High            |
| **Guess/copy old**   | 5 min                   | Low      | Low             |

**Winner:** Quick ref approach (fast + accurate)

---

## 🎯 THE DAILY WORKFLOW

### Morning: Plan

```bash
# Check what to work on
cat docs/guides/IMPLEMENTATION_CHECKLIST.md | grep -A 5 "P1"
```

### Coding: Quick Ref

```bash
# Keep this open in a split pane
open docs/guides/TOKENS_QUICK_REFERENCE.md

# Reference while coding
```

### New Component: Copy Pattern

```bash
# Open examples, find pattern
grep -A 50 "StatsCard" docs/guides/INTEGRATION_EXAMPLES.md
```

### Review: Checklist

```bash
# Before PR, verify
open docs/guides/IMPLEMENTATION_CHECKLIST.md
```

---

## 🔍 QUICK DECISION TREE

```
I'm starting a new project
    ↓
Read: DESIGN_TOKENS_REFERENCE.md (setup section)
    ↓
Copy: CSS variables, Tailwind @theme
    ↓
Done in 20 min

---

I'm building a component
    ↓
Read: INTEGRATION_EXAMPLES.md (find pattern)
    ↓
Copy: Component template
    ↓
Ref: TOKENS_QUICK_REFERENCE.md (specific values)
    ↓
Done in 15 min

---

I need a specific token value
    ↓
Ref: TOKENS_QUICK_REFERENCE.md
    ↓
Found in 30 seconds

---

I'm confused about "why"
    ↓
Read: Relevant playbook
    ↓
Full understanding
```

---

## 💡 PRO TIPS

1. **Print TOKENS_QUICK_REFERENCE.md** — Keep at desk
2. **Bookmark INTEGRATION_EXAMPLES.md** — In your IDE
3. **Set up IDE snippets** — From common patterns
4. **Use grep/ripgrep** — Find anything in 1 second:
   ```bash
   rg "sidebar-width" docs/guides/
   ```

---

## 📚 REFERENCE: WHEN TO READ WHAT

| Task                    | Read This                     | Time     |
| ----------------------- | ----------------------------- | -------- |
| Daily coding            | `TOKENS_QUICK_REFERENCE.md`   | 30 sec   |
| New component           | `INTEGRATION_EXAMPLES.md`     | 2 min    |
| Project setup           | `DESIGN_TOKENS_REFERENCE.md`  | 15 min   |
| Sprint planning         | `IMPLEMENTATION_CHECKLIST.md` | 5 min    |
| Code review             | `IMPLEMENTATION_CHECKLIST.md` | 5 min    |
| Understanding "why"     | Relevant playbook             | 30 min   |
| Design system decisions | All playbooks                 | 2+ hours |

---

## 🏁 SUMMARY

**For 95% of development work, you only need:**

1. `guides/TOKENS_QUICK_REFERENCE.md` (cheat sheet)
2. `guides/INTEGRATION_EXAMPLES.md` (patterns)
3. `guides/IMPLEMENTATION_CHECKLIST.md` (tasks)

**The other files are for:**

- Initial project setup
- Deep understanding
- Design system maintenance
- Training new designers

**Don't read everything. Read what you need, when you need it.**

---

**Related:**

- Quick start: `guides/IMPLEMENTATION_LAYER_GUIDE.md`
- All tokens: `guides/DESIGN_TOKENS_REFERENCE.md`
- Project overview: `../GEMINI.md`

---

> **Last Updated:** 2026-02-14

