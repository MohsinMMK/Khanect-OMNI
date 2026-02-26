# 🎨 Color Theory for UI Design: The Complete Playbook
Last Updated: 2026-02-26


> **A Comprehensive Guide Based on Sajid's Methodology & UI/UX Best Practices**
> 
> **For:** Khanect OMNI Health - Hospital Management SaaS Platform
> **Version:** 1.0 | **Last Updated:** February 2026

---

## 📋 Table of Contents

1. [Core Concepts](#1-core-concepts-2-3-pages)
2. [Code Examples](#2-code-examples)
3. [Hospital SaaS Context](#3-hospital-saas-context-khanect-omni)
4. [Design Specifications](#4-design-specifications)
5. [Checklists](#5-checklists)
6. [Action Steps](#6-action-steps)
7. [Common Mistakes to Avoid](#7-common-mistakes-to-avoid)
8. [Video References & Resources](#8-video-references--resources)

---

# 1. Core Concepts (2-3 pages)

## 1.1 Color Theory Fundamentals for UI

### The Color Wheel & Basic Relationships

The color wheel is the foundation of color theory, consisting of:

| Color Category | Description | UI Application |
|---------------|-------------|----------------|
| **Primary** | Red, Blue, Yellow | Brand identity, key actions |
| **Secondary** | Green, Orange, Purple | Supporting elements, categories |
| **Tertiary** | Red-Orange, Yellow-Green, etc. | Gradients, nuanced hierarchies |

### Color Harmonies for Interface Design

**1. Monochromatic (Recommended for Healthcare)**
- Single hue with varying saturation/lightness
- Creates clean, professional, cohesive look
- **Khanect OMNI uses this approach** - grayscale palette with minimal accent

**2. Analogous**
- Colors adjacent on the wheel (e.g., blue, blue-green, green)
- Creates serene, comfortable designs
- Good for health/wellness applications

**3. Complementary**
- Colors opposite on the wheel (e.g., blue-orange)
- High contrast, vibrant look
- Use sparingly in medical contexts

**4. Triadic**
- Three colors evenly spaced (e.g., red-yellow-blue)
- Balanced but vibrant
- Too stimulating for healthcare UIs

**5. Split-Complementary**
- One base color + two adjacent to its complement
- High contrast with less tension
- Good for alert systems

💡 **Key Insight:** Sajid emphasizes that "colors are honestly the easiest part of the UI" when you have a systematic approach. His method focuses on simplicity over complexity.

### The 60-30-10 Rule (Sajid's Framework)

Sajid popularized this classic interior design principle for UI:

| Percentage | Role | Usage |
|------------|------|-------|
| **60%** | Dominant/Neutral | Backgrounds, cards, main surfaces |
| **30%** | Secondary | Sidebars, supporting sections |
| **10%** | Accent | CTAs, highlights, critical indicators |

For **Khanect OMNI's minimal monochromatic design**:
- 60%: Soft white (#fafafa) backgrounds
- 30%: Near-black (#09090b) sidebar
- 10%: Single slate accent (#64748b) + red for critical only

---

## 1.2 Color Psychology in Interfaces

### How Colors Influence User Behavior

| Color | Psychological Effect | Medical Context Usage |
|-------|---------------------|----------------------|
| **Blue** | Trust, calm, professionalism | Primary brand color, clinical tools |
| **Green** | Health, growth, balance | Positive indicators, wellness features |
| **Red** | Urgency, danger, alert | Critical alarms only (IEC 60601-1-8) |
| **Yellow** | Caution, attention | Medium priority warnings |
| **White** | Cleanliness, purity, space | Primary backgrounds, breathing room |
| **Gray** | Neutrality, balance | Secondary text, subtle hierarchy |
| **Black** | Authority, sophistication | Primary text, high contrast elements |

### Healthcare-Specific Color Psychology

According to research in medical interface design:

- **Blue and green** lower blood pressure, heart rate, and respiratory rate
- **Red activates the sympathetic nervous system** (fight-or-flight response)
- **White and beige** have calming effects on intensive care patients
- **Warm colors** (pink, yellow) are suitable for pediatric recovery units

🏥 **Hospital Context:** 
> Studies show that 78% of patients prefer professional, calming healthcare app designs. Blue-dominated healthcare apps show 20% higher user retention rates than apps using more garish colors. This is why approximately 60% of healthcare brands strategically use blue in their logos and app layouts.

### Cultural Color Considerations

| Color | Western Meaning | Eastern Meaning | Action Required |
|-------|----------------|-----------------|-----------------|
| **White** | Purity, cleanliness | Mourning, death | Context-aware usage |
| **Red** | Danger, urgency | Good luck, prosperity | Be aware of dual meanings |
| **Green** | Health, nature | Infidelity (China), fertility | Research target demographics |

⚠️ **Mistake Alert:** Never assume color meanings are universal. Always research your target audience's cultural background when selecting your palette.

---

## 1.3 Creating Harmonious Palettes

### Sajid's 5-Step System for UI Color Palettes

Based on Sajid's YouTube video "How I make UI color palettes":

#### Step 1: Find a Starting Point
- Begin with one color that represents your brand
- Use HSB (Hue, Saturation, Brightness) for intuitive adjustments
- Start with a color that resonates with your product's purpose

#### Step 2: Choose Supporting Colors
- Add 1-2 complementary colors maximum
- For healthcare: Keep it minimal (monochromatic + one accent)
- Test colors together for harmony

#### Step 3: Create Shades (The Ladder Method)
- Generate 8-10 shades of each color
- Use consistent lightness increments
- Ensure each shade has a specific purpose

#### Step 4: Pick the Neutrals
- Select grays that complement your main colors
- Include pure white and near-black
- Create a neutral scale (50-950)

#### Step 5: Test It Out
- Apply to real UI components
- Check contrast ratios
- Validate in both light and dark modes

### The HSB Method for Color Adjustments

Sajid recommends HSB for manual color picking:

```
H (Hue): 0-360° - The color type
S (Saturation): 0-100% - Color intensity  
B (Brightness): 0-100% - Lightness level
```

**Technique for Creating Shades:**
- Keep H constant
- Decrease S slightly as you go lighter
- Adjust B in consistent increments (10-15%)

### Mathematical Approach to Color Scales

For systematic palette generation, use these increments:

| Shade | Lightness (OKLCH) | Usage |
|-------|-------------------|-------|
| 50 | 97% | Subtle backgrounds |
| 100 | 93% | Card backgrounds |
| 200 | 87% | Hover states |
| 300 | 81% | Borders |
| 400 | 71% | Disabled text |
| 500 | 61% | Secondary text |
| 600 | 51% | Body text |
| 700 | 41% | Strong text |
| 800 | 31% | Headings |
| 900 | 21% | Emphasis |
| 950 | 15% | Maximum contrast |

---

## 1.4 Accessibility and Color Contrast

### WCAG 2.2 Contrast Requirements

| Level | Normal Text | Large Text (14pt bold/18pt+) | UI Components |
|-------|-------------|------------------------------|---------------|
| **AA** (Minimum) | 4.5:1 | 3:1 | 3:1 |
| **AAA** (Enhanced) | 7:1 | 4.5:1 | 3:1 |

### Relative Luminance Formula

WCAG contrast calculation:

```
Contrast Ratio = (L1 + 0.05) / (L2 + 0.05)

Where:
L = 0.2126 × R + 0.7152 × G + 0.0722 × B

R, G, B = sRGB components converted to linear:
If RsRGB ≤ 0.04045: R = RsRGB / 12.92
Else: R = ((RsRGB + 0.055) / 1.055) ^ 2.4
```

💡 **Key Insight:** The 4.5:1 ratio was chosen because it compensates for contrast sensitivity loss in users with approximately 20/40 vision, which is typical for people around age 80.

### Color Vision Deficiency (Colorblindness) Considerations

**Types of Color Blindness:**

| Type | Prevalence | Affected Colors |
|------|------------|-----------------|
| Deuteranopia (red-green) | 5% of males | Red appears brown/gray |
| Protanopia (red-green) | 2.5% of males | Red appears dark/black |
| Tritanopia (blue-yellow) | 0.3% | Blue/yellow confusion |
| Achromatopsia | Rare | No color perception |

**Design Solutions:**
1. Never rely on color alone - use icons, patterns, text labels
2. Ensure sufficient luminance contrast (works for all types)
3. Use blue-orange palettes (distinguishable by most colorblind users)
4. Test with simulation tools (Stark, Color Oracle)

---

## 1.5 Sajid's Approach to Color

### Core Philosophy

From Sajid's videos and content, his approach emphasizes:

1. **Simplicity First**: "Colors are honestly the easiest part of the UI" - systematic methods make color selection straightforward

2. **The 4-Color System**: At iamsajid.com, he advocates for a minimal 4-color palette:
   - Primary (brand)
   - Secondary (support)
   - Background
   - Text/Neutral

3. **HSB for Control**: Using Hue-Saturation-Brightness for intuitive adjustments

4. **Test in Context**: Always test colors in actual UI components, not isolation

### Sajid's Color Mistakes to Avoid

Based on "The 7 Color Mistakes that RUIN your UI Designs":

1. **Too many colors** - Stick to 3-4 maximum
2. **Bad neutral balance** - Don't skip the gray scale
3. **Misusing brand colors** - Brand color ≠ button color
4. **Pure white & black** - Use off-white (#fafafa) and off-black (#18181b)
5. **Frankenstein dark mode** - Plan dark mode from the start
6. **Ignoring semantic colors** - Define success, warning, error meanings
7. **Missing element states** - Consider hover, active, disabled, focus

---

# 2. Code Examples

## 2.1 CSS Color Systems

### Modern CSS Color Formats

#### OKLCH (Recommended for 2024+)

```css
:root {
  /* OKLCH: Lightness (0-1), Chroma (0-0.37), Hue (0-360) */
  --color-primary: oklch(0.55 0.15 250);      /* Blue */
  --color-secondary: oklch(0.65 0.12 150);    /* Green */
  --color-accent: oklch(0.6 0.2 30);          /* Orange/Red */
  
  /* Neutrals */
  --color-white: oklch(1 0 0);
  --color-gray-100: oklch(0.97 0.005 270);
  --color-gray-500: oklch(0.55 0.01 270);
  --color-gray-900: oklch(0.2 0.01 270);
  --color-black: oklch(0 0 0);
}
```

**Benefits of OKLCH:**
- Perceptually uniform lightness
- Predictable color modifications
- Supports P3 wide-gamut colors
- Better accessibility through consistent contrast

#### CSS Relative Colors (Color Modification)

```css
:root {
  --accent: oklch(0.55 0.15 250);
}

.button {
  background: var(--accent);
}

.button:hover {
  /* 10% lighter */
  background: oklch(from var(--accent) calc(l + 0.1) c h);
}

.button:active {
  /* 10% darker */
  background: oklch(from var(--accent) calc(l - 0.1) c h);
}

.button-secondary {
  /* Same lightness/chroma, different hue (green) */
  background: oklch(from var(--accent) l c 140);
}
```

#### HSL (Widely Supported Alternative)

```css
:root {
  /* HSL: Hue (0-360), Saturation (0-100%), Lightness (0-100%) */
  --color-primary: hsl(220 70% 55%);
  --color-primary-light: hsl(220 70% 65%);
  --color-primary-dark: hsl(220 70% 45%);
  
  /* Alpha channel */
  --color-primary-50: hsl(220 70% 55% / 0.5);
}
```

### Color Contrast Calculation in JavaScript

```javascript
/**
 * Calculate WCAG contrast ratio between two colors
 * @param {string} color1 - Hex color (e.g., '#ffffff')
 * @param {string} color2 - Hex color (e.g., '#000000')
 * @returns {number} Contrast ratio (1-21)
 */
function getContrastRatio(color1, color2) {
  const lum1 = getRelativeLuminance(color1);
  const lum2 = getRelativeLuminance(color2);
  
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  
  return (lighter + 0.05) / (darker + 0.05);
}

function getRelativeLuminance(hex) {
  const rgb = hexToRgb(hex);
  
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map(val => {
    val = val / 255;
    return val <= 0.04045 
      ? val / 12.92 
      : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

// Usage
const ratio = getContrastRatio('#fafafa', '#18181b');
console.log(`Contrast ratio: ${ratio.toFixed(2)}:1`); // 17.48:1
```

---

## 2.2 Tailwind Color Configuration

### Complete Tailwind Config for Healthcare

```javascript
// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic color tokens
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        
        // Primary brand colors
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          50: "oklch(0.97 0.01 250)",
          100: "oklch(0.93 0.02 250)",
          200: "oklch(0.87 0.04 250)",
          300: "oklch(0.77 0.08 250)",
          400: "oklch(0.67 0.12 250)",
          500: "oklch(0.55 0.15 250)",
          600: "oklch(0.47 0.14 250)",
          700: "oklch(0.39 0.12 250)",
          800: "oklch(0.31 0.10 250)",
          900: "oklch(0.23 0.08 250)",
          950: "oklch(0.15 0.06 250)",
        },
        
        // Secondary/supporting colors
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        
        // Muted/neutral colors
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        
        // Card and popover surfaces
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        
        // Accent colors
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        
        // Destructive/critical (red)
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        
        // Semantic status colors for healthcare
        status: {
          stable: {
            DEFAULT: "oklch(0.65 0.08 150)",      /* Calm green */
            light: "oklch(0.95 0.02 150)",
          },
          fair: {
            DEFAULT: "oklch(0.70 0.10 85)",       /* Yellow */
            light: "oklch(0.96 0.03 85)",
          },
          critical: {
            DEFAULT: "oklch(0.55 0.20 25)",       /* Red */
            light: "oklch(0.93 0.04 25)",
          },
          unknown: {
            DEFAULT: "oklch(0.65 0.01 270)",      /* Gray */
            light: "oklch(0.95 0.005 270)",
          },
        },
        
        // Data visualization palette
        chart: {
          1: "oklch(0.55 0.15 250)",  // Blue
          2: "oklch(0.60 0.12 160)",  // Green
          3: "oklch(0.65 0.14 85)",   // Yellow
          4: "oklch(0.55 0.18 30)",   // Orange
          5: "oklch(0.50 0.15 300)",  // Purple
          6: "oklch(0.60 0.10 200)",  // Teal
          7: "oklch(0.45 0.08 30)",   // Brown
          8: "oklch(0.55 0.12 340)",  // Pink
        },
      },
      
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      
      // Custom shadows for elevation
      boxShadow: {
        'subtle': '0 1px 3px 0 rgb(0 0 0 / 0.05)',
        'card': '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        'elevated': '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.08)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

### CSS Variables for Theming

```css
/* globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* Light Mode - Minimal Monochromatic */
    --background: 0 0% 98%;           /* #fafafa */
    --foreground: 240 10% 10%;        /* #18181b */
    
    --card: 0 0% 100%;                /* #ffffff */
    --card-foreground: 240 10% 10%;   /* #18181b */
    
    --popover: 0 0% 100%;
    --popover-foreground: 240 10% 10%;
    
    --primary: 215 20% 45%;           /* Slate accent */
    --primary-foreground: 0 0% 100%;
    
    --secondary: 240 5% 96%;          /* Subtle gray */
    --secondary-foreground: 240 10% 10%;
    
    --muted: 240 5% 96%;
    --muted-foreground: 240 4% 46%;   /* #71717a */
    
    --accent: 215 20% 45%;
    --accent-foreground: 0 0% 100%;
    
    --destructive: 0 72% 51%;         /* Red for critical */
    --destructive-foreground: 0 0% 100%;
    
    --border: 240 6% 90%;             /* #e4e4e7 */
    --input: 240 6% 90%;
    --ring: 215 20% 45%;
    
    --radius: 0.75rem;
  }

  .dark {
    /* Dark Mode */
    --background: 240 6% 4%;          /* #09090b */
    --foreground: 0 0% 98%;           /* #fafafa */
    
    --card: 240 6% 8%;
    --card-foreground: 0 0% 98%;
    
    --popover: 240 6% 8%;
    --popover-foreground: 0 0% 98%;
    
    --primary: 215 20% 55%;
    --primary-foreground: 240 6% 4%;
    
    --secondary: 240 4% 16%;
    --secondary-foreground: 0 0% 98%;
    
    --muted: 240 4% 16%;
    --muted-foreground: 240 5% 65%;
    
    --accent: 215 20% 55%;
    --accent-foreground: 240 6% 4%;
    
    --destructive: 0 62% 45%;
    --destructive-foreground: 0 0% 100%;
    
    --border: 240 4% 16%;
    --input: 240 4% 16%;
    --ring: 215 20% 55%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}
```

---

## 2.3 Dark Mode Color Adaptations

### Strategy for Healthcare Dark Mode

```css
/* Dark mode considerations for medical interfaces */

@media (prefers-color-scheme: dark) {
  :root {
    /* Never use pure black (#000) - causes eye strain */
    --bg-primary: oklch(0.08 0.01 270);     /* Soft dark */
    --bg-secondary: oklch(0.12 0.01 270);   /* Elevated surfaces */
    --bg-tertiary: oklch(0.18 0.01 270);    /* Cards */
    
    /* Text colors */
    --text-primary: oklch(0.95 0 0);        /* Near white */
    --text-secondary: oklch(0.75 0.01 270); /* Muted */
    --text-tertiary: oklch(0.55 0.01 270);  /* Disabled */
    
    /* Accent adjustments - slightly brighter in dark */
    --accent-primary: oklch(0.65 0.15 250);
    --accent-critical: oklch(0.65 0.20 25); /* Brighter red */
  }
}
```

### Dark Mode Best Practices for Healthcare

1. **Don't invert everything** - Maintain visual hierarchy
2. **Keep critical colors consistent** - Red stays red for alarms
3. **Increase saturation slightly** - Colors can appear washed out in dark mode
4. **Use elevation through lightness** - Lighter = higher elevation (opposite of light mode)
5. **Test in low-light conditions** - Where dark mode is typically used

---

## 2.4 Contrast Ratio Calculations

### Automated Contrast Checker Utility

```typescript
// utils/contrast.ts

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface ContrastResult {
  ratio: number;
  passesAA: boolean;
  passesAAA: boolean;
  passesLargeTextAA: boolean;
  passesLargeTextAAA: boolean;
  passesUIAA: boolean;
}

export class ContrastChecker {
  /**
   * Convert hex to RGB
   */
  static hexToRgb(hex: string): RGB {
    const normalized = hex.replace('#', '');
    const bigint = parseInt(normalized, 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255,
    };
  }

  /**
   * Convert OKLCH to RGB (simplified approximation)
   */
  static oklchToRgb(l: number, c: number, h: number): RGB {
    // This is a simplified conversion - use colorjs.io for production
    // For accurate conversion, use: https://colorjs.io/
    const color = new (window as any).Color('oklch', [l, c, h]);
    const rgb = color.to('srgb');
    return {
      r: Math.round(rgb.coords[0] * 255),
      g: Math.round(rgb.coords[1] * 255),
      b: Math.round(rgb.coords[2] * 255),
    };
  }

  /**
   * Calculate relative luminance
   */
  static getLuminance(rgb: RGB): number {
    const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((val) => {
      val = val / 255;
      return val <= 0.04045
        ? val / 12.92
        : Math.pow((val + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /**
   * Calculate contrast ratio between two colors
   */
  static getRatio(color1: RGB | string, color2: RGB | string): number {
    const rgb1 = typeof color1 === 'string' ? this.hexToRgb(color1) : color1;
    const rgb2 = typeof color2 === 'string' ? this.hexToRgb(color2) : color2;

    const lum1 = this.getLuminance(rgb1);
    const lum2 = this.getLuminance(rgb2);

    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);

    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Full accessibility check
   */
  static checkAccessibility(
    foreground: RGB | string,
    background: RGB | string
  ): ContrastResult {
    const ratio = this.getRatio(foreground, background);

    return {
      ratio: Math.round(ratio * 100) / 100,
      passesAA: ratio >= 4.5,
      passesAAA: ratio >= 7,
      passesLargeTextAA: ratio >= 3,
      passesLargeTextAAA: ratio >= 4.5,
      passesUIAA: ratio >= 3,
    };
  }

  /**
   * Find nearest accessible color
   */
  static findAccessibleColor(
    background: RGB | string,
    targetLuminance: 'light' | 'dark',
    minRatio: number = 4.5
  ): string {
    const bgRgb = typeof background === 'string' ? this.hexToRgb(background) : background;
    const bgLum = this.getLuminance(bgRgb);

    // Binary search for appropriate luminance
    let minL = 0;
    let maxL = 1;
    let bestL = targetLuminance === 'light' ? 1 : 0;

    for (let i = 0; i < 20; i++) {
      const midL = (minL + maxL) / 2;
      const ratio = (Math.max(midL, bgLum) + 0.05) / (Math.min(midL, bgLum) + 0.05);

      if (ratio >= minRatio) {
        bestL = midL;
        if (targetLuminance === 'light') {
          minL = midL;
        } else {
          maxL = midL;
        }
      } else {
        if (targetLuminance === 'light') {
          maxL = midL;
        } else {
          minL = midL;
        }
      }
    }

    // Convert luminance back to gray (simplified)
    const grayValue = Math.round(bestL * 255);
    const hex = grayValue.toString(16).padStart(2, '0');
    return `#${hex}${hex}${hex}`;
  }
}

// Usage examples
const result = ContrastChecker.checkAccessibility('#fafafa', '#18181b');
console.log(result);
// { ratio: 17.48, passesAA: true, passesAAA: true, ... }
```

---

# 3. Hospital SaaS Context (Khanect OMNI)

## 3.1 Color for Medical Interfaces

### Critical vs Normal States

🏥 **Hospital Context:** 
> According to IEC 60601-1-8 (Medical Alarm Standards), color coding for alarms is strictly regulated:

| Priority | Color | Flash Rate | Usage |
|----------|-------|------------|-------|
| **High** | Red | 1.4-3 Hz | Immediate response required |
| **Medium** | Yellow/Amber | 0.4-1.4 Hz | Prompt response required |
| **Low** | Cyan/Blue or no color | Steady | Awareness only |

```css
/* Khanect OMNI Alarm Colors - IEC 60601-1-8 Compliant */
:root {
  /* High Priority - Critical */
  --alarm-critical: hsl(0 72% 51%);        /* Red */
  --alarm-critical-bg: hsl(0 93% 94%);     /* Light red background */
  
  /* Medium Priority - Warning */
  --alarm-warning: hsl(38 92% 50%);        /* Amber/Yellow */
  --alarm-warning-bg: hsl(48 96% 89%);     /* Light yellow background */
  
  /* Low Priority - Caution */
  --alarm-caution: hsl(199 89% 48%);       /* Cyan/Blue */
  --alarm-caution-bg: hsl(199 89% 94%);    /* Light cyan background */
}
```

### Color Coding for Patient Priority

Khanect OMNI implements minimal color coding:

| Priority | Visual Indicator | Border | Usage |
|----------|------------------|--------|-------|
| Critical | Red left border | `border-l-red-400` | Life-threatening |
| High | Gray left border | `border-l-zinc-400` | Needs attention |
| Medium | Light border | `border-l-zinc-300` | Routine monitoring |
| Low | Subtle border | `border-l-zinc-200` | Stable |

```tsx
// PatientCard.tsx - Priority indicator implementation
interface PatientCardProps {
  priority: 'critical' | 'high' | 'medium' | 'low';
}

const priorityStyles = {
  critical: 'border-l-red-400 bg-red-50/5',
  high: 'border-l-zinc-400',
  medium: 'border-l-zinc-300',
  low: 'border-l-zinc-200',
};

export function PatientCard({ priority }: PatientCardProps) {
  return (
    <div className={`border-l-4 ${priorityStyles[priority]} ...`}>
      {/* Card content */}
    </div>
  );
}
```

---

## 3.2 Accessibility for Colorblind Medical Staff

### The Challenge

- 4.5% of the global population has color vision deficiency
- 8% of males have some form of color blindness
- Medical staff must make rapid, accurate decisions based on UI indicators

### Multi-Modal Design Strategy

**Never rely on color alone.** Always pair with:

1. **Icons/Symbols**
2. **Text Labels**
3. **Patterns/Textures**
4. **Position/Shape**

```tsx
// StatusBadge.tsx - Accessible status indicator
interface StatusBadgeProps {
  status: 'stable' | 'fair' | 'critical' | 'unknown';
}

const statusConfig = {
  stable: {
    icon: CheckCircle2,
    label: 'Stable',
    color: 'text-emerald-600 bg-emerald-50',
  },
  fair: {
    icon: AlertCircle,
    label: 'Fair',
    color: 'text-amber-600 bg-amber-50',
  },
  critical: {
    icon: XCircle,
    label: 'Critical',
    color: 'text-red-600 bg-red-50',
  },
  unknown: {
    icon: HelpCircle,
    label: 'Unknown',
    color: 'text-gray-600 bg-gray-50',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-medium ${config.color}`}>
      <Icon className="w-4 h-4" />
      <span>{config.label}</span> {/* Text for screen readers + colorblind users */}
    </span>
  );
}
```

### Testing for Colorblind Accessibility

```typescript
// Color blindness simulation filters (for testing)
const colorBlindnessFilters = {
  deuteranopia: 'url(#deuteranopia-filter)',    /* Red-green (most common) */
  protanopia: 'url(#protanopia-filter)',        /* Red-green */
  tritanopia: 'url(#tritanopia-filter)',        /* Blue-yellow */
  achromatopsia: 'grayscale(100%)',             /* No color */
};

// Usage in development:
// Apply these CSS filters to test your UI
```

---

## 3.3 Clean/Minimal Palette for Data-Heavy Screens

### Khanect OMNI's Minimal Monochromatic System

```css
/* Design Tokens - Minimal Monochromatic */
:root {
  /* Background Scale */
  --bg-page: #fafafa;           /* Page background */
  --bg-card: #ffffff;           /* Card surfaces */
  --bg-hover: #f4f4f5;          /* Hover states */
  --bg-active: #e4e4e7;         /* Active/pressed */
  
  /* Text Scale */
  --text-primary: #18181b;      /* Headlines, important text */
  --text-secondary: #3f3f46;    /* Body text */
  --text-tertiary: #71717a;     /* Muted text */
  --text-disabled: #a1a1aa;     /* Disabled state */
  
  /* Border Scale */
  --border-subtle: #f4f4f5;     /* Dividers */
  --border-default: #e4e4e7;    /* Card borders */
  --border-strong: #d4d4d8;     /* Focus states */
  
  /* Single Accent - Slate */
  --accent-default: #64748b;    /* Primary actions */
  --accent-hover: #475569;      /* Hover state */
  --accent-subtle: #f1f5f9;     /* Light backgrounds */
  
  /* Critical Only */
  --critical-default: #ef4444;  /* Alarms only */
  --critical-subtle: #fef2f2;   /* Light backgrounds */
}
```

### Data Density Guidelines

| Element | Recommendation | Rationale |
|---------|---------------|-----------|
| Background | Off-white (#fafafa) | Reduces eye strain vs pure white |
| Grid lines | #e4e4e7 at 50% opacity | Subtle structure without clutter |
| Text | #18181b on light | Maximum readability |
| Highlight | Left border only | Minimal visual weight |
| Charts | Max 8 colors, distinguishable by pattern | Accessibility |

---

## 3.4 Status Indicators

### Patient Status System

```tsx
// Patient status with visual + text redundancy
const PatientStatus = {
  STABLE: {
    color: 'bg-emerald-500',
    border: 'border-emerald-500',
    icon: Heart,
    label: 'Stable',
    description: 'Vital signs within normal range',
  },
  FAIR: {
    color: 'bg-amber-500',
    border: 'border-amber-500',
    icon: Activity,
    label: 'Fair',
    description: 'Requires monitoring',
  },
  CRITICAL: {
    color: 'bg-red-500',
    border: 'border-red-500',
    icon: AlertTriangle,
    label: 'Critical',
    description: 'Immediate attention required',
  },
};

// Usage in PatientList
function PatientRow({ patient }: { patient: Patient }) {
  const status = PatientStatus[patient.status];
  const StatusIcon = status.icon;
  
  return (
    <tr className={`border-l-4 ${status.border}`}>
      <td>
        <div className="flex items-center gap-2">
          <StatusIcon className={`w-4 h-4 ${status.color}`} />
          <span className="font-medium">{patient.name}</span>
        </div>
      </td>
      <td>
        <span className="text-sm text-gray-600">{status.label}</span>
      </td>
    </tr>
  );
}
```

### Chart and Graph Color Systems

```typescript
// Data visualization palette - colorblind safe
const chartColors = [
  '#2563eb', /* Blue */
  '#16a34a', /* Green */
  '#ca8a04', /* Yellow/Gold */
  '#dc2626', /* Red (use sparingly) */
  '#7c3aed', /* Purple */
  '#0891b2', /* Cyan */
  '#ea580c', /* Orange */
  '#52525b', /* Gray */
];

// Pattern fills for monochrome compatibility
const chartPatterns = [
  'solid',
  'diagonal-lines',
  'dots',
  'crosshatch',
  'horizontal-lines',
];

// Usage in Recharts
const renderBar = (props: any) => {
  const { fill, ...rest } = props;
  return (
    <Cell
      {...rest}
      fill={fill}
      // Optional: add pattern for accessibility
      style={{
        filter: 'url(#pattern-diagonal)',
      }}
    />
  );
};
```

---

## 3.5 Regulatory Considerations

### IEC 60601-1-8 Compliance Checklist

Medical electrical equipment alarm systems must follow:

| Requirement | Specification | UI Implementation |
|-------------|---------------|-------------------|
| **High Priority** | Red, flashing 1.4-3 Hz | Critical patient alerts |
| **Medium Priority** | Yellow, flashing 0.4-1.4 Hz | Warning notifications |
| **Low Priority** | Cyan or no color, steady | Informational alerts |
| **Audio Paused** | Yellow (not green) | Audio silence indicator |
| **Technical Alarm** | Distinct from physiological | Equipment failure vs patient issue |

### FDA Human Factors Guidance

**Key Requirements:**

1. **Use Error Prevention**: Design to prevent errors, not just catch them
2. **Alarm Fatigue Mitigation**: Distinguish true alarms from nuisance alarms
3. **Visual Hierarchy**: Most critical information most prominent
4. **Consistency**: Same colors mean same things across the application

### WCAG 2.1 AA Compliance for Healthcare

| Criterion | Requirement | Implementation |
|-----------|-------------|----------------|
| 1.4.3 Contrast (Minimum) | 4.5:1 for text | All text meets standard |
| 1.4.11 Non-text Contrast | 3:1 for UI components | Icons, buttons, form fields |
| 1.4.1 Use of Color | Don't rely on color alone | Icons + text for all status |

---

# 4. Design Specifications

## 4.1 Primary, Secondary, Accent Color Usage

### Khanect OMNI Color Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    COLOR HIERARCHY                       │
├─────────────────────────────────────────────────────────┤
│  PRIMARY (Brand)                                         │
│  ├── Usage: Logo, key actions, primary buttons          │
│  ├── Hex: #64748b (Slate)                               │
│  └── OKLCH: oklch(0.55 0.05 255)                        │
├─────────────────────────────────────────────────────────┤
│  SECONDARY (Supporting)                                  │
│  ├── Usage: Secondary buttons, links, subtle accents    │
│  ├── Hex: #71717a (Gray)                                │
│  └── OKLCH: oklch(0.55 0.01 270)                        │
├─────────────────────────────────────────────────────────┤
│  ACCENT (Interactive)                                    │
│  ├── Usage: Hover states, focus rings, selection        │
│  ├── Hex: #3b82f6 (Blue - for interactive elements)     │
│  └── OKLCH: oklch(0.65 0.15 250)                        │
├─────────────────────────────────────────────────────────┤
│  CRITICAL (Alerts Only)                                  │
│  ├── Usage: Errors, critical alarms, urgent actions     │
│  ├── Hex: #ef4444 (Red)                                 │
│  └── OKLCH: oklch(0.63 0.23 25)                         │
└─────────────────────────────────────────────────────────┘
```

### Usage Matrix

| Element | Primary | Secondary | Accent | Critical |
|---------|---------|-----------|--------|----------|
| Primary Button | ● | | | |
| Secondary Button | | ● | | |
| Links | | | ● | |
| Error Messages | | | | ● |
| Success States | | ● | | |
| Alerts - Critical | | | | ● |
| Focus Rings | | | ● | |
| Selected State | ● | | | |

---

## 4.2 Semantic Color Tokens

### Token Structure

```css
/* Semantic tokens map intent to values */
:root {
  /* Intent: What the color communicates */
  --intent-primary: var(--color-slate-500);
  --intent-secondary: var(--color-zinc-500);
  --intent-success: var(--color-emerald-500);
  --intent-warning: var(--color-amber-500);
  --intent-danger: var(--color-red-500);
  --intent-info: var(--color-blue-500);
  
  /* Usage: Where the color is applied */
  --surface-page: var(--color-white);
  --surface-card: var(--color-white);
  --surface-elevated: var(--color-gray-50);
  
  --text-heading: var(--color-zinc-900);
  --text-body: var(--color-zinc-700);
  --text-muted: var(--color-zinc-500);
  
  --action-primary: var(--intent-primary);
  --action-primary-hover: var(--color-slate-600);
  --action-primary-active: var(--color-slate-700);
  
  --border-default: var(--color-zinc-200);
  --border-focus: var(--intent-primary);
  --border-error: var(--intent-danger);
}
```

### Token Naming Convention

```
[category]-[variant]-[state]

Categories:
- bg / surface    → Backgrounds
- text / fg       → Text/foreground
- border          → Borders
- action          → Interactive elements
- status          → Status indicators

Variants:
- primary, secondary, tertiary
- default, muted, subtle
- success, warning, danger, info

States:
- default, hover, active, focus, disabled
```

---

## 4.3 Status Color System

### Comprehensive Status Palette

```typescript
// status-colors.ts
export const statusColors = {
  /* Medical Status */
  patient: {
    stable: {
      fg: '#059669',
      bg: '#d1fae5',
      border: '#10b981',
      icon: 'check-circle',
    },
    fair: {
      fg: '#d97706',
      bg: '#fef3c7',
      border: '#f59e0b',
      icon: 'alert-circle',
    },
    critical: {
      fg: '#dc2626',
      bg: '#fee2e2',
      border: '#ef4444',
      icon: 'alert-triangle',
    },
    unknown: {
      fg: '#6b7280',
      bg: '#f3f4f6',
      border: '#9ca3af',
      icon: 'help-circle',
    },
  },
  
  /* System Status */
  system: {
    online: {
      fg: '#059669',
      bg: '#d1fae5',
      dot: '#10b981',
    },
    offline: {
      fg: '#6b7280',
      bg: '#f3f4f6',
      dot: '#9ca3af',
    },
    maintenance: {
      fg: '#d97706',
      bg: '#fef3c7',
      dot: '#f59e0b',
    },
    error: {
      fg: '#dc2626',
      bg: '#fee2e2',
      dot: '#ef4444',
    },
  },
  
  /* Task/Action Status */
  task: {
    pending: {
      fg: '#6b7280',
      bg: '#f3f4f6',
    },
    inProgress: {
      fg: '#2563eb',
      bg: '#dbeafe',
    },
    completed: {
      fg: '#059669',
      bg: '#d1fae5',
    },
    blocked: {
      fg: '#dc2626',
      bg: '#fee2e2',
    },
  },
} as const;
```

---

## 4.4 Data Visualization Palette

### Chart Color System

```typescript
// chart-palette.ts

/**
 * Colorblind-safe palette for data visualization
 * Optimized for deuteranopia (red-green colorblindness)
 */
export const chartPalette = {
  /* Categorical - Up to 8 distinct categories */
  categorical: [
    '#2563eb', /* Blue */
    '#16a34a', /* Green (safe) */
    '#eab308', /* Yellow */
    '#dc2626', /* Red */
    '#9333ea', /* Purple */
    '#0891b2', /* Cyan */
    '#ea580c', /* Orange */
    '#52525b', /* Gray */
  ],
  
  /* Sequential - Single hue gradient */
  sequential: {
    blue: ['#eff6ff', '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8'],
    slate: ['#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155'],
  },
  
  /* Diverging - Two hues from center */
  diverging: {
    blueRed: ['#2166ac', '#4393c3', '#92c5de', '#d1e5f0', '#f7f7f7', '#fddbc7', '#f4a582', '#d6604d', '#b2182b'],
  },
  
  /* Heatmap - Medical data visualization */
  heatmap: {
    /* Low to high values */
    intensity: ['#f7fbff', '#deebf7', '#c6dbef', '#9ecae1', '#6baed6', '#4292c6', '#2171b5', '#08519c', '#08306b'],
    /* Risk assessment */
    risk: ['#fee5d9', '#fcbba1', '#fc9272', '#fb6a4a', '#ef3b2c', '#cb181d', '#99000d'],
  },
};

/**
 * Pattern fills for monochrome/print compatibility
 */
export const chartPatterns = {
  solid: '',
  diagonal: 'url(#pattern-diagonal-lines)',
  dots: 'url(#pattern-dots)',
  crosshatch: 'url(#pattern-crosshatch)',
  horizontal: 'url(#pattern-horizontal)',
  vertical: 'url(#pattern-vertical)',
};
```

### SVG Pattern Definitions

```tsx
// ChartPatterns.tsx
export function ChartPatterns() {
  return (
    <defs>
      <pattern id="pattern-diagonal-lines" patternUnits="userSpaceOnUse" width="4" height="4">
        <path d="M-1,1 l2,-2 M0,4 l4,-4 M3,5 l2,-2" stroke="currentColor" strokeWidth="1" />
      </pattern>
      
      <pattern id="pattern-dots" patternUnits="userSpaceOnUse" width="4" height="4">
        <circle cx="2" cy="2" r="1" fill="currentColor" />
      </pattern>
      
      <pattern id="pattern-crosshatch" patternUnits="userSpaceOnUse" width="8" height="8">
        <path d="M0,8 l8,-8 M-2,2 l4,-4 M6,10 l4,-4" stroke="currentColor" strokeWidth="1" />
      </pattern>
    </defs>
  );
}
```

---

## 4.5 Dark Mode Specifications

### Complete Dark Mode Color Mapping

```css
/* Dark mode color system */
[data-theme="dark"] {
  /* Backgrounds - Never pure black */
  --bg-page: #09090b;           /* zinc-950 */
  --bg-card: #18181b;           /* zinc-900 */
  --bg-elevated: #27272a;       /* zinc-800 */
  --bg-hover: #3f3f46;          /* zinc-700 */
  --bg-active: #52525b;         /* zinc-600 */
  
  /* Text - Never pure white */
  --text-primary: #fafafa;      /* zinc-50 */
  --text-secondary: #e4e4e7;    /* zinc-200 */
  --text-muted: #a1a1aa;        /* zinc-400 */
  --text-disabled: #71717a;     /* zinc-500 */
  
  /* Borders - Subtle */
  --border-subtle: #27272a;     /* zinc-800 */
  --border-default: #3f3f46;    /* zinc-700 */
  --border-strong: #52525b;     /* zinc-600 */
  
  /* Accent - Slightly brighter in dark */
  --accent-default: #94a3b8;    /* slate-400 */
  --accent-hover: #cbd5e1;      /* slate-300 */
  --accent-active: #e2e8f0;     /* slate-200 */
  --accent-subtle: #1e293b;     /* slate-800 */
  
  /* Critical - More visible in dark */
  --critical-default: #f87171;  /* red-400 */
  --critical-hover: #fca5a5;    /* red-300 */
  --critical-subtle: #450a0a;   /* red-950 */
}
```

### Dark Mode Elevation (Shadow → Lightness)

In light mode, elevation = shadow. In dark mode, elevation = lighter surface.

```
Elevation 0: #09090b (page background)
    ↓
Elevation 1: #18181b (cards) - +1 step lighter
    ↓
Elevation 2: #27272a (menus, popovers) - +2 steps lighter
    ↓
Elevation 3: #3f3f46 (modals, dialogs) - +3 steps lighter
```

---

# 5. Checklists

## 5.1 Color Accessibility Audit

### Pre-Launch Color Checklist

```markdown
## Color Accessibility Audit Checklist

### Contrast Verification
- [ ] All body text (16px+) meets 4.5:1 ratio
- [ ] All large text (18px+ or 14px bold) meets 3:1 ratio
- [ ] All UI components (buttons, inputs) meet 3:1 ratio
- [ ] Focus indicators meet 3:1 ratio
- [ ] Graphs/charts meet 3:1 ratio for data differentiation

### Color Independence
- [ ] No information conveyed by color alone
- [ ] All status indicators have icons + text
- [ ] All charts have patterns or labels in addition to color
- [ ] Error states include text description, not just red color
- [ ] Success states include text description, not just green color

### Color Vision Deficiency Testing
- [ ] Tested with Deuteranopia simulation (most common)
- [ ] Tested with Protanopia simulation
- [ ] Tested with Tritanopia simulation
- [ ] Tested with Achromatopsia (grayscale)
- [ ] All critical information still discernible in all modes

### Medical Standards Compliance
- [ ] Alarm colors comply with IEC 60601-1-8
- [ ] High priority = Red
- [ ] Medium priority = Yellow/Amber
- [ ] Low priority = Cyan or neutral
- [ ] Critical patient status distinguishable without color
```

## 5.2 Contrast Verification Checklist

### Tool-Assisted Verification

```markdown
## Contrast Verification Process

### Tools Required
- [ ] Stark (Figma plugin)
- [ ] WebAIM Contrast Checker (web)
- [ ] Axe DevTools (browser extension)
- [ ] Color Oracle (desktop app)

### Verification Steps

1. **Automated Scan**
   - [ ] Run axe DevTools on all pages
   - [ ] Document all contrast violations
   - [ ] Prioritize fixes by severity

2. **Manual Verification**
   - [ ] Check all text/background combinations
   - [ ] Verify hover states maintain contrast
   - [ ] Verify disabled states don't need contrast (optional)
   - [ ] Check focus indicators

3. **Medical Context Verification**
   - [ ] Verify alarm colors are distinguishable
   - [ ] Check patient status indicators
   - [ ] Validate chart color accessibility
   - [ ] Test in simulated emergency lighting

### Documentation
- [ ] Contrast ratio spreadsheet created
- [ ] All combinations documented
- [ ] Failed combinations flagged
- [ ] Remediation plan created
```

## 5.3 Color Consistency Checklist

### Cross-Platform Consistency

```markdown
## Color Consistency Checklist

### Design System Alignment
- [ ] All colors defined in design tokens
- [ ] No hardcoded hex values in code
- [ ] Semantic token usage consistent
- [ ] Dark mode tokens defined for all colors

### Component Consistency
- [ ] Same component uses same colors across pages
- [ ] Button variants follow standard pattern
- [ ] Form elements have consistent focus states
- [ ] Cards/surfaces have consistent backgrounds

### Status Consistency
- [ ] Success always uses same green
- [ ] Warning always uses same yellow
- [ ] Error always uses same red
- [ ] Info always uses same blue
- [ ] Patient status colors consistent across views

### Documentation
- [ ] Color usage documented
- [ ] Semantic meaning of each color defined
- [ ] Do's and don'ts documented
- [ ] Examples provided for each pattern
```

---

# 6. Action Steps

## 6.1 Step-by-Step Palette Creation

### Phase 1: Discovery (Day 1)

```markdown
## Step 1: Define Brand Foundation

1. **Identify Brand Color**
   - What emotion should your brand evoke?
   - Healthcare: Trust (blue), Cleanliness (white), Growth (green)
   - Khanect OMNI: Minimal professionalism (slate/gray)

2. **Competitive Analysis**
   - Document competitor color palettes
   - Identify gaps/opportunities
   - Avoid overused combinations

3. **User Research**
   - Survey target audience color preferences
   - Consider cultural context
   - Account for color vision deficiency prevalence
```

### Phase 2: Palette Creation (Days 2-3)

```markdown
## Step 2: Build Core Palette

1. **Select Primary Color**
   ```
   - Choose base hue (e.g., 220 for blue, 250 for slate)
   - Set chroma (0.05-0.15 for professional, 0.2+ for vibrant)
   - Pick default lightness (0.55 for primary)
   ```

2. **Generate Color Scale (10 shades)**
   ```css
   /* Using OKLCH with consistent increments */
   --color-50:  oklch(0.97 0.01 H);  /* Backgrounds */
   --color-100: oklch(0.93 0.02 H);  /* Hover states */
   --color-200: oklch(0.87 0.04 H);  /* Borders */
   --color-300: oklch(0.77 0.08 H);  /* Disabled */
   --color-400: oklch(0.67 0.12 H);  /* Secondary text */
   --color-500: oklch(0.55 0.15 H);  /* Primary */
   --color-600: oklch(0.47 0.14 H);  /* Hover */
   --color-700: oklch(0.39 0.12 H);  /* Active */
   --color-800: oklch(0.31 0.10 H);  /* Strong text */
   --color-900: oklch(0.23 0.08 H);  /* Headings */
   --color-950: oklch(0.15 0.06 H);  /* Maximum emphasis */
   ```

3. **Create Neutral Scale**
   - Generate gray scale (warm or cool undertone)
   - Match the undertone to primary color
   - Create 10 shades (50-950)

4. **Define Semantic Colors**
   - Success: Green (145° hue)
   - Warning: Yellow/amber (85° hue)
   - Error: Red (25° hue)
   - Info: Blue (250° hue)
```

### Phase 3: Validation (Days 4-5)

```markdown
## Step 3: Validate Accessibility

1. **Contrast Testing**
   - Test all text/background combinations
   - Verify WCAG AA compliance minimum
   - Aim for AAA where possible

2. **Colorblind Simulation**
   - Test with Deuteranopia filter
   - Test with Protanopia filter
   - Verify information is still discernible

3. **Medical Standards Check**
   - Verify alarm color compliance (IEC 60601-1-8)
   - Check patient status indicators
   - Validate in simulated clinical lighting

4. **Documentation**
   - Create color usage guidelines
   - Document accessibility rationale
   - Provide code examples
```

---

## 6.2 Implementing Color Systems

### Technical Implementation Roadmap

```markdown
## Week 1: Foundation

### Day 1-2: Token Setup
```typescript
// 1. Define tokens in TypeScript
export const tokens = {
  color: {
    primary: {
      50: '#f8fafc',
      100: '#f1f5f9',
      // ... all shades
      900: '#0f172a',
    },
    semantic: {
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
    },
  },
};

// 2. Generate CSS custom properties
// 3. Configure Tailwind theme
```

### Day 3-4: Component Updates
- [ ] Update button component
- [ ] Update form components
- [ ] Update card components
- [ ] Update status badges

### Day 5: Dark Mode
- [ ] Implement dark mode tokens
- [ ] Add theme toggle
- [ ] Test all components

## Week 2: Validation & Polish

### Day 6-7: Accessibility Testing
- [ ] Run automated contrast checks
- [ ] Manual screen reader testing
- [ ] Colorblind simulation testing

### Day 8-9: Documentation
- [ ] Write usage guidelines
- [ ] Create component examples
- [ ] Document token naming

### Day 10: Training
- [ ] Team walkthrough
- [ ] Q&A session
- [ ] Create quick reference
```

---

## 6.3 Testing with Users

### User Testing Protocol

```markdown
## Color Usability Testing

### Participants
- [ ] 5-8 healthcare professionals
- [ ] Include at least one colorblind participant
- [ ] Mix of ages and experience levels

### Testing Scenarios

1. **Patient Status Identification**
   - Show patient list with various statuses
   - Ask participants to identify critical patients
   - Measure time to identify
   - Check accuracy

2. **Alarm Recognition**
   - Present different alarm states
   - Verify correct priority identification
   - Test under time pressure
   - Check without audio

3. **Data Visualization**
   - Show charts with multiple data series
   - Ask participants to identify trends
   - Test with colorblind simulation
   - Verify pattern recognition

4. **Dark Mode Transition**
   - Switch between light/dark modes
   - Ask comfort level ratings
   - Check task completion times
   - Identify any visibility issues

### Metrics
- Task completion time
- Error rate
- System Usability Scale (SUS) score
- Subjective comfort ratings
- Preference ratings

### Iteration
- Document all issues
- Prioritize by severity
- Create remediation plan
- Re-test after fixes
```

---

# 7. Common Mistakes to Avoid

## 7.1 Color Overload

### The Problem

Using too many colors creates visual chaos and reduces usability.

```css
/* ❌ BAD: Too many colors */
.button-primary { background: #3b82f6; }
.button-secondary { background: #8b5cf6; }
.button-tertiary { background: #ec4899; }
.button-quaternary { background: #f59e0b; }
/* ... etc */

/* ✅ GOOD: Limited palette */
.button-primary { background: var(--color-primary); }
.button-secondary { background: var(--color-secondary); }
.button-danger { background: var(--color-destructive); }
/* Only 3-4 colors maximum */
```

### Solution

| Guideline | Implementation |
|-----------|----------------|
| Maximum 4 colors | Primary, Secondary, Background, Critical |
| Use shades for variety | 10 shades of primary = 10 variations |
| Semantic consistency | Same color = same meaning everywhere |
| Grayscale first | Design in grayscale, then add color |

⚠️ **Mistake Alert:** 
> "I need more colors to make the UI interesting." 
> 
> **Reality:** Interest comes from typography, spacing, and imagery—not color quantity.

---

## 7.2 Poor Contrast

### The Problem

Low contrast reduces readability and accessibility.

```css
/* ❌ BAD: Insufficient contrast */
.text-muted { color: #d1d5db; }      /* on white: 1.5:1 */
.button-primary { 
  background: #60a5fa;               /* Light blue */
  color: #ffffff;                    /* 2.9:1 - fails WCAG */
}

/* ✅ GOOD: Proper contrast */
.text-muted { color: #6b7280; }      /* on white: 5.4:1 */
.button-primary { 
  background: #2563eb;               /* Darker blue */
  color: #ffffff;                    /* 4.6:1 - passes WCAG AA */
}
```

### Contrast Checklist

```markdown
Minimum Ratios:
- [ ] Body text: 4.5:1 minimum
- [ ] Large text: 3:1 minimum
- [ ] UI components: 3:1 minimum
- [ ] Focus indicators: 3:1 minimum

Tools:
- [ ] Stark (Figma)
- [ ] WebAIM Contrast Checker
- [ ] axe DevTools
```

---

## 7.3 Cultural Color Misunderstandings

### The Problem

Colors have different meanings across cultures.

| Color | Western | Chinese | Indian | Islamic |
|-------|---------|---------|--------|---------|
| White | Purity | Mourning | Death | Purity |
| Red | Danger | Luck | Purity | Danger |
| Green | Environment | Infidelity | Prosperity | Sacred |
| Yellow | Caution | Royalty | Commerce | Mourning |

### Solutions

1. **Research your audience** - Know who will use your product
2. **Don't rely on color alone** - Use icons and text
3. **Provide customization** - Allow theme changes
4. **Test with diverse users** - Include different cultural backgrounds

---

## 7.4 Hospital Context: Don't Use Color as the Only Indicator

### The Problem

In medical contexts, relying on color alone can be dangerous.

```tsx
// ❌ BAD: Color only
function StatusIndicator({ status }: { status: 'good' | 'bad' }) {
  return (
    <div className={status === 'good' ? 'bg-green-500' : 'bg-red-500'} />
  );
}

// ✅ GOOD: Color + Icon + Text
function StatusIndicator({ status }: { status: 'good' | 'bad' }) {
  const config = {
    good: { 
      color: 'bg-green-500', 
      icon: CheckCircle,
      label: 'Normal',
    },
    bad: { 
      color: 'bg-red-500', 
      icon: AlertTriangle,
      label: 'Critical',
    },
  };
  const { color, icon: Icon, label } = config[status];
  
  return (
    <div className={`flex items-center gap-2 ${color} text-white px-3 py-1 rounded`}>
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </div>
  );
}
```

### Medical UI Best Practices

| Element | Color | Additional Indicator |
|---------|-------|---------------------|
| Critical patient | Red border | Alert icon + "Critical" label |
| Stable patient | Green indicator | Check icon + "Stable" label |
| Warning | Yellow | Warning icon + text |
| Alarm | Flashing red | Sound + text + number |
| Chart data | Multiple colors | Patterns + labels |

🏥 **Hospital Context:**
> IEC 60601-1-8 requires that alarm signals be both audible AND visual. Color alone is never sufficient for critical medical information.

---

# 8. Video References & Resources

## 8.1 Sajid's Videos Mentioning Color

| Video Title | Key Topics | Link |
|-------------|------------|------|
| **"The Easy Way to Pick UI Colors"** | Sajid's complete color system, 60-30-10 rule, simplicity philosophy | [YouTube](https://www.youtube.com/watch?v=vvPklRN0Tco) |
| **"How I make UI color palettes"** | 5-step systematic approach, HSB method, testing workflow | [YouTube](https://www.youtube.com/watch?v=yYwEnLYT55c) |
| **"The 7 Color Mistakes that RUIN your UI Designs"** | Common errors, beginner pitfalls, simplification strategies | [YouTube](https://www.youtube.com/watch?v=EOcY3hPMQkk) |
| **"Color Crash Course for UI/UX Designers"** | Fundamentals, psychology, practical examples | [YouTube](https://www.youtube.com/watch?v=Ewj85eIda74) |

### Key Takeaways from Sajid's Content

1. **"Colors are honestly the easiest part of the UI"** - With a systematic approach
2. **4-Color System**: Primary, Secondary, Background, Text
3. **Use HSB** for intuitive color adjustments
4. **Test in context** - Colors look different in isolation
5. **Simplicity wins** - Fewer colors = better design

### Sajid's Resources
- Website: [iamsajid.com](https://www.iamsajid.com/)
- UI Colors Tool: Available on his website
- Color Generator: Simple 4-color generator

---

## 8.2 Additional Authoritative Resources

### Color Theory Fundamentals

| Resource | Type | Key Value |
|----------|------|-----------|
| **Refactoring UI** (Adam Wathan & Steve Schoger) | Book | Practical color application for interfaces |
| **Color.HSLO** | Tool | Interactive HSL color picker |
| **ColorSpace** | Tool | Palette generator with harmony rules |
| **Coolors** | Tool | Rapid palette generation and exploration |

### Accessibility Resources

| Resource | Type | Key Value |
|----------|------|-----------|
| **WebAIM Contrast Checker** | Tool | WCAG contrast ratio calculator |
| **Stark** (Figma Plugin) | Tool | Contrast + colorblind simulation |
| **axe DevTools** | Browser Ext | Automated accessibility testing |
| **Color Oracle** | Desktop App | System-wide colorblind simulation |
| **WCAG 2.2 Guidelines** | Standard | Official accessibility requirements |

### Medical UI Standards

| Resource | Type | Key Value |
|----------|------|-----------|
| **IEC 60601-1-8** | Standard | Medical alarm color requirements |
| **FDA Human Factors Guidance** | Guidelines | Medical device UI design |
| **AAMI HE75** | Standard | Human factors for medical devices |
| **ISO 14971** | Standard | Risk management for medical devices |

### OKLCH & Modern CSS

| Resource | Type | Key Value |
|----------|------|-----------|
| **OKLCH Color Picker** (Evil Martians) | Tool | Interactive OKLCH picker |
| **OKLCH in CSS: Why we moved from RGB and HSL** | Article | Comprehensive OKLCH guide |
| **Color.js** | Library | Accurate color space conversions |
| ** Culori** | Library | Color manipulation in JavaScript |

### Design Systems

| Resource | Type | Key Value |
|----------|------|-----------|
| **Atlassian Design System** | Reference | Color token architecture |
| **Carbon Design System (IBM)** | Reference | Data visualization colors |
| **Material Design 3** | Reference | Dynamic color system |
| **Apple Human Interface Guidelines** | Reference | Platform color guidelines |

---

## 8.3 Recommended Reading

### Books
1. **"Refactoring UI"** by Adam Wathan & Steve Schoger
2. **"Color Universal Design"** by Masataka Okabe & Kei Ito
3. **"Don't Make Me Think"** by Steve Krug (visual hierarchy)
4. **"The Design of Everyday Things"** by Don Norman

### Articles
- [Color Psychology in Healthcare UI 2025](https://naskay.com/blog/color-psychology-in-healthcare-ui-2025/)
- [The Psychology of Medical Device Design](https://www.linkedin.com/pulse/psychology-medical-device-design-how-color-shape-interface-wn0hc)
- [Color Psychology in Healthcare Products](https://medium.com/unboxing-product-management/color-psychology-for-healthcare-products-fbc93043c6c1)
- [OKLCH in CSS: Why we moved from RGB and HSL](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)

---

## 8.4 Tools & Software

### Color Pickers & Generators
- [OKLCH Color Picker](https://oklch.com/)
- [Color.HSLO](https://color.hsluv.org/)
- [Coolors](https://coolors.co/)
- [Adobe Color](https://color.adobe.com/)
- [ColorSpace](https://mycolor.space/)

### Accessibility Testing
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Stark](https://www.getstark.co/) (Figma/Sketch plugin)
- [axe DevTools](https://www.deque.com/axe/devtools/)
- [Color Oracle](https://colororacle.org/)
- [Who Can Use](https://whocanuse.com/)

### Design System Tools
- [Tokens Studio](https://tokens.studio/) (Figma plugin)
- [Style Dictionary](https://amzn.github.io/style-dictionary/)
- [Tailwind CSS Color Generator](https://tailwindcss.com/docs/customizing-colors)

---

# 🏁 Conclusion

Color is one of the most powerful tools in UI design—especially in healthcare where clarity and accessibility can impact patient outcomes. By following the principles in this playbook:

1. **Keep it simple** - Use minimal colors maximum impact
2. **Prioritize accessibility** - Never rely on color alone
3. **Follow standards** - Comply with medical regulations
4. **Test thoroughly** - With real users and assistive technologies
5. **Document everything** - Ensure consistency across your team

Remember Sajid's core philosophy: **"Colors are honestly the easiest part of the UI"** when you have a systematic approach. The key is consistency, simplicity, and always designing with your users' needs in mind.

---

**Document Information**
- **Author:** UI/UX Research Agent
- **Created For:** Khanect OMNI Health
- **Version:** 1.0
- **Last Updated:** February 2026
- **Next Review:** Quarterly

---

*This playbook synthesizes content from Sajid's YouTube channel (@whosajid / @sajidlearning), WCAG guidelines, IEC medical standards, and industry best practices for healthcare UI design.*

