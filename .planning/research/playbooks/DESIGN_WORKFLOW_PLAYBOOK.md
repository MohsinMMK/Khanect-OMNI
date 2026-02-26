# 🎨 Top-Tier Website Design Workflows Playbook
Last Updated: 2026-02-26


> **A Comprehensive Guide Based on Sajid's Design Methodology**  
> **Channel:** @whosajid / @sajidlearning  
> **Primary Reference:** "The Easy Way to Design Top Tier Websites" (1.1M+ views)

---

## 📋 Table of Contents

1. [Core Concepts](#1-core-concepts)
2. [Code Examples & Resources](#2-code-examples--resources)
3. [Hospital SaaS Context](#3-hospital-saas-context)
4. [Design Specs & Phase Breakdown](#4-design-specs--phase-breakdown)
5. [Checklists](#5-checklists)
6. [Action Steps](#6-action-steps)
7. [Common Mistakes to Avoid](#7-common-mistakes-to-avoid)
8. [Video References](#8-video-references)

---

## 1. Core Concepts

### 1.1 Sajid's Complete Design Philosophy

Sajid's approach to designing top-tier websites centers on **efficiency through systems**. Rather than reinventing the wheel for every project, he advocates for building a repeatable workflow that leverages:

- **Design inspiration libraries** (Mobbin)
- **Consistent typography systems** (Google Fonts + Type Scales)
- **Atomic Design methodology** (Brad Frost)
- **Practical UI patterns** (Refactoring UI principles)

#### 💡 Key Insight
> "The key design principles and practical tips to build top tier websites aren't about having innate talent—they're about having the right process and resources." — Sajid

### 1.2 The Sajid Workflow: From Brief to Final Design

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SAJID'S 6-PHASE DESIGN WORKFLOW                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  PHASE 1: INSPIRATION                                                    │
│  ├── Browse Mobbin for real-world design patterns                       │
│  ├── Capture screenshots of effective UI solutions                      │
│  └── Create mood board with 10-15 reference designs                     │
│                                                                          │
│  PHASE 2: FOUNDATION SETUP                                               │
│  ├── Select font family from Google Fonts                               │
│  ├── Establish type scale using modular scale                           │
│  ├── Define color palette (primary, secondary, neutral)                 │
│  └── Set up 8px grid system                                             │
│                                                                          │
│  PHASE 3: ATOMIC DESIGN SYSTEM                                           │
│  ├── Atoms: Buttons, inputs, labels, icons                              │
│  ├── Molecules: Search bars, form fields, cards                         │
│  ├── Organisms: Headers, product cards, navigation                      │
│  ├── Templates: Page layouts with placeholders                          │
│  └── Pages: Final designs with real content                             │
│                                                                          │
│  PHASE 4: COMPONENT BUILDING                                             │
│  ├── Build Figma components with variants                               │
│  ├── Apply auto-layout for flexibility                                  │
│  ├── Create component documentation                                     │
│  └── Test component responsiveness                                      │
│                                                                          │
│  PHASE 5: PAGE COMPOSITION                                               │
│  ├── Assemble templates using organisms                                 │
│  ├── Apply real content to templates                                    │
│  ├── Refine visual hierarchy                                            │
│  └── Add micro-interactions                                             │
│                                                                          │
│  PHASE 6: HANDOFF & ITERATION                                            │
│  ├── Create developer documentation                                     │
│  ├── Generate design tokens                                             │
│  ├── Conduct design review with stakeholders                            │
│  └── Iterate based on feedback                                          │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.3 Design Thinking Process

Sajid's methodology aligns with the **Double Diamond** design process:

| Phase | Action | Output |
|-------|--------|--------|
| **Discover** | Research, inspiration gathering, user needs analysis | Inspiration board, user insights |
| **Define** | Synthesize findings, establish design principles | Design brief, style guide foundation |
| **Develop** | Build components, create layouts, prototype | Design system, high-fidelity mockups |
| **Deliver** | Document, handoff, test, iterate | Production-ready designs, documentation |

#### 💡 Key Insight
> "Design systems speed up your team's workflow. Rather than reinventing the wheel every time a new request comes through, teams can reuse already established UI puzzle pieces to roll out new pages and features faster than ever before." — Brad Frost, Atomic Design

### 1.4 Efficiency in Design

Sajid emphasizes three pillars of design efficiency:

**1. Reference-First Approach**
- Don't design from a blank canvas
- Use Mobbin to find patterns that solve similar problems
- Deconstruct why effective designs work

**2. Systematic Typography**
- Use established font families (Inter, Open Sans, Work Sans)
- Apply consistent type scales
- Maintain vertical rhythm

**3. Reusable Components**
- Build everything as a component
- Use Figma variants for states
- Document component usage

---

## 2. Code Examples & Resources

### 2.1 Type Scale Generator

Sajid provides a CodePen for generating type scales:

**URL:** https://codepen.io/whosajid/pen/dyBPWro

```css
/* Example Type Scale Based on Major Third (1.25) */
:root {
  /* Base size: 16px */
  --text-xs: 0.64rem;    /* 10.24px */
  --text-sm: 0.8rem;     /* 12.8px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.25rem;    /* 20px */
  --text-xl: 1.563rem;   /* 25px */
  --text-2xl: 1.953rem;  /* 31.25px */
  --text-3xl: 2.441rem;  /* 39.06px */
  --text-4xl: 3.052rem;  /* 48.83px */
}
```

### 2.2 CSS Architecture for Design Systems

```css
/* Design Token Foundation */
:root {
  /* Colors */
  --color-primary: #3b82f6;
  --color-primary-hover: #2563eb;
  --color-secondary: #64748b;
  --color-background: #fafafa;
  --color-surface: #ffffff;
  --color-text-primary: #18181b;
  --color-text-secondary: #71717a;
  --color-border: #e4e4e7;
  
  /* Spacing (8px base grid) */
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  
  /* Border Radius */
  --radius-sm: 0.375rem;  /* 6px */
  --radius-md: 0.5rem;    /* 8px */
  --radius-lg: 0.75rem;   /* 12px */
  --radius-xl: 1rem;      /* 16px */
  
  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
}

/* Component: Button */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-3) var(--space-6);
  font-size: var(--text-base);
  font-weight: 500;
  border-radius: var(--radius-lg);
  transition: all 150ms ease;
  cursor: pointer;
}

.btn--primary {
  background-color: var(--color-primary);
  color: white;
}

.btn--primary:hover {
  background-color: var(--color-primary-hover);
}

.btn--secondary {
  background-color: transparent;
  border: 1px solid var(--color-border);
  color: var(--color-text-primary);
}
```

### 2.3 Recommended Google Fonts

Per Sajid's recommendations:

| Font | Best For | Characteristics |
|------|----------|-----------------|
| **Inter** | UI, body text | Highly legible, extensive weight range |
| **Open Sans** | General purpose | Friendly appearance, open forms |
| **Work Sans** | Headlines | Optimized for screen, airy feel |
| **Lexend** | Readability | Designed for low vision readers |
| **Source Sans 3** | Professional UI | Adobe's open source grotesque |
| **DM Sans** | Modern interfaces | Geometric, clean terminals |

### 2.4 Figma Component Structure Template

```
📁 Design System
├── 📁 01 - Foundations
│   ├── 🎨 Colors
│   ├── 🔤 Typography
│   ├── 📐 Spacing
│   └── ⬜ Effects & Shadows
│
├── 📁 02 - Components
│   ├── 📁 Atoms
│   │   ├── Button
│   │   ├── Input
│   │   ├── Label
│   │   ├── Icon
│   │   └── Avatar
│   │
│   ├── 📁 Molecules
│   │   ├── Search Bar
│   │   ├── Form Field
│   │   ├── Card
│   │   └── Navigation Item
│   │
│   └── 📁 Organisms
│       ├── Header
│       ├── Footer
│       ├── Data Table
│       └── Sidebar
│
├── 📁 03 - Templates
│   ├── Dashboard Layout
│   ├── Auth Layout
│   └── Settings Layout
│
└── 📁 04 - Pages
    ├── Dashboard
    ├── Login
    └── Settings
```

### 2.5 Workflow Automation Snippets

```javascript
// Figma Plugin: Batch Rename Layers
// Useful for organizing design systems

const selection = figma.currentPage.selection;

selection.forEach((node, index) => {
  node.name = `Component/${node.name}/${index + 1}`;
});

figma.notify(`Renamed ${selection.length} layers`);
```

---

## 3. Hospital SaaS Context

### 3.1 Understanding Medical User Needs

Healthcare UX design requires understanding **five distinct user personas**:

| Persona | Primary Goals | Design Considerations |
|---------|---------------|----------------------|
| **Patients** | Access records, book appointments, understand results | Simplicity, accessibility, reassurance |
| **Physicians** | Quick data access, diagnosis support, prescribing | Speed, accuracy, minimal clicks |
| **Nurses** | Patient monitoring, medication tracking, handoffs | At-a-glance info, mobile-friendly |
| **Administrators** | Scheduling, billing, resource management | Efficiency, reporting, bulk actions |
| **IT/Compliance** | Security monitoring, audit trails, system health | Dashboards, alerts, granular controls |

#### 🏥 Hospital Context
> "In healthcare, where users often rely on digital tools for critical information or services, UX design plays a vital role in shaping their overall experience. A simple error, like a mislabeled button or confusing workflow, can have serious consequences." — Healthcare UX Best Practices

### 3.2 Information Architecture for Health Data

```
┌─────────────────────────────────────────────────────────────────┐
│              HOSPITAL DASHBOARD INFORMATION ARCHITECTURE         │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  LEVEL 1: GLOBAL NAVIGATION                                      │
│  ├── Dashboard (Overview)                                        │
│  ├── Patients (Directory)                                        │
│  ├── Schedule (Appointments)                                     │
│  ├── Tasks (To-dos & Alerts)                                     │
│  ├── Analytics (Reports)                                         │
│  └── Settings (Configuration)                                    │
│                                                                  │
│  LEVEL 2: CONTEXTUAL NAVIGATION                                  │
│  ├── Patient Detail                                              │
│  │   ├── Overview (Vitals, allergies)                            │
│  │   ├── History (Visits, conditions)                            │
│  │   ├── Medications (Current & past)                            │
│  │   ├── Lab Results (Tests & imaging)                           │
│  │   └── Notes (Clinical documentation)                          │
│  │                                                               │
│  └── Schedule Detail                                             │
│      ├── Day View                                                │
│      ├── Week View                                               │
│      └── Month View                                              │
│                                                                  │
│  LEVEL 3: ACTION PANELS                                          │
│  ├── Quick Actions (Prescribe, order labs)                       │
│  ├── Communication (Message team)                                │
│  └── Documentation (Add notes)                                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Iterative Design with Medical Staff Feedback

**The Iterative Convergent Mixed Methods Design** (adapted for healthcare):

| Iteration | Focus | Participants | Methods |
|-----------|-------|--------------|---------|
| **Round 1** | Discovery | 5-8 staff | Interviews, paper prototypes |
| **Round 2** | Workflow validation | 8-10 staff | Clickable prototypes, task analysis |
| **Round 3** | Usability refinement | 10-15 staff | Digital prototypes, SUS scoring |
| **Round 4** | Pre-launch testing | 20+ staff | Beta version, time-on-task metrics |

#### 💡 Key Insight
> "Testing mHealth interventions with patients reveals preferences and concerns unique to the tested population. Developing an intervention with insights from stakeholders will potentially improve the process and outcome." — NCBI Research

### 3.4 Design Handoff to Developers

**Healthcare-Specific Handoff Checklist:**

```markdown
## Component Documentation Template

### Component: Patient Card

**Purpose:** Display critical patient information at a glance

**Props:**
| Prop | Type | Required | Description |
|------|------|----------|-------------|
| patientName | string | Yes | Full name (max 50 chars) |
| patientId | string | Yes | Medical record number |
| priority | 'critical' \| 'high' \| 'medium' \| 'low' | Yes | Care priority level |
| vitals | VitalSigns | No | Latest vital readings |
| alerts | Alert[] | No | Active clinical alerts |

**Accessibility:**
- [ ] Color not sole indicator of priority (icons + text)
- [ ] Screen reader announces priority level first
- [ ] Keyboard navigable
- [ ] Focus indicator visible

**Compliance:**
- [ ] No PHI displayed without authentication
- [ ] Auto-logout after 15min inactivity
- [ ] Audit trail for all data access
```

### 3.5 Testing with Actual Healthcare Workflows

**Critical Testing Scenarios:**

1. **Emergency Response** - Can a physician access critical patient data in under 10 seconds?
2. **Shift Handoff** - Can nurses transfer patient responsibility with minimal errors?
3. **Medication Administration** - Does the system prevent wrong-patient/wrong-drug errors?
4. **High-Stress Conditions** - Is the interface usable during emergency situations?
5. **Interruption Recovery** - Can users resume tasks after interruptions?

### 3.6 Compliance and Safety Considerations

| Regulation | Design Impact |
|------------|---------------|
| **HIPAA** | Encryption indicators, access controls, audit logs |
| **FDA 21 CFR Part 11** | Electronic signatures, validation workflows |
| **WCAG 2.1 AA** | Color contrast, screen reader support, keyboard navigation |
| **ISO 9241-210** | Human-centered design process documentation |

#### ⚠️ Mistake Alert
> "Don't skip user testing with medical staff. What seems intuitive to a designer may be dangerous in a clinical context. Always test with actual users in their work environment."

---

## 4. Design Specs & Phase Breakdown

### 4.1 Phase-by-Phase Workflow

#### Phase 1: Discovery & Research (Week 1)

**Deliverables:**
- [ ] Stakeholder interview notes
- [ ] User persona definitions
- [ ] Competitive analysis document
- [ ] Inspiration board (Mobbin screenshots)
- [ ] Design requirements document

**Timeline:** 3-5 days

**Tools:**
- Mobbin (inspiration)
- Notion (documentation)
- Miro (collaboration)

---

#### Phase 2: Foundation & Strategy (Week 2)

**Deliverables:**
- [ ] Typography system (type scale)
- [ ] Color palette (primary, secondary, semantic)
- [ ] Spacing system (8px grid)
- [ ] Design principles document
- [ ] Component inventory list

**Timeline:** 3-4 days

**Tools:**
- Figma (design tokens)
- CodePen (type scale testing)
- Coolors or ColorHunt (palette generation)

---

#### Phase 3: Design System Atoms (Week 3)

**Deliverables:**
- [ ] Button component (all states)
- [ ] Input components (text, select, checkbox)
- [ ] Typography styles (H1-H6, body, caption)
- [ ] Icon set (standardized sizes)
- [ ] Color styles (documented)

**Timeline:** 5 days

**Figma Setup:**
```
Component Properties to Configure:
├── Button
│   ├── Variant: Primary / Secondary / Ghost
│   ├── Size: Small / Medium / Large
│   ├── State: Default / Hover / Active / Disabled
│   └── Icon: None / Left / Right
│
└── Input
    ├── Variant: Default / Error / Success / Disabled
    ├── Size: Small / Medium / Large
    └── Type: Text / Password / Number / Email
```

---

#### Phase 4: Molecules & Organisms (Weeks 4-5)

**Deliverables:**
- [ ] Form field molecules
- [ ] Card components
- [ ] Navigation organisms
- [ ] Data table component
- [ ] Modal/Dialog components

**Timeline:** 10 days

**Key Components:**
| Component | Variants | Complexity |
|-----------|----------|------------|
| Patient Card | 4 priority levels × 2 sizes | Medium |
| Schedule Event | 3 types × 2 states | Low |
| Alert Banner | 4 severity levels | Low |
| Data Table | Sortable, filterable, pagination | High |
| Navigation | Collapsed, expanded, mobile | Medium |

---

#### Phase 5: Templates & Layouts (Week 6)

**Deliverables:**
- [ ] Dashboard template
- [ ] Detail view template
- [ ] Form layout template
- [ ] Auth screens template
- [ ] Responsive breakpoints defined

**Timeline:** 5 days

**Template Specifications:**
```
Dashboard Template
├── Header (64px height)
│   ├── Logo (left)
│   ├── Global search (center)
│   └── User menu (right)
│
├── Sidebar (240px width, collapsible to 64px)
│   ├── Navigation items
│   └── Collapse toggle
│
└── Main Content Area
    ├── Page header (title + actions)
    ├── Content grid (12-column)
    └── Footer (optional)
```

---

#### Phase 6: High-Fidelity Pages (Weeks 7-8)

**Deliverables:**
- [ ] All critical user journeys designed
- [ ] Empty states designed
- [ ] Error states designed
- [ ] Loading states designed
- [ ] Micro-interactions defined

**Timeline:** 10 days

---

#### Phase 7: Handoff Documentation (Week 9)

**Deliverables:**
- [ ] Component library documentation
- [ ] Design token export
- [ ] Interaction specifications
- [ ] Accessibility annotations
- [ ] Developer handoff file

**Timeline:** 5 days

---

### 4.2 Tools and Resources

| Category | Tool | Purpose |
|----------|------|---------|
| **Inspiration** | Mobbin | Real-world design patterns |
| **Design** | Figma | UI design, prototyping |
| **Typography** | Google Fonts | Free font families |
| **Type Scale** | CodePen (Sajid) | Generate type scales |
| **Color** | Coolors | Palette generation |
| **Icons** | Lucide | Consistent icon set |
| **Documentation** | Notion | Design documentation |
| **Handoff** | Figma Dev Mode | Developer handoff |
| **Testing** | Maze | Usability testing |

### 4.3 Books & Learning Resources

**Sajid's Recommended Books:**
1. **"Atomic Design" by Brad Frost** - Methodology for design systems
2. **"Refactoring UI" by Adam Wathan & Steve Schoger** - Practical UI tips

**Additional Resources:**
- **"Don't Make Me Think" by Steve Krug** - Usability principles
- **"The Design of Everyday Things" by Don Norman** - Design psychology
- **"Thinking with Type" by Ellen Lupton** - Typography fundamentals

---

## 5. Checklists

### 5.1 Project Kickoff Checklist

```markdown
## Pre-Design Phase

### Stakeholder Alignment
- [ ] Project goals documented
- [ ] Success metrics defined
- [ ] Timeline approved
- [ ] Budget confirmed
- [ ] Key stakeholders identified

### Research & Discovery
- [ ] User interviews scheduled
- [ ] Competitive analysis complete
- [ ] Existing assets audited
- [ ] Technical constraints documented
- [ ] Compliance requirements identified

### Setup
- [ ] Figma project created
- [ ] Team access configured
- [ ] Design system template copied
- [ ] Inspiration board started
- [ ] Communication channels established

### For Hospital SaaS Specifically:
- [ ] HIPAA compliance checklist reviewed
- [ ] Clinical workflows mapped
- [ ] User personas validated with staff
- [ ] Emergency use cases identified
- [ ] Integration requirements documented
```

### 5.2 Design Phase Checklist

```markdown
## Design Execution

### Foundation
- [ ] Typography scale defined
- [ ] Color palette finalized
- [ ] Spacing system established
- [ ] Grid system configured
- [ ] Design principles documented

### Components
- [ ] All atoms created as components
- [ ] Variants configured correctly
- [ ] Auto-layout applied
- [ ] Component properties set
- [ ] Naming convention followed

### Layouts
- [ ] All templates created
- [ ] Responsive states designed
- [ ] Navigation flows mapped
- [ ] Edge cases handled
- [ ] Loading states included

### Quality Assurance
- [ ] Color contrast checked (WCAG AA)
- [ ] Typography hierarchy clear
- [ ] Spacing consistent
- [ ] Alignment verified
- [ ] Component behavior tested

### Documentation
- [ ] Component usage guidelines written
- [ ] Design tokens documented
- [ ] Interaction specs defined
- [ ] Accessibility notes added
```

### 5.3 Handoff Checklist

```markdown
## Developer Handoff

### Design Files
- [ ] All components organized
- [ ] Pages clearly labeled
- [ ] Versions marked
- [ ] Archive old iterations
- [ ] Share links generated

### Specifications
- [ ] Spacing values noted
- [ ] Typography styles defined
- [ ] Color values documented (hex, RGB, HSL)
- [ ] Breakpoints specified
- [ ] Animation timings documented

### Assets
- [ ] Icons exported (SVG, PNG @1x, @2x)
- [ ] Images optimized
- [ ] Fonts listed with weights
- [ ] Color palette exported
- [ ] Design tokens in JSON

### Communication
- [ ] Handoff meeting scheduled
- [ ] Q&A document prepared
- [ ] Developer access granted
- [ ] Timeline for implementation agreed
- [ ] Feedback loop established

### For Hospital SaaS:
- [ ] Security requirements documented
- [ ] Accessibility annotations complete
- [ ] Compliance notes included
- [ ] PHI handling guidelines provided
```

### 5.4 Launch Checklist

```markdown
## Pre-Launch Verification

### Design QA
- [ ] Visual regression testing complete
- [ ] Responsive behavior verified
- [ ] Cross-browser testing done
- [ ] Dark mode tested (if applicable)
- [ ] Print styles verified

### Content
- [ ] All copy finalized
- [ ] Legal text approved
- [ ] Error messages reviewed
- [ ] Help documentation complete
- [ ] Terms of service updated

### Performance
- [ ] Images optimized
- [ ] Fonts subsetted
- [ ] CSS/JS minified
- [ ] Core Web Vitals met
- [ ] Load time acceptable

### Security & Compliance
- [ ] Security audit passed
- [ ] Privacy policy updated
- [ ] Cookie consent implemented
- [ ] Accessibility audit passed
- [ ] HIPAA compliance verified (healthcare)

### Post-Launch
- [ ] Analytics tracking active
- [ ] Error monitoring configured
- [ ] Feedback collection enabled
- [ ] Support documentation ready
- [ ] Rollback plan documented
```

---

## 6. Action Steps

### 6.1 Step-by-Step Workflow Implementation

**Week 1: Foundation**
```
Day 1-2: Setup & Inspiration
├── Create Figma project
├── Set up component structure
├── Browse Mobbin for 2 hours
├── Save 20+ inspiring screenshots
└── Create mood board

Day 3-4: Design System Setup
├── Choose font family (recommend: Inter)
├── Create type scale
├── Define color palette
├── Set up spacing tokens
└── Document foundations

Day 5: Component Inventory
├── List all needed atoms
├── List all needed molecules
├── List all needed organisms
├── Prioritize by importance
└── Create component tracker
```

**Week 2: Component Building**
```
Day 1-2: Atoms
├── Buttons (all variants)
├── Inputs (all types)
├── Labels & badges
└── Icons (standardized)

Day 3-4: Molecules
├── Form fields
├── Search bars
├── Cards
└── Navigation items

Day 5: Review & Refine
├── Test component flexibility
├── Check accessibility
├── Document usage
└── Get feedback
```

**Week 3: Templates & Pages**
```
Day 1-2: Layout Templates
├── Dashboard layout
├── Detail view layout
├── Form layout
└── Auth layout

Day 3-4: Page Designs
├── Design 3-5 key pages
├── Include all states
├── Add real content
└── Check responsive behavior

Day 5: Polish
├── Add micro-interactions
├── Refine visual hierarchy
├── Check consistency
└── Prepare for handoff
```

### 6.2 Adapting to Your Team

**For Small Teams (1-3 designers):**
- Focus on essential components only
- Use existing design systems as base (Tailwind, Ant Design)
- Prioritize speed over perfection
- Document lightly but consistently

**For Large Teams (5+ designers):**
- Establish design system governance
- Create contribution guidelines
- Set up design system committee
- Plan regular design critiques
- Invest in comprehensive documentation

**For Remote Teams:**
- Async design critiques using Loom
- Figma comments for feedback
- Weekly design system sync
- Shared inspiration channels
- Documented decision logs

### 6.3 Continuous Improvement Process

```
┌─────────────────────────────────────────────────────────────────┐
│                 CONTINUOUS IMPROVEMENT CYCLE                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│    ┌──────────┐     ┌──────────┐     ┌──────────┐              │
│    │  MEASURE │────▶│ ANALYZE  │────▶│  IMPROVE │              │
│    └────┬─────┘     └──────────┘     └────┬─────┘              │
│         │                                  │                    │
│         │    ┌──────────┐                  │                    │
│         └───▶│  DEPLOY  │◀─────────────────┘                    │
│              └──────────┘                                        │
│                                                                  │
│  MEASURE:                                                        │
│  • Component usage analytics                                     │
│  • Design system adoption rate                                   │
│  • Developer satisfaction surveys                                │
│  • Design consistency scores                                     │
│                                                                  │
│  ANALYZE:                                                        │
│  • Identify underused components                                 │
│  • Find pattern inconsistencies                                  │
│  • Review feedback themes                                        │
│  • Benchmark against goals                                       │
│                                                                  │
│  IMPROVE:                                                        │
│  • Update component designs                                      │
│  • Add missing components                                        │
│  • Refine documentation                                          │
│  • Enhance accessibility                                         │
│                                                                  │
│  DEPLOY:                                                         │
│  • Release updated library                                       │
│  • Communicate changes                                           │
│  • Train team members                                            │
│  • Monitor adoption                                              │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Common Mistakes to Avoid

### 7.1 Workflow Pitfalls

| Mistake | Why It Hurts | Solution |
|---------|--------------|----------|
| **Starting from blank canvas** | Wastes time, leads to inconsistency | Always start with inspiration research |
| **Skipping the design system** | Creates inconsistency, slows scaling | Build atoms first, then molecules |
| **Designing in isolation** | Misses user needs, technical constraints | Involve stakeholders early |
| **Perfecting before sharing** | Wasted effort on wrong direction | Share early, iterate often |
| **Ignoring edge cases** | Broken experiences for some users | Design empty, error, loading states |
| **Inconsistent naming** | Confusion in handoff, hard to find | Establish naming conventions early |

### 7.2 Skipping Critical Steps

#### ⚠️ Mistake Alert
> **"We don't have time for research"**  
> Skipping research leads to designing the wrong thing efficiently. Always spend at least 10% of project time on discovery.

#### ⚠️ Mistake Alert
> **"We'll add accessibility later"**  
> Retrofitting accessibility is 10x more expensive than building it in. Start with accessible color contrast and keyboard navigation from day one.

#### ⚠️ Mistake Alert
> **"The developer will figure it out"**  
> Ambiguous designs lead to inconsistent implementations. Document interactions, states, and edge cases explicitly.

### 7.3 Communication Failures

**Common Communication Gaps:**

1. **Design Intent Not Documented**
   - ❌ "Make it look good"
   - ✅ "Use 24px spacing to create visual separation between sections"

2. **Assuming Context**
   - ❌ "Use the primary button"
   - ✅ "Use Button/Primary/Large for the main CTA"

3. **Missing Responsive Behavior**
   - ❌ Desktop-only designs
   - ✅ Mobile, tablet, and desktop breakpoints specified

4. **Unclear Interaction States**
   - ❌ Static mockups only
   - ✅ Hover, active, disabled, loading states designed

### 7.4 Hospital-Specific Mistakes

#### 🏥 Hospital Context
> **Don't skip user testing with medical staff.** Clinical workflows are complex and high-stakes. What seems intuitive to designers may be dangerous in practice.

| Mistake | Risk | Prevention |
|---------|------|------------|
| **Designing without clinical input** | Workflow misalignment, safety issues | Include nurses/doctors in every phase |
| **Ignoring interruption scenarios** | Medical errors, data loss | Design for task resumption |
| **Color-only status indicators** | Accessibility failure, misdiagnosis | Always pair color with icons/text |
| **Overlooking data urgency** | Delayed critical care | Prioritize critical alerts visually |
| **Complex navigation in emergencies** | Slow response times | One-click access to emergency data |
| **No offline consideration** | Unusable during outages | Design graceful degradation |

### 7.5 Design System Anti-Patterns

```markdown
## ❌ Don't
- Create components that are too specific
- Skip variant states to "save time"
- Use arbitrary values instead of tokens
- Create one-off components for single use
- Ignore the 8px grid system

## ✅ Do
- Build flexible, reusable components
- Design all states (default, hover, active, disabled)
- Use design tokens for everything
- Challenge whether a component is truly needed
- Maintain spacing consistency
```

---

## 8. Video References

### 8.1 Primary Source

| Video | Channel | Views | Key Topics |
|-------|---------|-------|------------|
| **"The Easy Way to Design Top Tier Websites"** | @whosajid | 1,030,840+ | Complete design workflow, Mobbin, typography, recommended books |

**Key Timestamps & Concepts:**

```
Video Structure (approximate based on analysis):

[00:00 - 01:00] Introduction
• The problem: Design feels overwhelming
• The solution: Systematic workflow

[01:00 - 03:00] Phase 1: Inspiration
• Mobbin introduction
• How to browse effectively
• What to look for in reference designs

[03:00 - 05:00] Phase 2: Typography
• Google Fonts recommendations
• Type scale importance
• CodePen demonstration

[05:00 - 07:00] Phase 3: Design Principles
• Atomic Design methodology
• Refactoring UI concepts
• Component thinking

[07:00 - 09:00] Phase 4: Implementation
• Practical tips for Figma
• Building components
• Maintaining consistency

[09:00 - 11:54] Conclusion & Resources
• Book recommendations
• Tool recommendations
• Call to action
```

**Key Quotes:**
> "The key design principles and practical tips to build top tier websites." — Video Description

> "Try Mobbin: https://www.mobbin.com/?via=sajid" — Primary tool recommendation

### 8.2 Supporting Videos from Channel

| Video | Views | Key Topics |
|-------|-------|------------|
| **"Design & CSS Tips"** | Popular | CSS tricks, supercharging websites |
| **"23 Hacks about Building Websites"** | Popular | Web development shortcuts |
| **"Getting Started with Web Design"** | 324K+ | Web design fundamentals |

### 8.3 Book References from Video

| Book | Author | Relevance |
|------|--------|-----------|
| **Atomic Design** | Brad Frost | Methodology for design systems |
| **Refactoring UI** | Adam Wathan & Steve Schoger | Practical UI design tips |

### 8.4 Resource Links Mentioned

| Resource | URL | Purpose |
|----------|-----|---------|
| **Mobbin** | https://www.mobbin.com/?via=sajid | Design inspiration |
| **Type Scale CodePen** | https://codepen.io/whosajid/pen/dyBPWro | Typography scaling |
| **Sajid's Website** | https://www.iamsajid.com/ | Portfolio & resources |
| **Google Fonts** | fonts.google.com | Free font families |

### 8.5 Font Recommendations from Video

**Recommended Google Fonts:**
1. Inter
2. Open Sans
3. Work Sans
4. Lexend
5. Source Sans 3
6. DM Sans

---

## 🎯 Quick Reference Card

```
┌─────────────────────────────────────────────────────────────────┐
│                   SAJID WORKFLOW AT A GLANCE                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. INSPIRE   →  Browse Mobbin, collect references              │
│  2. FOUNDATION →  Set typography, colors, spacing               │
│  3. ATOMS     →  Build buttons, inputs, labels                  │
│  4. MOLECULES →  Combine atoms into functional units            │
│  5. ORGANISMS →  Build headers, cards, navigation               │
│  6. TEMPLATES →  Create page layouts                            │
│  7. PAGES     →  Fill with real content                         │
│  8. HANDOFF   →  Document and deliver to developers             │
│                                                                  │
│  ESSENTIAL TOOLS:                                                │
│  • Mobbin (inspiration)                                          │
│  • Figma (design)                                                │
│  • Google Fonts (typography)                                     │
│  • CodePen (type scales)                                         │
│                                                                  │
│  MUST-READ BOOKS:                                                │
│  • Atomic Design by Brad Frost                                   │
│  • Refactoring UI by Wathan & Schoger                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📚 Appendix A: Design Token Reference

```json
{
  "colors": {
    "primary": {
      "50": "#eff6ff",
      "100": "#dbeafe",
      "500": "#3b82f6",
      "600": "#2563eb",
      "700": "#1d4ed8"
    },
    "neutral": {
      "50": "#fafafa",
      "100": "#f4f4f5",
      "200": "#e4e4e7",
      "500": "#71717a",
      "900": "#18181b"
    }
  },
  "typography": {
    "fontFamily": {
      "sans": ["Inter", "system-ui", "sans-serif"],
      "mono": ["JetBrains Mono", "monospace"]
    },
    "scale": {
      "xs": "0.75rem",
      "sm": "0.875rem",
      "base": "1rem",
      "lg": "1.125rem",
      "xl": "1.25rem",
      "2xl": "1.5rem",
      "3xl": "1.875rem",
      "4xl": "2.25rem"
    }
  },
  "spacing": {
    "1": "0.25rem",
    "2": "0.5rem",
    "3": "0.75rem",
    "4": "1rem",
    "6": "1.5rem",
    "8": "2rem",
    "12": "3rem",
    "16": "4rem"
  },
  "borderRadius": {
    "sm": "0.375rem",
    "md": "0.5rem",
    "lg": "0.75rem",
    "xl": "1rem"
  }
}
```

---

## 🔗 Appendix B: Additional Resources

### Healthcare UX Resources
- NCBI: Iterative Convergent Mixed Methods Design
- WCAG 2.1 Guidelines
- HIPAA Security Rule
- ISO 9241-210 (Human-Centered Design)

### Design System Resources
- Atomic Design by Brad Frost (atomicdesign.bradfrost.com)
- Refactoring UI (refactoringui.com)
- Figma Best Practices (help.figma.com)

### Typography Resources
- Google Fonts (fonts.google.com)
- Modular Scale (modularscale.com)
- Type Scale (type-scale.com)

---

*This playbook was compiled based on research of Sajid's YouTube channel (@whosajid) and industry best practices for design workflows. For the most up-to-date content, subscribe to the channel and visit iamsajid.com.*

---

**Document Version:** 1.0  
**Last Updated:** February 2026  
**Research Source:** @whosajid / @sajidlearning YouTube Channel

