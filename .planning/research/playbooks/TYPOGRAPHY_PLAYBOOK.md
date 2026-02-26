# Typography Playbook
Last Updated: 2026-02-26

## Khanect OMNI Hospital Management SaaS

> **Source:** Sajid's Typography Philosophy (@whosajid)  
> **Core Principle:** *"Typography is 80% of UI Design"*  
> **Stack:** Next.js 16, Tailwind CSS v4, Inter + JetBrains Mono

---

## 1. PHILOSOPHY

### Why Typography Matters in Healthcare

In hospital software, **typography isn't just design—it's safety**. When a nurse reads medication dosages at 3 AM or a physician scans lab results during an emergency, text clarity directly impacts patient outcomes.

**Typography's role in hospital UI:**
- **Data density** — EMRs display hundreds of data points simultaneously
- **Reading conditions** — From bright nurses' stations to dimmed ICU monitors  
- **Time pressure** — Decisions happen in seconds
- **Error tolerance** — Zero tolerance for misreading
- **User diversity** — Ages 22-65+, varying tech comfort

### Sajid's Three Principles

1. **Clarity over Creativity** — Typography serves readability
2. **Consistency over Variety** — Disciplined type scale
3. **Hierarchy over Noise** — Visual weight guides attention

---

## 2. TYPE SCALE

### Major Third Scale (1.25 Ratio)

| Token | Size | Line Height | Letter Spacing | Weight | Usage |
|-------|------|-------------|----------------|--------|-------|
| `text-hero` | 48px | 1.1 | -0.02em | 600 | Dashboard stats |
| `text-h1` | 36px | 1.2 | -0.02em | 600 | Page titles |
| `text-h2` | 30px | 1.25 | -0.02em | 600 | Section headers |
| `text-h3` | 24px | 1.3 | -0.01em | 600 | Card titles |
| `text-h4` | 20px | 1.4 | -0.01em | 600 | Subsection |
| `text-h5` | 18px | 1.4 | 0 | 600 | Labels, patient names |
| `text-h6` | 16px | 1.4 | 0 | 600 | Small headers |
| `text-body` | 14px | 1.6 | 0 | 400 | **Primary content** |
| `text-small` | 13px | 1.5 | 0 | 400 | Secondary text |
| `text-caption` | 12px | 1.5 | 0.01em | 500 | Captions |
| `text-micro` | 11px | 1.4 | 0.02em | 500 | Metadata, timestamps |

### Medical Context Mapping

| UI Element | Token | Example |
|------------|-------|---------|
| Patient name | `text-h5` | "John Smith" |
| Page title | `text-h1` | "Dashboard" |
| Card title | `text-h3` | "Patient Vitals" |
| Vitals display | `text-body` + `tabular-nums` | "120/80 mmHg" |
| Medical record number | `text-small` + `font-mono` | "MRN: 12345678" |
| Timestamp | `text-micro` | "Updated: 14:32" |
| Alert message | `text-body` | "Critical: Low O2" |

---

## 3. FONT FAMILIES

### Primary: Inter

```css
--font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 
             'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
```

**Characteristics:**
- Optimized for screens
- Excellent readability at small sizes
- Tight tracking for headlines
- Extended character set

**Weights used:**
- `400` — Body text
- `500` — Emphasis, labels
- `600` — Headlines, buttons

### Monospace: JetBrains Mono

```css
--font-mono: 'JetBrains Mono', ui-monospace, 
             'Cascadia Code', 'Fira Code', monospace;
```

**Use for:**
- Medical record numbers (MRN)
- ICD-10 diagnosis codes
- Lab result values
- Any data requiring alignment

**Example:**
```tsx
// Vitals with tabular alignment
<span className="font-mono tabular-nums">
  {bloodPressure}
</span>
```

---

## 4. READABILITY GUIDELINES

### Line Length (Measure)

| Content Type | Optimal | Maximum |
|--------------|---------|---------|
| Patient narrative | 60-70 chars | 80 chars |
| Form labels | Full width | N/A |
| Data tables | Flexible | 120 chars |
| Alert messages | 40-60 chars | 70 chars |

### Line Height (Leading)

Sajid's Formula: `font-size × 1.5 = minimum line-height`

