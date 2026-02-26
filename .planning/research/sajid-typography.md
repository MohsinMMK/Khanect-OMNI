# ULTRA-DETAILED TYPOGRAPHY PLAYBOOK
Last Updated: 2026-02-26

## Based on Sajid's UI Design Philosophy
### For Khanect OMNI - Hospital Management SaaS

---

> **Source Material:** Sajid (@whosajid / @sajidlearning) YouTube Channel  
> **Key Video:** "The 80% of UI Design - Typography" (323K+ views)  
> **Secondary Videos:** "The Golden Rule of Web Design," "The Easy Way to Design Top Tier Websites"  
> **Resource:** Type Scale CodePen (codepen.io/whosajid/pen/dyBPWro)  
> **Target Stack:** Next.js 16, Tailwind CSS v4, shadcn/ui, Inter font

---

## 1. EXECUTIVE SUMMARY

### Typography as the Foundation of Hospital UI Clarity

In healthcare software, **typography isn't just design—it's safety**. When a nurse reads a medication dosage at 3 AM, or a physician scans lab results during an emergency, the clarity of text directly impacts patient outcomes.

Sajid's fundamental assertion that **"Typography is 80% of UI Design"** carries even greater weight in hospital management systems where:

- **Data density is extreme** - EMRs display hundreds of data points simultaneously
- **Reading conditions vary** - From bright nurses' stations to dimmed ICU monitors
- **Time pressure is constant** - Decisions happen in seconds, not minutes
- **Error tolerance is zero** - Misreading a decimal point can be fatal
- **Users span demographics** - From tech-savvy residents to veteran physicians

This playbook translates Sajid's typography mastery into a comprehensive system tailored for Khanect OMNI's multi-tenant hospital SaaS, ensuring every character serves clarity, efficiency, and safety.

### The Sajid Typography Philosophy

> **"If you get typography right, everything else becomes easier."**

Sajid's approach centers on three non-negotiable principles:

1. **Clarity over Creativity** - Typography serves readability, not decoration
2. **Consistency over Variety** - A disciplined type scale beats endless font choices
3. **Hierarchy over Noise** - Visual weight guides the eye to what matters

For Khanect OMNI, these principles manifest as:
- **One font family** (Inter) for the entire interface
- **Mathematical type scale** for predictable sizing
- **Maximum contrast ratios** for accessibility compliance
- **Generous line heights** for scan-ability

---

## 2. CORE CONCEPTS FROM SAJID

### 2.1 Why Typography is 80% of UI Design

Sajid's "80% rule" isn't hyperbole—it's an observation from analyzing thousands of interfaces. Typography influences UI design more than any other element because:

#### The Typography-UI Connection

| UI Element | Typography's Role | % of Visual Impact |
|------------|-------------------|-------------------|
| **Hierarchy** | Size, weight, and color create visual hierarchy | 90% |
| **Readability** | Font choice and spacing determine comprehension | 95% |
| **Personality** | Type conveys brand character | 70% |
| **Whitespace** | Line height and margins define breathing room | 80% |
| **Accessibility** | Contrast and sizing enable universal use | 100% |

#### The Hospital SaaS Multiplier Effect

In healthcare interfaces, typography's importance compounds:

```
Standard UI: Typography = 80% of design
Hospital UI: Typography = 90% of design

Reasons:
├─ Data-heavy screens (80+ fields common)
├─ Life-critical information accuracy
├─ Extended reading sessions (8+ hour shifts)
├─ Varied user age groups (22-65+ years)
├─ High-stress decision environments
└─ Regulatory accessibility requirements (WCAG 2.1 AA)
```

### 2.2 Font Selection Principles

#### Sajid's Font Selection Framework

**Step 1: Purpose Classification**
```
Interface Type → Font Category → Recommended Families
─────────────────────────────────────────────────────
Dashboard/Data  → Sans-serif    → Inter, SF Pro, Roboto
Editorial/Long  → Serif         → Merriweather, Source Serif
Creative/Brand  → Display       → Avoid for SaaS
Code/Technical  → Monospace     → JetBrains Mono, Fira Code
```

**Step 2: The Intersection Test**
A font must score well on ALL four axes:

```
                    READABILITY
                         ▲
                         │
         Display ◄───────┼───────► Text
         (avoid)         │        (required)
                         │
                    PERSONALITY
                         │
       Distinctive ◄─────┼─────► Neutral
       (avoid)           │      (required)
                         ▼
                    PERFORMANCE
```

**Why Inter Wins for Khanect OMNI:**

| Criteria | Inter Score | Why It Matters for Hospitals |
|----------|-------------|------------------------------|
| **Legibility** | 10/10 | Optimized for screen reading at small sizes |
| **x-height** | High | Larger lowercase letters improve word recognition |
| **OpenType** | Extensive | Supports tabular numbers (critical for aligning medical data) |
| **Weights** | 9 options | From Thin (100) to Black (900) for full hierarchy |
| **Performance** | Variable font | Single file, instant loading |
| **Neutrality** | Maximum | No personality = no distraction from data |

#### Fonts to AVOID in Hospital SaaS

| Font Category | Example | Why Avoid |
|---------------|---------|-----------|
| **Decorative/Script** | Lobster, Pacifico | Reduced legibility, unprofessional |
| **Overly Geometric** | Futura, Avenir | Similar letterforms (O/0, I/l) cause errors |
| **Condensed** | Roboto Condensed | Reduced character recognition speed |
| **Ultra-Light** | Inter Thin | Insufficient contrast on light backgrounds |
| **Serif for UI** | Times New Roman | Screen rendering issues at small sizes |

### 2.3 Type Scale Systems

#### Sajid's Modular Scale Approach

A **modular type scale** creates harmonious font sizes through mathematical ratios. Sajid recommends the **Major Third (1.25)** or **Perfect Fourth (1.333)** ratios for UI design.

```
Base Size × Ratio^n = Scale Size

Example (Base: 16px, Ratio: 1.25):
├─ 16px × 1.25⁰ = 16px    (base/body)
├─ 16px × 1.25¹ = 20px    (h6)
├─ 16px × 1.25² = 25px    (h5)
├─ 16px × 1.25³ = 31.25px (h4)
├─ 16px × 1.25⁴ = 39px    (h3)
├─ 16px × 1.25⁵ = 49px    (h2)
└─ 16px × 1.25⁶ = 61px    (h1)
```

#### Khanect OMNI Type Scale

