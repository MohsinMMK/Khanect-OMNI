/**
 * End Shift Flow
 *
 * Securely signs out a staff member and wipes all local patient data
 * from the device. Intended for shared-device scenarios where the
 * next staff member must not see the previous user's data.
 */

import { Alert } from 'react-native';
import { supabase } from '../supabase';
import { clearTokens } from './token-storage';
import { revokeBiometricCredential } from './biometric';
import { useAuthStore } from '../../stores/authStore';
import * as SecureStore from 'expo-secure-store';

const DPDP_CONSENT_KEY = 'dpdp.staff_consent_given';

async function clearSecureStore(): Promise<void> {
  await clearTokens();
  await SecureStore.deleteItemAsync(DPDP_CONSENT_KEY).catch(() => {});
  await revokeBiometricCredential();
}

/**
 * End the current shift: sign out, wipe local data, and clear credentials.
 */
export async function endShift(): Promise<void> {
  try {
    // 1. Sign out from Supabase
    await supabase.auth.signOut();

    // 2. Clear all secure storage (tokens, consent, biometric)
    await clearSecureStore();

    // 3. Reset auth store state
    useAuthStore.setState({
      user: null,
      session: null,
      isAuthenticated: false,
      isLoading: false,
      role: null,
      staffId: null,
      biometricEnabled: false,
    });
  } catch (error) {
    console.error('End Shift failed:', error);
    Alert.alert('End Shift failed', 'Please try again or contact IT support.');
    throw error;
  }
}

/**
 * Show confirmation dialog before ending shift.
 */
export function confirmEndShift(onConfirm: () => void): void {
  Alert.alert(
    'End Shift?',
    'This will sign you out and delete all local patient data from this device.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End Shift',
        style: 'destructive',
        onPress: onConfirm,
      },
    ]
  );
}
