/**
 * End Shift Flow
 *
 * Securely signs out a staff member and wipes all local patient data
 * from the device. Intended for shared-device scenarios where the
 * next staff member must not see the previous user's data.
 */

import { Alert } from 'react-native';
import { signOutWithLocalFallback } from '@khanect/shared/auth';
import { supabase } from '../supabase';
import { clearTokens } from './token-storage';
import { revokeBiometricCredential } from './biometric';
import { useAuthStore } from '../../stores/authStore';
import { queryClient } from '../query-client';
import { stopStaffSyncWorker, waitForStaffSyncIdle } from '../sync/worker';
import { wipeStaffLocalData } from '../../db/reset';
import * as SecureStore from 'expo-secure-store';

const DPDP_CONSENT_KEY = 'dpdp.staff_consent_given';

async function clearSecureStore(): Promise<void> {
  await clearTokens();
  await SecureStore.deleteItemAsync(DPDP_CONSENT_KEY).catch(() => {});
  await revokeBiometricCredential();
}

/**
 * End the current shift: stop syncing, wipe local PHI (WatermelonDB, repository
 * caches, React Query cache), sign out, and clear credentials.
 *
 * Unsynced offline writes are deleted with the database — the confirmation
 * dialog warns about this.
 */
export async function endShift(): Promise<void> {
  try {
    // 1. Stop the sync worker and let an in-flight drain finish, so nothing
    //    writes into the database while (or after) it is wiped.
    stopStaffSyncWorker();
    await waitForStaffSyncIdle();

    // 2. Wipe local patient data: unencrypted SQLite + in-memory caches.
    await wipeStaffLocalData();

    // 3. Drop cached query results (not keyed by user/tenant).
    queryClient.clear();

    // 4. Sign out (falls back to a local sign-out when offline).
    await signOutWithLocalFallback(supabase.auth);

    // 5. Clear all secure storage (tokens, consent, biometric)
    await clearSecureStore();

    // 6. Reset auth store state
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
    'This will sign you out and delete all local patient data from this device, including any changes that have not synced yet.',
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