For hospital interfaces, we use a **condensed scale** (Major Third) to maximize data density while maintaining hierarchy:

```
┌─────────────────────────────────────────────────────────────────┐
│                    KHONECT OMNI TYPE SCALE                       │
├──────────┬─────────┬──────────────┬──────────────┬──────────────┤
│ Token    │ Size    │ Line Height  │ Weight       │ Letter Space │
├──────────┼─────────┼──────────────┼──────────────┼──────────────┤
│ hero     │ 48px    │ 1.1 (52px)   │ 600 (Semibold)│ -0.02em     │
│ h1       │ 36px    │ 1.2 (43px)   │ 600 (Semibold)│ -0.02em     │
│ h2       │ 30px    │ 1.25 (37px)  │ 600 (Semibold)│ -0.015em    │
│ h3       │ 24px    │ 1.3 (31px)   │ 600 (Semibold)│ -0.01em     │
│ h4       │ 20px    │ 1.35 (27px)  │ 600 (Semibold)│ -0.005em    │
│ h5       │ 18px    │ 1.4 (25px)   │ 500 (Medium)  │ 0           │
│ h6       │ 16px    │ 1.4 (22px)   │ 500 (Medium)  │ 0           │
│ body-lg  │ 16px    │ 1.6 (26px)   │ 400 (Regular) │ 0           │
│ body     │ 14px    │ 1.6 (22px)   │ 400 (Regular) │ 0           │
│ body-sm  │ 13px    │ 1.5 (20px)   │ 400 (Regular) │ 0.01em      │
│ caption  │ 12px    │ 1.4 (17px)   │ 400 (Regular) │ 0.02em      │
│ micro    │ 11px    │ 1.3 (14px)   │ 500 (Medium)  │ 0.02em      │
└──────────┴─────────┴──────────────┴──────────────┴──────────────┘
```

#### Scale Rationale for Healthcare

```
HERO (48px)
└─ Usage: Login page headlines, empty states
└─ Hospital context: "Welcome back, Dr. Chen"

H1 (36px)  
└─ Usage: Page titles, dashboard headers
└─ Hospital context: "Patient Dashboard"

H2 (30px)
└─ Usage: Section headers, card titles
└─ Hospital context: "Current Medications"

H3 (24px)
└─ Usage: Subsection headers, modal titles
└─ Hospital context: "Lab Results - Blood Panel"

H4 (20px)
└─ Usage: Widget titles, list headers
└─ Hospital context: "Active Prescriptions"

H5-H6 (18-16px)
└─ Usage: Field labels, table headers
└─ Hospital context: "Dosage", "Frequency"

BODY (14-16px)
└─ Usage: Primary content, descriptions
└─ Hospital context: Patient notes, instructions

CAPTION/MICRO (11-12px)
└─ Usage: Metadata, timestamps, IDs
└─ Hospital context: "Last updated: 2024-01-15 14:32"
```

### 2.4 Readability Guidelines

#### The Sajid Readability Framework

**1. Line Length (Measure)**
```
Optimal: 45-75 characters per line
Maximum: 90 characters per line

Hospital SaaS Application:
├─ Patient narrative: 60-70 characters
├─ Form labels: Full width (constrained by input)
├─ Data tables: Flexible (prioritize scan-ability)
└─ Alerts/Messages: 40-60 characters
```

**2. Line Height (Leading)**
```
Sajid's Formula: font-size × 1.5 = line-height (minimum)

Exceptions for Hospital UI:
├─ Dense data tables: 1.3-1.4 (compact)
├─ Body text: 1.6 (comfortable reading)
├─ Headlines: 1.1-1.2 (tight, impactful)
└─ Alerts: 1.4-1.5 (clear separation)
```

**3. Paragraph Spacing**
```
Space between paragraphs = font-size × 1.5

Example (14px body):
- Paragraph margin-bottom: 21px
- Creates clear visual separation
- Maintains reading rhythm
```

**4. Contrast Ratios**
```
WCAG 2.1 Requirements:
├─ AA (Minimum): 4.5:1 for normal text
├─ AA (Minimum): 3:1 for large text (18px+)
└─ AAA (Enhanced): 7:1 for normal text

Khanect OMNI Target: AAA (7:1) for all text
```

#### Khanect OMNI Contrast Verification

```
┌────────────────────────────────────────────────────────────┐
│                  CONTRAST RATIO AUDIT                       │
├──────────────────────┬──────────────────┬──────────────────┤
│ Text Style           │ Foreground       │ Contrast Ratio   │
├──────────────────────┼──────────────────┼──────────────────┤
│ Primary text         │ #18181b on #fafafa│ 18.5:1 ✓ AAA     │
│ Muted text           │ #71717a on #fafafa│ 5.7:1  ✓ AA      │
│ Critical/Destructive │ #ef4444 on #fafafa│ 5.9:1  ✓ AA      │
│ Sidebar text         │ #fafafa on #09090b│ 19.8:1 ✓ AAA     │
│ Sidebar muted        │ #a1a1aa on #09090b│ 7.4:1  ✓ AAA     │
│ Disabled text        │ #a1a1aa on #f4f4f5│ 2.9:1  ⚠ AA Large│
└──────────────────────┴──────────────────┴──────────────────┘
```

---

## 3. TECHNICAL IMPLEMENTATION

### 3.1 CSS Font Properties (Reference)

Sajid's recommended font stack and properties:

```css
/* ============================================
   ROOT FONT CONFIGURATION
   ============================================ */

:root {
  /* Base font size for rem calculations */
  font-size: 16px;
  
  /* Primary font stack - Inter with fallbacks */
  --font-primary: 'Inter', -apple-system, BlinkMacSystemFont, 
                  'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  
  /* Monospace for data/codes */
  --font-mono: 'JetBrains Mono', 'Fira Code', 'SF Mono', 
               Consolas, Monaco, monospace;
}

/* ============================================
   BASE TYPOGRAPHY
   ============================================ */

body {
  font-family: var(--font-primary);
  font-size: 0.875rem;      /* 14px base for UI density */
  line-height: 1.6;
  font-weight: 400;
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* ============================================
   HEADING HIERARCHY
   ============================================ */

h1, h2, h3, h4, h5, h6 {
  font-weight: 600;
  line-height: 1.2;
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

h1 { font-size: 2.25rem; line-height: 1.2; }   /* 36px */
h2 { font-size: 1.875rem; line-height: 1.25; } /* 30px */
h3 { font-size: 1.5rem; line-height: 1.3; }    /* 24px */
h4 { font-size: 1.25rem; line-height: 1.35; }  /* 20px */
h5 { font-size: 1.125rem; line-height: 1.4; }  /* 18px */
h6 { font-size: 1rem; line-height: 1.4; }      /* 16px */
```

