/**
 * Biometric Authentication Module for Staff
 *
 * Real biometric credential binding using expo-crypto, expo-device,
 * expo-secure-store, and expo-local-authentication.
 *
 * Security invariants:
 * - No raw biometric data is ever stored.
 * - Only SHA-256 hashes and device metadata are persisted.
 * - The device token is stored with requireAuthentication: true so that
 *   reading it re-prompts the user biometrically.
 * - On shared devices, biometric login is only safe when paired with
 *   End Shift wipe (which clears the credential in Wave 2).
 */

import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import { getStoredTokens } from './token-storage';

const BIOMETRIC_DEVICE_TOKEN_KEY = 'biometric.device_token';
const BIOMETRIC_DEVICE_META_KEY = 'biometric.device_meta';

export class BiometricError extends Error {
  constructor(
    message: string,
    public readonly code:
      | 'NO_HARDWARE'
      | 'NOT_ENROLLED'
      | 'AUTH_CANCELLED'
      | 'HASH_FAILED'
      | 'STORE_FAILED'
      | 'TOKEN_MISMATCH'
      | 'UNKNOWN'
  ) {
    super(message);
    this.name = 'BiometricError';
  }
}

function getDeviceId(): string {
  return (
    (Device as { deviceId?: string }).deviceId ??
    (Device as { osInternalBuildId?: string }).osInternalBuildId ??
    'unknown'
  );
}

/**
 * Enroll a biometric credential for the current device.
 *
 * Generates a device-bound token hash (SHA-256 of refreshToken + deviceId)
 * and stores it securely. The hash is protected by biometric authentication.
 */
export async function enrollBiometricCredential(
  session: { accessToken: string; refreshToken: string }
): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  if (!hasHardware) {
    throw new BiometricError('Device does not support biometric authentication', 'NO_HARDWARE');
  }

  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  if (!isEnrolled) {
    throw new BiometricError('No biometric credentials enrolled on this device', 'NOT_ENROLLED');
  }

  const authResult = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Enable biometric login',
    fallbackLabel: 'Use password',
    disableDeviceFallback: false,
  });

  if (!authResult.success) {
    throw new BiometricError('Biometric authentication cancelled', 'AUTH_CANCELLED');
  }

  const refreshToken = session.refreshToken;
  const deviceId = getDeviceId();

  let hash: string;
  try {
    hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      refreshToken + deviceId
    );
  } catch {
    throw new BiometricError('Failed to generate device token hash', 'HASH_FAILED');
  }

  try {
    await SecureStore.setItemAsync(BIOMETRIC_DEVICE_TOKEN_KEY, hash, {
      requireAuthentication: true,
    });
  } catch {
    throw new BiometricError('Failed to store biometric device token', 'STORE_FAILED');
  }

  const meta = JSON.stringify({
    enrolledAt: Date.now(),
    deviceId,
  });

  try {
    await SecureStore.setItemAsync(BIOMETRIC_DEVICE_META_KEY, meta);
  } catch {
    // Roll back token storage so we don't end up half-enrolled
    await SecureStore.deleteItemAsync(BIOMETRIC_DEVICE_TOKEN_KEY).catch(() => {});
    throw new BiometricError('Failed to store biometric metadata', 'STORE_FAILED');
  }

  return true;
}

/**
 * Authenticate the user with biometrics and return stored session tokens.
 *
 * Flow:
 * 1. Verify the device still has biometric enrollment.
 * 2. Prompt the user for biometric authentication.
 * 3. Retrieve the device-bound token hash (re-prompts biometric via SecureStore).
 * 4. Validate the hash against the current refresh token + deviceId.
 * 5. Return the stored session tokens on success.
 */
export async function authenticateWithBiometric(): Promise<{
  accessToken: string;
  refreshToken: string;
} | null> {
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  const hasStoredToken = await isBiometricEnrolled();

  if (!enrolled && hasStoredToken) {
    await revokeBiometricCredential();
    return null;
  }

  if (!enrolled) {
    return null;
  }

  const authResult = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Sign in with biometrics',
    fallbackLabel: 'Use password',
    disableDeviceFallback: false,
  });

  if (!authResult.success) {
    return null;
  }

  let storedHash: string | null;
  try {
    storedHash = await SecureStore.getItemAsync(BIOMETRIC_DEVICE_TOKEN_KEY);
  } catch {
    // getItemAsync can throw when requireAuthentication is true and the user
    // cancels the system prompt, or when biometrics change.
    return null;
  }

  if (!storedHash) {
    return null;
  }

  const tokens = await getStoredTokens();
  if (!tokens) {
    await revokeBiometricCredential();
    return null;
  }

  const metaRaw = await SecureStore.getItemAsync(BIOMETRIC_DEVICE_META_KEY);
  let deviceId: string;
  try {
    const meta = JSON.parse(metaRaw ?? '{}') as { deviceId?: string };
    deviceId = meta.deviceId ?? getDeviceId();
  } catch {
    deviceId = getDeviceId();
  }

  let expectedHash: string;
  try {
    expectedHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      tokens.refreshToken + deviceId
    );
  } catch {
    return null;
  }

  if (storedHash !== expectedHash) {
    await revokeBiometricCredential();
    return null;
  }

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

/**
 * Revoke the biometric credential for this device.
 */
export async function revokeBiometricCredential(): Promise<void> {
  await SecureStore.deleteItemAsync(BIOMETRIC_DEVICE_TOKEN_KEY).catch(() => {});
  await SecureStore.deleteItemAsync(BIOMETRIC_DEVICE_META_KEY).catch(() => {});
}

/**
 * Check whether a biometric credential is enrolled on this device.
 */
export async function isBiometricEnrolled(): Promise<boolean> {
  try {
    const token = await SecureStore.getItemAsync(BIOMETRIC_DEVICE_TOKEN_KEY);
    return token !== null;
  } catch {
    return false;
  }
}
