import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

function readFile(relativePath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8');
}

describe('mobile NativeWind Babel config', () => {
  const patientBabelConfig = readFile('apps/mobile-patient/babel.config.js');
  const staffBabelConfig = readFile('apps/mobile-staff/babel.config.js');
  const patientTailwindConfig = readFile('apps/mobile-patient/tailwind.config.js');
  const staffTailwindConfig = readFile('apps/mobile-staff/tailwind.config.js');

  it('keeps the patient Babel config aligned with NativeWind', () => {
    expect(patientBabelConfig).toContain("jsxImportSource: 'nativewind'");
    expect(patientBabelConfig).toContain("'nativewind/babel'");
  });

  it('keeps the staff Babel config aligned with NativeWind', () => {
    expect(staffBabelConfig).toContain("jsxImportSource: 'nativewind'");
    expect(staffBabelConfig).toContain("'nativewind/babel'");
  });

  it('forces class-based dark mode in the patient NativeWind config', () => {
    expect(patientTailwindConfig).toContain("darkMode: 'class'");
  });

  it('forces class-based dark mode in the staff NativeWind config', () => {
    expect(staffTailwindConfig).toContain("darkMode: 'class'");
  });
});