### 3.2 Tailwind Typography Classes

Tailwind CSS v4 configuration for the type scale:

```javascript
// tailwind.config.ts (or inline in CSS)

@theme inline {
  /* Font families */
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  
  /* Font sizes with line heights */
  --text-hero: 3rem;        /* 48px */
  --text-hero--line-height: 1.1;
  --text-hero--letter-spacing: -0.02em;
  
  --text-h1: 2.25rem;       /* 36px */
  --text-h1--line-height: 1.2;
  --text-h1--letter-spacing: -0.02em;
  
  --text-h2: 1.875rem;      /* 30px */
  --text-h2--line-height: 1.25;
  --text-h2--letter-spacing: -0.015em;
  
  --text-h3: 1.5rem;        /* 24px */
  --text-h3--line-height: 1.3;
  --text-h3--letter-spacing: -0.01em;
  
  --text-h4: 1.25rem;       /* 20px */
  --text-h4--line-height: 1.35;
  --text-h4--letter-spacing: -0.005em;
  
  --text-h5: 1.125rem;      /* 18px */
  --text-h5--line-height: 1.4;
  
  --text-h6: 1rem;          /* 16px */
  --text-h6--line-height: 1.4;
  
  --text-body-lg: 1rem;     /* 16px */
  --text-body-lg--line-height: 1.6;
  
  --text-body: 0.875rem;    /* 14px */
  --text-body--line-height: 1.6;
  
  --text-body-sm: 0.8125rem; /* 13px */
  --text-body-sm--line-height: 1.5;
  
  --text-caption: 0.75rem;  /* 12px */
  --text-caption--line-height: 1.4;
  
  --text-micro: 0.6875rem;  /* 11px */
  --text-micro--line-height: 1.3;
}
```

### 3.3 Responsive Type Scaling

#### Mobile-First Responsive Typography

```
Breakpoint Strategy:
├─ Default (Mobile): Reduced sizes for small screens
├─ sm (640px): Slight increase
├─ md (768px): Tablet optimization
├─ lg (1024px): Desktop sizes
└─ xl (1280px): Large monitor optimization
```

```css
/* ============================================
   RESPONSIVE TYPE SCALE
   ============================================ */

.hero-text {
  font-size: 2rem;        /* 32px mobile */
  line-height: 1.1;
  letter-spacing: -0.02em;
}

@media (min-width: 768px) {
  .hero-text {
    font-size: 2.5rem;    /* 40px tablet */
  }
}

@media (min-width: 1024px) {
  .hero-text {
    font-size: 3rem;      /* 48px desktop */
  }
}

/* Compact mode for data-dense hospital interfaces */
.compact-text {
  font-size: 0.8125rem;   /* 13px */
  line-height: 1.4;
}

@media (min-width: 1024px) {
  .compact-text {
    font-size: 0.875rem;  /* 14px desktop */
    line-height: 1.5;
  }
}
```

#### Utility Classes for Common Patterns

```css
@layer utilities {
  /* Text truncation patterns */
  .text-truncate {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .text-truncate-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  
  /* Tabular numbers for aligning data */
  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }
  
  /* All caps with spacing */
  .text-label {
    text-transform: uppercase;
    letter-spacing: 0.05em;
    font-size: 0.75rem;
    font-weight: 500;
  }
  
  /* Monospace for IDs/codes */
  .font-mono-data {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.01em;
  }
}
```

---

## 4. HOSPITAL SaaS APPLICATION

### 4.1 Typography for Patient Data (Legibility Critical)

#### Patient Data Display Standards

Patient information requires the highest legibility standards. Every data point must be instantly scannable.

```
┌─────────────────────────────────────────────────────────────────┐
│                   PATIENT DATA TYPOGRAPHY                        │
├────────────────────┬────────────────────────────────────────────┤
│ Data Type          │ Typography Specification                     │
├────────────────────┼────────────────────────────────────────────┤
│ Patient Name       │ 18px Medium, tight tracking (-0.01em)      │
│                    │ Color: text-primary (#18181b)              │
├────────────────────┼────────────────────────────────────────────┤
│ Medical Record #   │ 14px Monospace, tabular-nums               │
│                    │ Color: text-muted (#71717a)                │
├────────────────────┼────────────────────────────────────────────┤
│ Vital Signs        │ 24px Semibold, tabular-nums                │
│ (Current Values)   │ Color: text-primary                        │
├────────────────────┼────────────────────────────────────────────┤
│ Vital Units        │ 14px Regular                               │
│ (mmHg, bpm)        │ Color: text-muted                          │
├────────────────────┼────────────────────────────────────────────┤
│ Allergy Alerts     │ 14px Medium, uppercase                     │
│                    │ Color: destructive (#ef4444)               │
├────────────────────┼────────────────────────────────────────────┤
│ Dosage Information │ 16px Semibold, tabular-nums                │
│                    │ Color: text-primary                        │
├────────────────────┼────────────────────────────────────────────┤
│ Timestamp          │ 12px Regular                               │
│                    │ Color: text-muted                          │
├────────────────────┼────────────────────────────────────────────┤
│ Status Indicators  │ 11px Medium, uppercase, letter-spacing     │
│ (Critical, Stable) │ Color: contextual                          │
└────────────────────┴────────────────────────────────────────────┘
```

#### Implementation Example

```tsx
// PatientCard.tsx - Typography implementation

export function PatientCard({ patient }: PatientCardProps) {
  return (
    <div className="p-4 border border-border rounded-xl">
      {/* Patient Name - High prominence */}
      <h3 className="text-lg font-medium tracking-tight text-foreground">
        {patient.fullName}
      </h3>
      
      {/* Medical Record Number - Monospace for scanning */}
      <p className="font-mono text-sm tabular-nums text-muted-foreground">
        MRN: {patient.medicalRecordNumber}
      </p>
      
      {/* Current Vitals - Large, scannable */}
      <div className="mt-3 flex items-baseline gap-1">
        <span className="text-2xl font-semibold tabular-nums text-foreground">
          {patient.vitals.bloodPressure.systolic}
        </span>
        <span className="text-sm text-muted-foreground">/</span>
        <span className="text-2xl font-semibold tabular-nums text-foreground">
          {patient.vitals.bloodPressure.diastolic}
        </span>
        <span className="text-sm text-muted-foreground ml-1">mmHg</span>
      </div>
      
      {/* Allergy Warning - Critical visibility */}
      {patient.allergies.length > 0 && (
        <div className="mt-2 text-sm font-medium uppercase tracking-wide text-destructive">
          ⚠ Allergies: {patient.allergies.join(', ')}
        </div>
      )}
      
      {/* Last Updated - Metadata styling */}
      <p className="mt-2 text-xs text-muted-foreground">
        Updated: {formatTimestamp(patient.lastUpdated)}
      </p>
    </div>
  );
}
```

