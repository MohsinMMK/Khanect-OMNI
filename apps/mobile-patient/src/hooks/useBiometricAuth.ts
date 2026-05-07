import { useState, useCallback, useEffect } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import type { Session } from '@supabase/supabase-js';
import {
  authenticateWithBiometric,
  enrollBiometricCredential,
  revokeBiometricCredential,
  isBiometricEnrolled,
} from '../lib/auth/biometric';

interface BiometricAuthResult {
  success: boolean;
  error?: string;
  session?: Session;
}

export function useBiometricAuth() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<LocalAuthentication.AuthenticationType | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);

  const refreshEnrolled = useCallback(async () => {
    const enrolled = await isBiometricEnrolled();
    setIsEnrolled(enrolled);
    return enrolled;
  }, []);

  useEffect(() => {
    refreshEnrolled();
  }, [refreshEnrolled]);

  const checkAvailability = useCallback(async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const available = compatible && enrolled;
    setIsAvailable(available);

    if (available) {
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      setBiometricType(types[0] ?? null);
    }

    return available;
  }, []);

  const authenticate = useCallback(async (promptMessage = 'Authenticate'): Promise<BiometricAuthResult> => {
    try {
      const session = await authenticateWithBiometric();
      if (session) {
        return { success: true, session };
      }
      return { success: false, error: 'Biometric authentication failed' };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Authentication failed',
      };
    }
  }, []);

  const enroll = useCallback(async (session: Session): Promise<{ success: boolean; error?: string }> => {
    try {
      await enrollBiometricCredential(session);
      await refreshEnrolled();
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Enrollment failed',
      };
    }
  }, [refreshEnrolled]);

  const revoke = useCallback(async (): Promise<{ success: boolean }> => {
    try {
      await revokeBiometricCredential();
      await refreshEnrolled();
      return { success: true };
    } catch {
      return { success: false };
    }
  }, [refreshEnrolled]);

  return {
    isAvailable,
    biometricType,
    isEnrolled,
    checkAvailability,
    authenticate,
    enroll,
    revoke,
  };
}
