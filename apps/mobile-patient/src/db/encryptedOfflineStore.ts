import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import type { SQLiteDatabase } from 'expo-sqlite';

const DATABASE_NAME = 'khanect_patient_offline.db';
const DATABASE_KEY = 'khanect.patient.offline.sqlite.key.v1';

const whenUnlockedThisDeviceOnly = 'WHEN_UNLOCKED_THIS_DEVICE_ONLY' in SecureStore
  ? SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
  : undefined;

const secureStoreOptions: SecureStore.SecureStoreOptions = {
  // Background sync needs silent reads. High-risk reveal/export flows can use biometric-gated keys separately.
  requireAuthentication: false,
  ...(whenUnlockedThisDeviceOnly ? { keychainAccessible: whenUnlockedThisDeviceOnly } : {}),
};

type OfflineRow = { value: string };

let databasePromise: Promise<SQLiteDatabase | null> | null = null;
const legacyPlaintextKeysPurged = new Set<string>();

function canUseMemoryFallback(): boolean {
  return Platform.OS === 'web' || process.env.NODE_ENV !== 'production';
}

function escapePragmaString(value: string): string {
  return value.replace(/'/g, "''");
}

async function getOrCreateDatabaseKey(): Promise<string> {
  const existing = await SecureStore.getItemAsync(DATABASE_KEY, secureStoreOptions);
  if (existing) return existing;

  const next = Crypto.randomUUID();
  await SecureStore.setItemAsync(DATABASE_KEY, next, secureStoreOptions);
  return next;
}

async function openEncryptedDatabase(): Promise<SQLiteDatabase> {
  const key = await getOrCreateDatabaseKey();
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

  // Expo SQLite SQLCipher docs require PRAGMA key immediately after opening database.
  await db.execAsync(`PRAGMA key = '${escapePragmaString(key)}'`);
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS offline_kv (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `);

  return db;
}

async function getDatabase(): Promise<SQLiteDatabase | null> {
  if (!databasePromise) {
    databasePromise = openEncryptedDatabase().catch((error) => {
      if (canUseMemoryFallback()) return null;
      throw error;
    });
  }
  return databasePromise;
}

export async function purgeLegacyPlaintextKey(key: string): Promise<void> {
  if (legacyPlaintextKeysPurged.has(key)) return;
  legacyPlaintextKeysPurged.add(key);
  await AsyncStorage.removeItem(key);
}

export async function getEncryptedOfflineItem(key: string): Promise<string | null> {
  const db = await getDatabase();
  if (!db) return null;

  const row = await db.getFirstAsync<OfflineRow>('SELECT value FROM offline_kv WHERE key = ?', [key]);
  return row?.value ?? null;
}

export async function setEncryptedOfflineItem(key: string, value: string): Promise<boolean> {
  const db = await getDatabase();
  if (!db) return false;

  await db.runAsync(
    `INSERT INTO offline_kv (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [key, value, Date.now()],
  );
  return true;
}

export async function removeEncryptedOfflineItem(key: string): Promise<void> {
  const db = await getDatabase();
  if (!db) return;
  await db.runAsync('DELETE FROM offline_kv WHERE key = ?', [key]);
}