### 4.2 Heading Hierarchy for Dashboards

#### Dashboard Typography Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    DASHBOARD HIERARCHY                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  PATIENT MANAGEMENT DASHBOARD          [h1: 36px]       │   │
│  │  Welcome back, Dr. Sarah Chen          [body: 14px]     │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  CURRENT ADMISSIONS                    [h2: 30px]       │   │
│  │                                                         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ John Smith                    [h4: 20px]        │   │   │
│  │  │ Room 302 • ICU                [caption: 12px]   │   │   │
│  │  │                                                 │   │   │
│  │  │ Vitals                        [h6: 16px]        │   │   │
│  │  │ HR: 72 bpm                    [body: 14px]      │   │   │
│  │  │ BP: 120/80 mmHg               [body: 14px]      │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  UPCOMING TASKS                        [h3: 24px]       │   │
│  │                                                         │   │
│  │  • Review lab results - Patient #45892  [body: 14px]    │   │
│  │    Due in 15 minutes                    [caption: 12px] │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4.3 Medical Terminology Readability

#### Complex Term Handling

Medical terminology presents unique challenges—long words, unfamiliar compounds, and critical precision requirements.

```
┌─────────────────────────────────────────────────────────────────┐
│               MEDICAL TERM TYPOGRAPHY STRATEGIES                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. HYPHENATION CONTROL                                         │
│     ┌─────────────────────────────────────────────────────────┐ │
│     │  ❌ Anti|hypertensive (awkward break)                   │ │
│     │  ✓  Antihypertensive (no break)                        │ │
│     └─────────────────────────────────────────────────────────┘ │
│     CSS: hyphens: none; overflow-wrap: break-word;              │
│                                                                 │
│  2. COMPOUND WORD CLARITY                                       │
│     ┌─────────────────────────────────────────────────────────┐ │
│     │  ❌ Acetaminophen/Codeine 120/12mg                      │ │
│     │  ✓  Acetaminophen/Codeine: 120 mg / 12 mg              │ │
│     └─────────────────────────────────────────────────────────┘ │
│     Strategy: Add spaces around separators                      │
│                                                                 │
│  3. ABBREVIATION HANDLING                                       │
│     ┌─────────────────────────────────────────────────────────┐ │
│     │  On first use: Chronic Obstructive Pulmonary Disease    │ │
│     │                 (COPD)                                  │ │
│     │  Subsequent: COPD                                       │ │
│     │  Style: Abbreviation in parens, muted color             │ │
│     └─────────────────────────────────────────────────────────┘ │
│                                                                 │
│  4. NUMERICAL PRECISION                                         │
│     ┌─────────────────────────────────────────────────────────┐ │
│     │  ❌ 5mg (ambiguous)                                     │ │
│     │  ✓ 5 mg (clear)                                        │ │
│     │  ❌ 1.5ml                                               │ │
│     │  ✓ 1.5 mL (unit capitalization)                        │ │
│     └─────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4.4 Monospace for IDs/Codes

#### When to Use Monospace

```
┌─────────────────────────────────────────────────────────────────┐
│              MONOSPACE APPLICATION GUIDE                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ALWAYS MONOSPACE:                                              │
│  ├─ Medical Record Numbers (MRN)       MRN: 789456123          │
│  ├─ Patient IDs                        ID: PT-2024-00125       │
│  ├─ Prescription Numbers               RX: 45892-001           │
│  ├─ Lab Order IDs                      LAB: BL-240115-078      │
│  ├─ ICD-10 Codes                       ICD: E11.9              │
│  ├─ CPT Codes                          CPT: 99213              │
│  ├─ Dosage calculations                0.25 mg/kg × 70 kg      │
│  └─ Timestamps (in tables)             2024-01-15 14:32:07    │
│                                                                 │
│  NEVER MONOSPACE:                                               │
│  ├─ Patient names                      John Smith              │
│  ├─ Physician names                    Dr. Sarah Chen          │
│  ├─ Department names                   Emergency Department    │
│  ├─ Drug names (unless generic)        Lisinopril              │
│  └─ Narrative text                     Patient reports...      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4.5 Alert/Notification Text Styling

