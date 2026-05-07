/**
 * Biometric Authentication Module
 *
 * Real biometric credential binding using expo-crypto, expo-device,
 * expo-secure-store, and expo-local-authentication.
 *
 * Security invariants:
 * - No raw biometric data is ever stored.
 * - Only SHA-256 hashes and device metadata are persisted.
 * - The device token is stored with requireAuthentication: true so that
 *   reading it re-prompts the user biometrically.
 */

import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../supabase';
import { getStoredTokens } from './token-storage';
import { useAuthStore } from '../../stores/authStore';

const BIOMETRIC_DEVICE_TOKEN_KEY = 'biometric.device_token';
const BIOMETRIC_DEVICE_META_KEY = 'biometric.device_meta';

export class BiometricError extends Error {
  constructor(
    message: string,
    public readonly code:
      | 'NO_REFRESH_TOKEN'
      | 'HASH_FAILED'
      | 'STORE_FAILED'
      | 'NOT_ENROLLED'
      | 'AUTH_FAILED'
      | 'TOKEN_MISMATCH'
      | 'SESSION_RESTORE_FAILED'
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
export async function enrollBiometricCredential(session: Session): Promise<void> {
  const refreshToken = session.refresh_token;
  if (!refreshToken) {
    throw new BiometricError('No refresh token available for enrollment', 'NO_REFRESH_TOKEN');
  }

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
    // Attempt to roll back the token storage so we don't end up half-enrolled
    await SecureStore.deleteItemAsync(BIOMETRIC_DEVICE_TOKEN_KEY).catch(() => {});
    throw new BiometricError('Failed to store biometric metadata', 'STORE_FAILED');
  }
}

/**
 * Authenticate the user with biometrics and return a restored Supabase session.
 *
 * Flow:
 * 1. Verify the device still has biometric enrollment.
 * 2. Prompt the user for biometric authentication.
 * 3. Retrieve the device-bound token hash (re-prompts biometric via SecureStore).
 * 4. Validate the hash against the current refresh token + deviceId.
 * 5. Rehydrate the Supabase session from stored tokens.
 */
export async function authenticateWithBiometric(): Promise<Session | null> {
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

  // Rehydrate Supabase session from stored tokens so the caller gets a valid Session object
  const { data, error } = await supabase.auth.setSession({
    access_token: tokens.accessToken,
    refresh_token: tokens.refreshToken,
  });

  if (error || !data.session) {
    return null;
  }

  return data.session;
}

/**
 * Revoke the biometric credential for this device.
 *
 * Removes all biometric-related SecureStore entries and updates the auth store.
 */
export async function revokeBiometricCredential(): Promise<void> {
  await SecureStore.deleteItemAsync(BIOMETRIC_DEVICE_TOKEN_KEY).catch(() => {});
  await SecureStore.deleteItemAsync(BIOMETRIC_DEVICE_META_KEY).catch(() => {});

  try {
    useAuthStore.getState().setBiometricEnabled(false);
  } catch {
    // Store may not be initialized in test environments; ignore.
  }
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
