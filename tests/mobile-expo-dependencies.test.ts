import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';

type PackageJson = {
  dependencies?: Record<string, string>;
};

function readPackageJson(relativePath: string): PackageJson {
  const packageJsonPath = path.join(process.cwd(), relativePath);
  return JSON.parse(fs.readFileSync(packageJsonPath, 'utf8')) as PackageJson;
}

function expectDependencyVersions(
  packageJson: PackageJson,
  expected: Record<string, string>,
): void {
  const dependencies = packageJson.dependencies ?? {};

  for (const [dependency, version] of Object.entries(expected)) {
    expect(dependencies[dependency]).toBe(version);
  }
}

describe('mobile Expo dependency alignment', () => {
  const patientPackageJson = readPackageJson('apps/mobile-patient/package.json');
  const staffPackageJson = readPackageJson('apps/mobile-staff/package.json');

  it('keeps patient dependencies on the Expo SDK 55 expected versions', () => {
    expectDependencyVersions(patientPackageJson, {
      'expo-asset': '~55.0.15',
      'expo-constants': '~55.0.14',
      'expo-linking': '~55.0.13',
      'expo-local-authentication': '~55.0.13',
      'expo-modules-core': '~55.0.22',
      'expo-notifications': '~55.0.19',
      'expo-router': '~55.0.12',
      'expo-secure-store': '~55.0.13',
      react: '19.2.4',
      'react-dom': '19.2.4',
      'react-native-css-interop': '0.2.2',
      'react-native-reanimated': '4.2.1',
      'react-native-safe-area-context': '~5.6.2',
      'react-native-svg': '15.15.3',
      'react-native-screens': '~4.23.0',
      'react-native-worklets': '0.7.4',
    });
  });

  it('keeps staff dependencies on the Expo SDK 55 expected versions', () => {
    expectDependencyVersions(staffPackageJson, {
      'expo-camera': '~55.0.15',
      'expo-constants': '~55.0.14',
      'expo-linking': '~55.0.13',
      'expo-router': '~55.0.12',
      'expo-secure-store': '~55.0.13',
      react: '19.2.4',
      'react-dom': '19.2.4',
      'react-native-css-interop': '0.2.2',
      'react-native-reanimated': '4.2.1',
      'react-native-safe-area-context': '~5.6.2',
      'react-native-screens': '~4.23.0',
      'react-native-worklets': '0.7.4',
    });
  });

  it('pins matching React and React DOM versions for Expo web', () => {
    const patientDependencies = patientPackageJson.dependencies ?? {};
    const staffDependencies = staffPackageJson.dependencies ?? {};

    expect(patientDependencies.react).toBe(patientDependencies['react-dom']);
    expect(staffDependencies.react).toBe(staffDependencies['react-dom']);
  });
});
