import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Short-lived offline cache for patient PHI, stored only in expo-secure-store.
 *
 * expo-secure-store only accepts keys matching `[A-Za-z0-9._-]+`; anything
 * else (e.g. `:`) makes every read/write throw, which silently disabled this
 * cache. All keys are therefore built by `buildPhiCacheKey()` and validated by
 * `toSecureStoreKey()` before touching storage.
 */

const CACHE_PREFIX = 'phi';
const KEY_SEPARATOR = '.';
/** Keys accepted by expo-secure-store. */
export const SECURE_STORE_KEY_PATTERN = /^[\w.-]+$/;

const MAX_SIZE = 1800; // bytes
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const whenUnlockedThisDeviceOnly = 'WHEN_UNLOCKED_THIS_DEVICE_ONLY' in SecureStore
  ? SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  : undefined;
const secureStoreOptions: SecureStore.SecureStoreOptions = {
  ...(whenUnlockedThisDeviceOnly ? { keychainAccessible: whenUnlockedThisDeviceOnly } : {}),
  requireAuthentication: false,
};

/** Patient-scoped PHI datasets that may be cached offline. */
export const PHI_CACHE_SCOPES = ['vitals', 'labs', 'timeline'] as const;
export type PhiCacheScope = (typeof PHI_CACHE_SCOPES)[number];

export interface CacheEntry<T> {
  data: T;
  cachedAt: number;
}

/**
 * Build the logical cache key for a patient-scoped PHI entry, e.g. `vitals.<patientId>`.
 *
 * Returns `null` when there is no patient (PHI is never cached under a shared
 * "anonymous" key) or when a part contains characters SecureStore rejects.
 */
export function buildPhiCacheKey(scope: PhiCacheScope, patientId: string | null | undefined): string | null {
  if (!patientId) return null;
  const key = [scope, patientId].join(KEY_SEPARATOR);
  return toSecureStoreKey(key) ? key : null;
}

/** Full storage key (`phi.<key>`), or `null` if SecureStore would reject it. */
export function toSecureStoreKey(key: string): string | null {
  const storageKey = [CACHE_PREFIX, key].join(KEY_SEPARATOR);
  return SECURE_STORE_KEY_PATTERN.test(storageKey) ? storageKey : null;
}

/**
 * Key that older builds used for the (since removed) plaintext AsyncStorage
 * fallback: `phi:<scope>:<id>`. Still purged on every access so stale PHI never
 * lingers in unencrypted storage.
 */
function toLegacyPlaintextKey(key: string): string {
  return `${CACHE_PREFIX}:${key.split(KEY_SEPARATOR).join(':')}`;
}

async function purgeLegacyPlaintext(key: string): Promise<void> {
  await AsyncStorage.removeItem(toLegacyPlaintextKey(key)).catch(() => undefined);
}

function warnInvalidKey(key: string): void {
  console.warn(`secureCache: refusing key that SecureStore cannot store: ${key}`);
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  const storageKey = toSecureStoreKey(key);
  if (!storageKey) {
    warnInvalidKey(key);
    return null;
  }

  await purgeLegacyPlaintext(key);
  try {
    const raw = await SecureStore.getItemAsync(storageKey, secureStoreOptions);
    if (!raw) {
      return null;
    }
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() - entry.cachedAt > DEFAULT_TTL_MS) {
      await SecureStore.deleteItemAsync(storageKey, secureStoreOptions);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

export async function setCachedData<T>(key: string, data: T): Promise<void> {
  const storageKey = toSecureStoreKey(key);
  if (!storageKey) {
    warnInvalidKey(key);
    return;
  }

  await purgeLegacyPlaintext(key);
  try {
    const entry: CacheEntry<T> = { data, cachedAt: Date.now() };
    const serialized = JSON.stringify(entry);
    if (serialized.length > MAX_SIZE) {
      // Truncate arrays to last 50 entries, but never persist PHI to AsyncStorage.
      if (Array.isArray(data) && data.length > 50) {
        const truncated = data.slice(-50);
        const truncEntry: CacheEntry<typeof truncated> = { data: truncated, cachedAt: Date.now() };
        const truncSerialized = JSON.stringify(truncEntry);
        if (truncSerialized.length <= MAX_SIZE) {
          await SecureStore.setItemAsync(storageKey, truncSerialized, secureStoreOptions);
          return;
        }
      }
      await SecureStore.deleteItemAsync(storageKey, secureStoreOptions);
      console.warn(`secureCache: data too large for SecureStore; refusing plaintext fallback for ${key}`);
      return;
    }
    await SecureStore.setItemAsync(storageKey, serialized, secureStoreOptions);
  } catch (err) {
    console.error('secureCache: write failed', err);
  }
}

export async function clearCachedData(key: string): Promise<void> {
  await purgeLegacyPlaintext(key);
  const storageKey = toSecureStoreKey(key);
  if (!storageKey) return;
  await SecureStore.deleteItemAsync(storageKey, secureStoreOptions).catch(() => undefined);
}
