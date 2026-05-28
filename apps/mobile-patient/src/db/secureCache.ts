import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_PREFIX = 'phi:';
const MAX_SIZE = 1800; // bytes
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes
const whenUnlockedThisDeviceOnly = 'WHEN_UNLOCKED_THIS_DEVICE_ONLY' in SecureStore
  ? SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  : undefined;
const secureStoreOptions: SecureStore.SecureStoreOptions = {
  ...(whenUnlockedThisDeviceOnly ? { keychainAccessible: whenUnlockedThisDeviceOnly } : {}),
  requireAuthentication: false,
};

export interface CacheEntry<T> {
  data: T;
  cachedAt: number;
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  const cacheKey = `${CACHE_PREFIX}${key}`;
  try {
    const raw = await SecureStore.getItemAsync(cacheKey);
    if (!raw) {
      await AsyncStorage.removeItem(cacheKey);
      return null;
    }
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() - entry.cachedAt > DEFAULT_TTL_MS) {
      await SecureStore.deleteItemAsync(cacheKey);
      await AsyncStorage.removeItem(cacheKey);
      return null;
    }
    return entry.data;
  } catch {
    await AsyncStorage.removeItem(cacheKey);
    return null;
  }
}

export async function setCachedData<T>(key: string, data: T): Promise<void> {
  const cacheKey = `${CACHE_PREFIX}${key}`;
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
          await SecureStore.setItemAsync(cacheKey, truncSerialized, secureStoreOptions);
          await AsyncStorage.removeItem(cacheKey);
          return;
        }
      }
      await SecureStore.deleteItemAsync(cacheKey);
      await AsyncStorage.removeItem(cacheKey);
      console.warn(`secureCache: data too large for SecureStore; refusing plaintext fallback for ${key}`);
      return;
    }
    await SecureStore.setItemAsync(cacheKey, serialized, secureStoreOptions);
    await AsyncStorage.removeItem(cacheKey);
  } catch (err) {
    await AsyncStorage.removeItem(cacheKey);
    console.error('secureCache: write failed', err);
  }
}

export async function clearCachedData(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(`${CACHE_PREFIX}${key}`);
  await AsyncStorage.removeItem(`${CACHE_PREFIX}${key}`);
}
