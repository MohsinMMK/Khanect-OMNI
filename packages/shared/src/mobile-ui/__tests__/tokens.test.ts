import { describe, expect, it } from 'vite-plus/test';
import {
  mobileColorTokens,
  mobileDensity,
  mobilePersonas,
  mobileTypography,
} from '../index.js';

describe('mobile-ui token contract', () => {
  it('exports the shared semantic color roles', () => {
    expect(Object.keys(mobileColorTokens).sort()).toEqual([
      'background',
      'border',
      'card',
      'destructive',
      'foreground',
      'info',
      'muted',
      'mutedForeground',
      'primary',
      'primaryForeground',
      'success',
      'surface',
      'surfaceMuted',
      'warning',
    ]);
  });

  it('exports patient and staff persona maps with distinct accents', () => {
    expect(mobilePersonas.patient.accent).toBe('#0ea5e9');
    expect(mobilePersonas.staff.accent).toBe('#2563eb');
    expect(mobilePersonas.patient.accent).not.toBe(mobilePersonas.staff.accent);
  });

  it('exports shared typography roles from the UI contract', () => {
    expect(mobileTypography.body).toEqual({ size: 16, weight: '400', lineHeight: 1.5 });
    expect(mobileTypography.label).toEqual({ size: 14, weight: '500', lineHeight: 1.35 });
    expect(mobileTypography.heading).toEqual({ size: 20, weight: '600', lineHeight: 1.2 });
    expect(mobileTypography.display).toEqual({ size: 28, weight: '700', lineHeight: 1.1 });
  });

  it('exports persona-specific density values aligned to 4px rhythm', () => {
    expect(mobileDensity.patient.screenGap).toBe(24);
    expect(mobileDensity.staff.screenGap).toBe(16);
    expect(mobileDensity.patient.sectionGap % 4).toBe(0);
    expect(mobileDensity.staff.sectionGap % 4).toBe(0);
  });
});