| Context | Line Height | Example |
|---------|-------------|---------|
| Dense data tables | 1.3-1.4 | Patient lists |
| Body text | 1.6 | Instructions |
| Headlines | 1.1-1.2 | Page titles |
| Alerts | 1.4-1.5 | Warning banners |

### Paragraph Spacing

```
Space between paragraphs = font-size × 1.5

Example (14px body):
- Paragraph margin-bottom: 21px
```

---

## 5. ACCESSIBILITY & CONTRAST

### WCAG 2.1 Requirements

| Level | Normal Text | Large Text (18px+) |
|-------|-------------|-------------------|
| AA (Minimum) | 4.5:1 | 3:1 |
| AAA (Enhanced) | 7:1 | 4.5:1 |

### Khanect OMNI Targets

**Target: AAA (7:1) for all critical text**

| Text Style | Foreground | Background | Ratio | Status |
|------------|------------|------------|-------|--------|
| Primary | #18181b | #fafafa | 18.5:1 | ✓ AAA |
| Muted | #71717a | #fafafa | 5.7:1 | ✓ AA |
| Critical | #ef4444 | #fafafa | 5.9:1 | ✓ AA |
| Sidebar | #fafafa | #09090b | 19.8:1 | ✓ AAA |

---

## 6. MEDICAL-SPECIFIC PATTERNS

### Vitals Display

```tsx
// Blood pressure with proper alignment
<div className="flex flex-col">
  <span className="text-micro text-muted-foreground">BP</span>
  <span className="text-body font-medium font-mono tabular-nums">
    120/80
  </span>
</div>
```

### Patient Card

```tsx
<article>
  {/* Patient name - prominent but not overwhelming */}
  <h3 className="text-h5 font-semibold text-foreground">
    John Smith
  </h3>
  
  {/* MRN - monospace for scanning */}
  <p className="text-small text-muted-foreground font-mono">
    MRN: 12345678
  </p>
  
  {/* Diagnosis - readable body text */}
  <p className="text-body text-muted-foreground mt-2">
    Type 2 Diabetes, Hypertension
  </p>
</article>
```

### Critical Alert

```tsx
// Maximum visibility for life-threatening conditions
<div className="bg-destructive text-destructive-foreground p-4">
  <h2 className="text-h5 font-semibold">Critical Alert</h2>
  <p className="text-body mt-1">
    Patient experiencing cardiac arrest — Room 302
  </p>
</div>
```

### Data Table

```tsx
<table>
  <thead>
    <tr>
      {/* Headers - medium weight, compact */}
      <th className="text-caption font-medium text-muted-foreground">
        Medication
      </th>
      <th className="text-caption font-medium text-muted-foreground">
        Dosage
      </th>
    </tr>
  </thead>
  <tbody>
    <tr>
      {/* Data - body size, tabular numbers */}
      <td className="text-body">Amoxicillin</td>
      <td className="text-body font-mono tabular-nums">500mg</td>
    </tr>
  </tbody>
</table>
```

---

## 7. IMPLEMENTATION

### CSS Custom Properties

```css
:root {
  /* Font families */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  
  /* Type scale */
  --text-hero: 3rem;      /* 48px */
  --text-h1: 2.25rem;     /* 36px */
  --text-h2: 1.875rem;    /* 30px */
  --text-h3: 1.5rem;      /* 24px */
  --text-h4: 1.25rem;     /* 20px */
  --text-h5: 1.125rem;    /* 18px */
  --text-h6: 1rem;        /* 16px */
  --text-body: 0.875rem;  /* 14px */
  --text-small: 0.8125rem;/* 13px */
  --text-caption: 0.75rem;/* 12px */
  --text-micro: 0.6875rem;/* 11px */
  
  /* Line heights */
  --leading-tight: 1.1;
  --leading-snug: 1.2;
  --leading-normal: 1.4;
  --leading-relaxed: 1.6;
  
  /* Letter spacing */
  --tracking-tight: -0.02em;
  --tracking-normal: 0;
  --tracking-wide: 0.01em;
  --tracking-wider: 0.02em;
}
```

### Tailwind v4 Configuration