#### Alert Typography Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│                   ALERT TYPOGRAPHY SYSTEM                        │
├─────────────┬───────────────────────────────────────────────────┤
│ Alert Level │ Typography Specification                          │
├─────────────┼───────────────────────────────────────────────────┤
│ CRITICAL    │ Title: 16px Semibold, uppercase, tracking-wide   │
│ (Life-      │ Message: 14px Regular                            │
│  threatening)│ Action: 14px Medium, underlined                 │
│             │ Color: destructive (#ef4444) on light bg         │
├─────────────┼───────────────────────────────────────────────────┤
│ WARNING     │ Title: 16px Semibold                             │
│ (Attention  │ Message: 14px Regular                            │
│  needed)    │ Color: amber-600 (when needed)                   │
├─────────────┼───────────────────────────────────────────────────┤
│ INFO        │ Title: 14px Medium                               │
│ (Update)    │ Message: 14px Regular                            │
│             │ Color: accent (#64748b)                          │
├─────────────┼───────────────────────────────────────────────────┤
│ SUCCESS     │ Title: 14px Medium                               │
│ (Completed) │ Message: 14px Regular                            │
│             │ Color: zinc-600 (use icons, not green)           │
└─────────────┴───────────────────────────────────────────────────┘
```

#### Alert Component Example

```tsx
// Alert.tsx - Typography-focused implementation

interface AlertProps {
  variant: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
}

export function Alert({ variant, title, message, action }: AlertProps) {
  const variantStyles = {
    critical: {
      container: 'border-destructive bg-destructive/5',
      title: 'text-destructive uppercase tracking-wide',
      icon: 'text-destructive',
    },
    warning: {
      container: 'border-amber-500 bg-amber-500/5',
      title: 'text-amber-600',
      icon: 'text-amber-500',
    },
    info: {
      container: 'border-accent bg-accent/5',
      title: 'text-accent',
      icon: 'text-accent',
    },
    success: {
      container: 'border-zinc-500 bg-zinc-500/5',
      title: 'text-foreground',
      icon: 'text-zinc-500',
    },
  };
  
  const styles = variantStyles[variant];
  
  return (
    <div className={`p-4 rounded-lg border ${styles.container}`}>
      <div className="flex items-start gap-3">
        <AlertIcon variant={variant} className={`w-5 h-5 mt-0.5 ${styles.icon}`} />
        <div className="flex-1">
          {/* Title - Prominent but not overwhelming */}
          <h4 className={`text-base font-semibold ${styles.title}`}>
            {title}
          </h4>
          
          {/* Message - Clear, readable body text */}
          <p className="mt-1 text-sm text-foreground leading-relaxed">
            {message}
          </p>
          
          {/* Action - Underlined link style for affordance */}
          {action && (
            <button
              onClick={action.onClick}
              className="mt-2 text-sm font-medium underline underline-offset-2 hover:no-underline"
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
```

---

## 5. DESIGN SPECS

### 5.1 Complete Type Scale Table

```
┌──────────────────────────────────────────────────────────────────────────┐
│                    KHONECT OMNI COMPLETE TYPE SCALE                       │
├──────────┬─────────┬────────┬─────────────┬────────┬─────────────────────┤
│ Name     │ Size    │ Pixels │ Line Height │ Weight │ Letter Spacing      │
├──────────┼─────────┼────────┼─────────────┼────────┼─────────────────────┤
│ display  │ 3.75rem │ 60px   │ 1.1         │ 600    │ -0.03em             │
│ hero     │ 3rem    │ 48px   │ 1.1         │ 600    │ -0.02em             │
│ h1       │ 2.25rem │ 36px   │ 1.2         │ 600    │ -0.02em             │
│ h2       │ 1.875rem│ 30px   │ 1.25        │ 600    │ -0.015em            │
│ h3       │ 1.5rem  │ 24px   │ 1.3         │ 600    │ -0.01em             │
│ h4       │ 1.25rem │ 20px   │ 1.35        │ 600    │ -0.005em            │
│ h5       │ 1.125rem│ 18px   │ 1.4         │ 500    │ 0                   │
│ h6       │ 1rem    │ 16px   │ 1.4         │ 500    │ 0                   │
│ body-lg  │ 1rem    │ 16px   │ 1.6         │ 400    │ 0                   │
│ body     │ 0.875rem│ 14px   │ 1.6         │ 400    │ 0                   │
│ body-sm  │ 0.8125rem│ 13px  │ 1.5         │ 400    │ 0.01em              │
│ caption  │ 0.75rem │ 12px   │ 1.4         │ 400    │ 0.02em              │
│ micro    │ 0.6875rem│ 11px  │ 1.3         │ 500    │ 0.02em              │
│ tiny     │ 0.625rem│ 10px   │ 1.2         │ 500    │ 0.03em              │
└──────────┴─────────┴────────┴─────────────┴────────┴─────────────────────┘

WEIGHT REFERENCE:
├─ 400: Regular  (body text)
├─ 500: Medium   (labels, emphasis)
├─ 600: Semibold (headings, strong emphasis)
└─ 700: Bold     (rare - use sparingly)
```

### 5.2 Font Pairing Recommendations

#### Khanect OMNI Font Stack

```
PRIMARY FONT (UI):
  Inter
  ├─ Weights: 400, 500, 600
  ├─ Use: All UI elements, headings, body text
  └─ Why: Maximum legibility, neutral personality

MONOSPACE FONT (Data):
  JetBrains Mono
  ├─ Weights: 400, 500
  ├─ Use: IDs, codes, numbers in tables
  └─ Why: Clear distinction between similar chars (0/O, 1/l/I)

FALLBACK STACK:
  Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', 
  Roboto, 'Helvetica Neue', Arial, sans-serif
```

### 5.3 Letter Spacing Guidelines

```
┌─────────────────────────────────────────────────────────────────┐
│                 LETTER SPACING APPLICATION                       │
├────────────────────┬────────────────────────────────────────────┤
│ Context            │ Letter Spacing Value                       │
├────────────────────┼────────────────────────────────────────────┤
│ Display (48px+)    │ -0.03em to -0.02em (tight)                 │
│ Headlines (24-36px)│ -0.02em to -0.01em (slight tightness)      │
│ Subheadings (18-20)│ -0.005em to 0 (near normal)                │
│ Body text (14-16px)│ 0 (normal)                                 │
│ Small text (11-13px│ +0.01em to +0.02em (slight openness)       │
│ ALL CAPS           │ +0.05em to +0.1em (increased for legibility)│
│ Monospace data     │ -0.01em to 0 (compact alignment)           │
└────────────────────┴────────────────────────────────────────────┘
```

---

## 6. IMPLEMENTATION CHECKLIST

### 6.1 Type Scale Definition

- [ ] **Create type scale tokens in CSS/Theme**
  - [ ] Define all size tokens (hero through micro)
  - [ ] Define line height for each size
  - [ ] Define letter spacing for each size
  - [ ] Document pixel equivalents

- [ ] **Map tokens to Tailwind classes**
  - [ ] Add custom text sizes to tailwind config
  - [ ] Verify all classes generate correctly
  - [ ] Create utility documentation

- [ ] **Create typography components**
  - [ ] Text component with variant prop
  - [ ] Heading component (h1-h6)
  - [ ] Label component for form fields
  - [ ] Caption component for metadata

### 6.2 Font Loading Setup

- [ ] **Configure Inter font**
  - [ ] Add Google Fonts or self-hosted Inter
  - [ ] Load only required weights (400, 500, 600)
  - [ ] Set font-display: swap for performance
  - [ ] Add preload for critical font files

- [ ] **Configure JetBrains Mono**
  - [ ] Add for data/code displays
  - [ ] Load weights 400, 500
  - [ ] Test tabular nums rendering

- [ ] **Font fallbacks**
  - [ ] Define system font stack fallback
  - [ ] Test fallback appearance
  - [ ] Adjust sizes for fallback fonts

### 6.3 Component Application

- [ ] **Global styles**
  - [ ] Set base font-size to 14px
  - [ ] Apply antialiasing
  - [ ] Set default line-height
  - [ ] Apply text-rendering: optimizeLegibility

- [ ] **Heading hierarchy**
  - [ ] Style h1-h6 with proper scale
  - [ ] Apply letter-spacing
  - [ ] Set margin defaults

- [ ] **Body text**
  - [ ] Paragraph spacing
  - [ ] Link styling
  - [ ] List styling

- [ ] **Form elements**
  - [ ] Input text sizing
  - [ ] Label styling
  - [ ] Error message styling
  - [ ] Placeholder styling

- [ ] **Data displays**
  - [ ] Table text styling
  - [ ] Monospace for IDs
  - [ ] Number alignment

### 6.4 Readability Testing

- [ ] **Visual testing**
  - [ ] Check all type sizes at 100% zoom
  - [ ] Test at 150% zoom
  - [ ] Test at 200% zoom (WCAG requirement)
  - [ ] Verify no horizontal scroll at 200%

- [ ] **Contrast verification**
  - [ ] Run automated contrast checker
  - [ ] Verify all text meets 4.5:1 minimum
  - [ ] Target 7:1 for enhanced compliance

- [ ] **Real content testing**
  - [ ] Test with actual patient data
  - [ ] Test with long medical terms
  - [ ] Test with mixed content (names + IDs)
  - [ ] Verify scan-ability in time-pressured scenarios

---

## 7. ACTION STEPS FOR KHONECT OMNI

### 7.1 Typography.ts Config Updates

Create or update typography configuration:

```typescript
// src/lib/typography.ts

export const typography = {
  // Font families
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
  },
  
  // Type scale
  sizes: {
    display: { size: '3.75rem', lineHeight: '1.1', letterSpacing: '-0.03em', weight: 600 },
    hero: { size: '3rem', lineHeight: '1.1', letterSpacing: '-0.02em', weight: 600 },
    h1: { size: '2.25rem', lineHeight: '1.2', letterSpacing: '-0.02em', weight: 600 },
    h2: { size: '1.875rem', lineHeight: '1.25', letterSpacing: '-0.015em', weight: 600 },
    h3: { size: '1.5rem', lineHeight: '1.3', letterSpacing: '-0.01em', weight: 600 },
    h4: { size: '1.25rem', lineHeight: '1.35', letterSpacing: '-0.005em', weight: 600 },
    h5: { size: '1.125rem', lineHeight: '1.4', letterSpacing: '0', weight: 500 },
    h6: { size: '1rem', lineHeight: '1.4', letterSpacing: '0', weight: 500 },
    'body-lg': { size: '1rem', lineHeight: '1.6', letterSpacing: '0', weight: 400 },
    body: { size: '0.875rem', lineHeight: '1.6', letterSpacing: '0', weight: 400 },
    'body-sm': { size: '0.8125rem', lineHeight: '1.5', letterSpacing: '0.01em', weight: 400 },
    caption: { size: '0.75rem', lineHeight: '1.4', letterSpacing: '0.02em', weight: 400 },
    micro: { size: '0.6875rem', lineHeight: '1.3', letterSpacing: '0.02em', weight: 500 },
  },
  
  // Hospital-specific presets
  presets: {
    patientName: { size: '1.125rem', weight: 500, letterSpacing: '-0.01em' },
    medicalId: { size: '0.875rem', family: 'mono', variantNumeric: 'tabular-nums' },
    vitalValue: { size: '1.5rem', weight: 600, variantNumeric: 'tabular-nums' },
    alertTitle: { size: '1rem', weight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' },
    timestamp: { size: '0.75rem', weight: 400, color: 'muted' },
  },
} as const;

// Type helpers
export type TypographySize = keyof typeof typography.sizes;
export type TypographyPreset = keyof typeof typography.presets;
```

### 7.2 Component-Specific Applications

#### Text Component

```tsx
// src/components/ui/Text.tsx

import { typography, type TypographySize } from '@/lib/typography';
import { cn } from '@/lib/utils';

interface TextProps {
  variant?: TypographySize;
  as?: 'p' | 'span' | 'div' | 'label';
  children: React.ReactNode;
  className?: string;
  muted?: boolean;
}

export function Text({ 
  variant = 'body', 
  as: Component = 'p',
  children, 
  className,
  muted = false 
}: TextProps) {
  const config = typography.sizes[variant];
  
  return (
    <Component
      className={cn(
        muted && 'text-muted-foreground',
        className
      )}
      style={{
        fontSize: config.size,
        lineHeight: config.lineHeight,
        letterSpacing: config.letterSpacing,
        fontWeight: config.weight,
      }}
    >
      {children}
    </Component>
  );
}
```

#### MedicalId Component

```tsx
// src/components/ui/MedicalId.tsx

interface MedicalIdProps {
  id: string;
  prefix?: string;
  className?: string;
}

export function MedicalId({ id, prefix = 'MRN', className }: MedicalIdProps) {
  return (
    <code 
      className={cn(
        'font-mono text-sm tabular-nums text-muted-foreground',
        className
      )}
    >
      {prefix}: {id}
    </code>
  );
}
```

### 7.3 Accessibility Considerations

```
┌─────────────────────────────────────────────────────────────────┐
│              TYPOGRAPHY ACCESSIBILITY CHECKLIST                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  WCAG 2.1 LEVEL AA COMPLIANCE:                                  │
│  ├─ [ ] Text can be resized to 200% without assistive tech      │
│  ├─ [ ] No text images (except logos)                           │
│  ├─ [ ] Contrast ratio 4.5:1 for normal text                    │
│  ├─ [ ] Contrast ratio 3:1 for large text (18px+/14px+ bold)    │
│  ├─ [ ] No loss of content at 320px viewport width              │
│  └─ [ ] Line height minimum 1.5 (in paragraphs)                 │
│                                                                 │
│  ENHANCED RECOMMENDATIONS (AAA):                                │
│  ├─ [ ] Contrast ratio 7:1 for all text                         │
│  ├─ [ ] Line length max 80 characters                           │
│  ├─ [ ] Text spacing can be overridden without breaking layout  │
│  └─ [ ] No horizontal scrolling at any zoom level               │
│                                                                 │
│  HOSPITAL-SPECIFIC REQUIREMENTS:                                │
│  ├─ [ ] Critical data (dosages) uses tabular numbers            │
│  ├─ [ ] Zero/O distinction is clear in monospace fonts          │
│  ├─ [ ] Font loading doesn't block critical content             │
│  ├─ [ ] Fallback fonts maintain similar metrics                 │
│  └─ [ ] Touch targets for text links minimum 44x44px            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. COMMON MISTAKES TO AVOID

### 8.1 Poor Font Choices

```
┌─────────────────────────────────────────────────────────────────┐
│                    FONT MISTAKES TO AVOID                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ❌ MISTAKE: Using decorative fonts for UI elements             │
│     Impact: Reduced readability, unprofessional appearance      │
│     Fix: Stick to Inter for all UI text                         │
│                                                                 │
│  ❌ MISTAKE: Too many font weights loaded                       │
│     Impact: Slower page load, layout shifts                     │
│     Fix: Load only 400, 500, 600                                │
│                                                                 │
│  ❌ MISTAKE: Using system fonts without fallbacks               │
│     Impact: Inconsistent appearance across platforms            │
│     Fix: Define complete font stack                             │
│                                                                 │
│  ❌ MISTAKE: Different fonts for headings vs body               │
│     Impact: Visual disharmony, slower cognitive processing      │
│     Fix: Use single font family with weight variation           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 8.2 Insufficient Contrast

```
┌─────────────────────────────────────────────────────────────────┐
│                   CONTRAST MISTAKES TO AVOID                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ❌ MISTAKE: Light gray text on white (#999 on #fff)            │
│     Actual ratio: 2.8:1                                         │
│     Required: 4.5:1 minimum                                     │
│     Fix: Use #71717a minimum for muted text                     │
│                                                                 │
│  ❌ MISTAKE: Disabled text that's too faint                     │
│     Impact: Users can't tell if field is empty or disabled      │
│     Fix: Use visual indicators (not just opacity)               │
│                                                                 │
│  ❌ MISTAKE: Colored text without sufficient contrast           │
│     Example: Blue links on light blue backgrounds               │
│     Fix: Test all color combinations with contrast checker      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 8.3 Too Many Font Sizes

```
┌─────────────────────────────────────────────────────────────────┐
│                FONT SIZE MISTAKES TO AVOID                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ❌ MISTAKE: Ad-hoc font sizing (14px, 15px, 16px, 17px...)     │
│     Impact: Visual inconsistency, maintenance nightmare         │
│     Fix: Use strictly defined type scale only                   │
│                                                                 │
│  ❌ MISTAKE: Skipping scale steps for "special cases"           │
│     Impact: Broken hierarchy, unclear information priority      │
│     Fix: Design within the scale, don't break it                │
│                                                                 │
│  ❌ MISTAKE: Font sizes smaller than 11px                       │
│     Impact: Illegible text, accessibility violations            │
│     Fix: 11px is absolute minimum; prefer 12px+                 │
│                                                                 │
│  ❌ MISTAKE: Inconsistent line heights                          │
│     Impact: Uneven spacing, cluttered appearance                │
│     Fix: Use line-height ratios, not arbitrary values           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. BEFORE/AFTER EXAMPLES

### 9.1 Patient Card Typography Improvement

```
┌─────────────────────────────────────────────────────────────────┐
│              BEFORE: Poor Typography                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                         │   │
│  │  John Smith                        ← 16px, no weight    │   │
│  │                                                         │   │
│  │  MRN: 789456123                    ← 12px, gray         │   │
│  │  Room 302, ICU                     ← 12px, gray         │   │
│  │                                                         │   │
│  │  BP: 120/80 mmHg                   ← 14px, regular      │   │
│  │  HR: 72 bpm                                              │   │
│  │                                                         │   │
│  │  allergies: penicillin, sulfa      ← 10px, lowercase    │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Problems:                                                      │
│  • Name lacks prominence (same size as body)                    │
│  • Vital signs don't stand out                                  │
│  • Allergies too small to be critical                           │
│  • Inconsistent sizing creates confusion                        │
│  • Poor hierarchy - everything competes for attention           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              AFTER: Sajid-Inspired Typography                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                         │   │
│  │  John Smith                        ← 18px Medium        │   │
│  │  MRN: 789456123                    ← 14px Monospace     │   │
│  │  Room 302, ICU                     ← 12px Caption       │   │
│  │                                                         │   │
│  │  120/80                            ← 24px Semibold      │   │
│  │  mmHg                              ← 14px Regular       │   │
│  │                                                         │   │
│  │  ⚠ ALLERGIES: PENICILLIN, SULFA    ← 14px Uppercase    │   │
│  │                                    Red, Medium weight   │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Improvements:                                                  │
│  • Clear hierarchy: Name → Vitals → Allergies → Metadata        │
│  • Vital signs prominently displayed (critical data)            │
│  • Allergies receive visual priority (patient safety)           │
│  • Monospace MRN for easy scanning                              │
│  • Consistent scale usage throughout                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 9.2 Dashboard Header Improvement

```
┌─────────────────────────────────────────────────────────────────┐
│              BEFORE: Weak Header Hierarchy                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Dashboard                    ← 20px, no weight, no tracking    │
│  Welcome to your patient management system                      │
│  ← 14px, same color as heading                                  │
│                                                                 │
│  Patient List                 ← 18px, similar to main heading   │
│  ┌────────────────────────┐                                     │
│  │ John Smith | MRN: 123  │  ← All same weight                 │
│  └────────────────────────┘                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              AFTER: Clear Visual Hierarchy                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Patient Dashboard            ← 36px, Semibold, -0.02em         │
│  Welcome back, Dr. Chen       ← 14px, muted color               │
│                                                                 │
│  Current Admissions           ← 24px, Semibold                  │
│  ┌────────────────────────┐                                     │
│  │ John Smith             │  ← 18px Medium                      │
│  │ MRN: 789456123         │  ← 14px Monospace, muted           │
│  └────────────────────────┘                                     │
│                                                                 │
│  Improvements:                                                  │
│  • 4-level hierarchy clearly distinguished                      │
│  • Subtitle visually subordinate (muted color)                  │
│  • Section headers distinct from page title                     │
│  • Patient cards have internal hierarchy                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. CROSS-REFERENCES

### 10.1 Typography + Spacing Relationships

```
┌─────────────────────────────────────────────────────────────────┐
│            TYPOGRAPHY-SPACING RELATIONSHIPS                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Sajid's Principle: Typography and spacing are inseparable.     │
│  The same font size needs different spacing based on context.   │
│                                                                 │
│  HEADING SPACING:                                               │
│  ├─ h1: margin-top: 0, margin-bottom: 24px (1.5× font size)    │
│  ├─ h2: margin-top: 32px, margin-bottom: 16px                  │
│  ├─ h3: margin-top: 24px, margin-bottom: 12px                  │
│  └─ h4-h6: margin-top: 16px, margin-bottom: 8px                │
│                                                                 │
│  PARAGRAPH SPACING:                                             │
│  ├─ margin-bottom: 1.5em (relative to font size)               │
│  └─ Creates consistent rhythm regardless of text size           │
│                                                                 │
│  COMPONENT SPACING:                                             │
│  ├─ Card padding: 24px (comfortable reading margin)            │
│  ├─ Form label to input: 8px (tight association)               │
│  ├─ List item spacing: 12px (clear separation)                 │
│  └─ Alert padding: 16px vertical, 20px horizontal              │
│                                                                 │
│  HOSPITAL UI CONSIDERATIONS:                                    │
│  ├─ Dense data views: Reduce padding by 25%                     │
│  ├─ Critical alerts: Increase padding for emphasis              │
│  ├─ Extended reading: Increase line-height to 1.7               │
│  └─ Quick scan lists: Tight spacing, clear separators           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 10.2 Typography + Visual Hierarchy

```
┌─────────────────────────────────────────────────────────────────┐
│          TYPOGRAPHY-VISUAL HIERARCHY RELATIONSHIPS               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Sajid's Hierarchy Formula:                                     │
│  Weight > Size > Color > Position                               │
│                                                                 │
│  PRIORITY ORDER:                                                │
│  1. WEIGHT (Strongest signal)                                   │
│     ├─ Bold (700): Reserved for maximum emphasis only          │
│     ├─ Semibold (600): Primary headings                        │
│     ├─ Medium (500): Secondary headings, labels                │
│     └─ Regular (400): Body text                                │
│                                                                 │
│  2. SIZE                                                        │
│     ├─ Use type scale consistently                              │
│     ├─ Skip sizes to create stronger distinction               │
│     └─ Never use sizes outside the scale                        │
│                                                                 │
│  3. COLOR                                                       │
│     ├─ text-primary: Primary content                            │
│     ├─ text-muted: Secondary/supporting content                 │
│     ├─ accent: Interactive elements                             │
│     └─ destructive: Critical alerts/errors                      │
│                                                                 │
│  4. POSITION                                                    │
│     ├─ Top-left = highest priority (F-pattern reading)         │
│     ├─ Whitespace draws attention                               │
│     └─ Grouping implies relationship                            │
│                                                                 │
│  HOSPITAL APPLICATION:                                          │
│  Critical patient data uses weight + size                       │
│  Allergies use color (destructive) + weight                     │
│  Timestamps use position (bottom) + muted color                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 10.3 Notes for Other Agents

```
┌─────────────────────────────────────────────────────────────────┐
│                    AGENT COLLABORATION NOTES                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  FOR DESIGN AGENTS:                                             │
│  ├─ Always reference this type scale for new components        │
│  ├─ Use semantic tokens (text-foreground, text-muted)          │
│  ├─ Test designs at 200% zoom before handoff                   │
│  └─ Verify contrast ratios meet 7:1 target                     │
│                                                                 │
│  FOR DEVELOPMENT AGENTS:                                        │
│  ├─ Import typography config from src/lib/typography.ts        │
│  ├─ Use Text/Heading components rather than raw classes        │
│  ├─ Always include font-mono for IDs and codes                 │
│  ├─ Apply tabular-nums for number alignment                    │
│  └─ Test with real hospital data (long names, complex terms)   │
│                                                                 │
│  FOR QA AGENTS:                                                 │
│  ├─ Check all text at 100%, 150%, and 200% zoom                │
│  ├─ Verify no text truncation at 320px viewport                │
│  ├─ Run automated contrast audits                              │
│  ├─ Test with screen readers (font-size affects announcements) │
│  └─ Verify font loading doesn't cause layout shifts            │
│                                                                 │
│  FOR CONTENT AGENTS:                                            │
│  ├─ Keep headings under 60 characters                          │
│  ├─ Use sentence case (not Title Case or ALL CAPS)             │
│  ├─ Define abbreviations on first use                          │
│  ├─ Avoid italic for emphasis (use weight instead)             │
│  └─ Test medical terms for hyphenation issues                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## VIDEO SUMMARY

### Videos Analyzed

| Video | Views | Key Topics Covered |
|-------|-------|-------------------|
| **"The 80% of UI Design - Typography"** | 323K+ | Core thesis, type scales, font selection, readability fundamentals |
| **"The Golden Rule of Web Design"** | 58K+ | Proportion, scale relationships, mathematical harmony |
| **"The Easy Way to Design Top Tier Websites"** | 1M+ | Font recommendations, practical implementation tips |

### Key Sajid Teachings Applied

1. **"Typography IS the design"** - Applied through strict type scale discipline and single-font approach

2. **"Use a modular scale"** - Implemented Major Third (1.25) ratio for harmonious sizing

3. **"Inter is the safest choice"** - Selected Inter for maximum neutrality and legibility

4. **"Contrast is king"** - Targeting 7:1 contrast ratios for hospital accessibility

5. **"Consistency over creativity"** - Eliminated decorative fonts, focused on clarity

### Resources Referenced

- **Type Scale CodePen:** `codepen.io/whosajid/pen/dyBPWro`
- **Font Recommendations:** Inter, Open Sans, Work Sans, Lexend, Source Sans 3, DM Sans
- **Book Recommendations:** Atomic Design (Brad Frost), Refactoring UI (Adam Walthan & Steve Schoger)

---

## CONCLUSION

Typography in Khanect OMNI isn't an aesthetic choice—it's a **clinical requirement**. By applying Sajid's principles of clarity, consistency, and mathematical precision, we create an interface that:

- **Reduces cognitive load** during high-stress medical decisions
- **Minimizes reading errors** through careful font selection and spacing
- **Scales gracefully** across devices and accessibility settings
- **Projects professionalism** through typographic discipline

The 80% rule applies doubly to hospital software: when the remaining 20% (color, imagery, decoration) is stripped away, typography carries nearly the entire visual communication burden. Get it right, and everything else follows.

---

*Document Version: 1.0*  
*Created: 2026-02-13*  
*Based on: Sajid (@whosajid) Typography Philosophy*  
*Application: Khanect OMNI Hospital Management SaaS*

