import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_PREFIX = 'phi:';
const MAX_SIZE = 1800; // bytes
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes

export interface CacheEntry<T> {
  data: T;
  cachedAt: number;
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  try {
    const raw = await SecureStore.getItemAsync(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() - entry.cachedAt > DEFAULT_TTL_MS) return null;
    return entry.data;
  } catch {
    return null;
  }
}

export async function setCachedData<T>(key: string, data: T): Promise<void> {
  try {
    const entry: CacheEntry<T> = { data, cachedAt: Date.now() };
    const serialized = JSON.stringify(entry);
    if (serialized.length > MAX_SIZE) {
      // Truncate arrays to last 50 entries
      if (Array.isArray(data) && data.length > 50) {
        const truncated = data.slice(-50);
        const truncEntry: CacheEntry<typeof truncated> = { data: truncated, cachedAt: Date.now() };
        const truncSerialized = JSON.stringify(truncEntry);
        if (truncSerialized.length <= MAX_SIZE) {
          await SecureStore.setItemAsync(`${CACHE_PREFIX}${key}`, truncSerialized);
          return;
        }
      }
      // Fallback to AsyncStorage with warning
      await AsyncStorage.setItem(`${CACHE_PREFIX}${key}`, serialized);
      console.warn(`secureCache: data too large for SecureStore, using AsyncStorage fallback for ${key}`);
      return;
    }
    await SecureStore.setItemAsync(`${CACHE_PREFIX}${key}`, serialized);
  } catch (err) {
    console.error('secureCache: write failed', err);
  }
}

export async function clearCachedData(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(`${CACHE_PREFIX}${key}`);
  await AsyncStorage.removeItem(`${CACHE_PREFIX}${key}`);
}