```css
@theme inline {
  /* Font families */
  --font-sans: var(--font-sans);
  --font-mono: var(--font-mono);
  
  /* Font sizes */
  --text-hero: var(--text-hero);
  --text-h1: var(--text-h1);
  --text-h2: var(--text-h2);
  --text-h3: var(--text-h3);
  --text-h4: var(--text-h4);
  --text-h5: var(--text-h5);
  --text-h6: var(--text-h6);
  --text-body: var(--text-body);
  --text-small: var(--text-small);
  --text-caption: var(--text-caption);
  --text-micro: var(--text-micro);
  
  /* Line heights */
  --leading-tight: var(--leading-tight);
  --leading-snug: var(--leading-snug);
  --leading-normal: var(--leading-normal);
  --leading-relaxed: var(--leading-relaxed);
}
```

### TypeScript Types

```typescript
// src/lib/typography.ts
export type TextSize = 
  | 'hero' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  | 'body' | 'small' | 'caption' | 'micro';

export type FontWeight = 400 | 500 | 600;

export interface TypographyConfig {
  size: TextSize;
  lineHeight: number;
  letterSpacing: string;
  weight: FontWeight;
}

export const typography: Record<TextSize, TypographyConfig> = {
  hero: { size: '3rem', lineHeight: 1.1, letterSpacing: '-0.02em', weight: 600 },
  h1: { size: '2.25rem', lineHeight: 1.2, letterSpacing: '-0.02em', weight: 600 },
  h2: { size: '1.875rem', lineHeight: 1.25, letterSpacing: '-0.02em', weight: 600 },
  h3: { size: '1.5rem', lineHeight: 1.3, letterSpacing: '-0.01em', weight: 600 },
  h4: { size: '1.25rem', lineHeight: 1.4, letterSpacing: '-0.01em', weight: 600 },
  h5: { size: '1.125rem', lineHeight: 1.4, letterSpacing: '0', weight: 600 },
  h6: { size: '1rem', lineHeight: 1.4, letterSpacing: '0', weight: 600 },
  body: { size: '0.875rem', lineHeight: 1.6, letterSpacing: '0', weight: 400 },
  small: { size: '0.8125rem', lineHeight: 1.5, letterSpacing: '0', weight: 400 },
  caption: { size: '0.75rem', lineHeight: 1.5, letterSpacing: '0.01em', weight: 500 },
  micro: { size: '0.6875rem', lineHeight: 1.4, letterSpacing: '0.02em', weight: 500 },
};
```

---

## 8. CHECKLIST

### For Every Component

- [ ] Uses semantic text tokens (not hardcoded sizes)
- [ ] Has proper line height for content type
- [ ] Uses `tabular-nums` for numeric data
- [ ] Uses `font-mono` for medical codes/IDs
- [ ] Meets contrast requirements (AA minimum, AAA preferred)
- [ ] Has appropriate letter spacing for size
- [ ] Uses correct font weight for hierarchy

### For Medical Data

- [ ] Critical data is 16px minimum
- [ ] Vitals use monospace + tabular numbers
- [ ] MRNs/ICD codes use monospace
- [ ] Alerts have clear hierarchy
- [ ] Timestamps use micro size

---

## 9. COMMON MISTAKES

| Mistake | Correction |
|---------|------------|
| Using display fonts for UI | Use Inter only |
| Body text smaller than 14px | Minimum 14px for readability |
| Line height too tight | Use 1.5-1.6 for body |
| Ignoring `tabular-nums` | Always use for aligned numbers |
| Using color alone for emphasis | Combine with weight/size |
| Inconsistent type scale | Stick to the 11-step scale |

---

## 10. RESOURCES

- **Inter Font:** https://rsms.me/inter/
- **JetBrains Mono:** https://www.jetbrains.com/lp/mono/
- **Type Scale Tool:** https://type-scale.com/
- **Contrast Checker:** https://webaim.org/resources/contrastchecker/
- **Sajid's Channel:** https://www.youtube.com/@sajidlearning

---

**Related:**
- Spacing: `../playbooks/SPACING_SYSTEMS_PLAYBOOK.md`
- Color: `../playbooks/COLOR_THEORY_PLAYBOOK.md`
- Quick ref: `../guides/TOKENS_QUICK_REFERENCE.md`

---

> **Version:** 1.0.0  
> **Last Updated:** 2026-02-13  
> **Based on:** Sajid's Typography Philosophy

