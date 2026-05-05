import { useState, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';

interface BiometricAuthResult {
  success: boolean;
  error?: string;
}

export function useBiometricAuth() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<LocalAuthentication.AuthenticationType | null>(null);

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
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage,
        fallbackLabel: 'Use passcode',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });
      return { success: result.success };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : 'Authentication failed' };
    }
  }, []);

  return { isAvailable, biometricType, checkAvailability, authenticate };
}
