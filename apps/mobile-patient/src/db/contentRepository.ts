import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializePatientDatabase } from './database';

const CONTENT_STORAGE_KEY = '@mobile-patient/db/offline-content/v1';

export interface MedicalRecord {
  id: string;
  title: string;
  category: 'Lab Results' | 'Prescription' | 'Imaging' | 'Report';
  uploadedAt: string;
}

export interface NotificationMessage {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

interface OfflineContentSnapshot {
  records: MedicalRecord[];
  notifications: NotificationMessage[];
}

const DEFAULT_CONTENT: OfflineContentSnapshot = {
  records: [
    {
      id: 'record-lab-1',
      title: 'Blood Test Results',
      category: 'Lab Results',
      uploadedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
    {
      id: 'record-rx-1',
      title: 'Prescription - Amoxicillin',
      category: 'Prescription',
      uploadedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'record-img-1',
      title: 'Chest X-Ray',
      category: 'Imaging',
      uploadedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
    },
  ],
  notifications: [
    {
      id: 'notification-1',
      title: 'Appointment Reminder',
      message: 'Your appointment with Dr. Sarah Johnson is tomorrow at 2:30 PM.',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      read: false,
    },
    {
      id: 'notification-2',
      title: 'Lab Results Available',
      message: 'Your recent blood test results are now available to view.',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      read: true,
    },
    {
      id: 'notification-3',
      title: 'Prescription Refill Ready',
      message: 'Your prescription refill for Amoxicillin is ready for pickup.',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      read: true,
    },
  ],
};

let initialized = false;

function bootstrapDatabase(): void {
  if (initialized) {
    return;
  }

  initialized = true;
  initializePatientDatabase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function normalizeMedicalRecord(value: unknown): MedicalRecord | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = asString(value.id);
  const title = asString(value.title);
  const category = asString(value.category);
  const uploadedAt = asString(value.uploadedAt);

  if (!id || !title || !category || !uploadedAt) {
    return null;
  }

  if (!['Lab Results', 'Prescription', 'Imaging', 'Report'].includes(category)) {
    return null;
  }

  return {
    id,
    title,
    category: category as MedicalRecord['category'],
    uploadedAt,
  };
}

function normalizeNotification(value: unknown): NotificationMessage | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = asString(value.id);
  const title = asString(value.title);
  const message = asString(value.message);
  const createdAt = asString(value.createdAt);

  if (!id || !title || !message || !createdAt) {
    return null;
  }

  return {
    id,
    title,
    message,
    createdAt,
    read: Boolean(value.read),
  };
}

async function readSnapshot(): Promise<OfflineContentSnapshot> {
  bootstrapDatabase();
  const serialized = await AsyncStorage.getItem(CONTENT_STORAGE_KEY);

  if (!serialized) {
    await AsyncStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(DEFAULT_CONTENT));
    return DEFAULT_CONTENT;
  }

  try {
    const parsed = JSON.parse(serialized) as unknown;
    if (!isRecord(parsed)) {
      return DEFAULT_CONTENT;
    }

    const records = Array.isArray(parsed.records)
      ? parsed.records
          .map((entry) => normalizeMedicalRecord(entry))
          .filter((entry): entry is MedicalRecord => entry !== null)
      : [];

    const notifications = Array.isArray(parsed.notifications)
      ? parsed.notifications
          .map((entry) => normalizeNotification(entry))
          .filter((entry): entry is NotificationMessage => entry !== null)
      : [];

    return {
      records: records.length > 0 ? records : DEFAULT_CONTENT.records,
      notifications: notifications.length > 0 ? notifications : DEFAULT_CONTENT.notifications,
    };
  } catch {
    return DEFAULT_CONTENT;
  }
}

export async function listMedicalRecords(): Promise<MedicalRecord[]> {
  const snapshot = await readSnapshot();
  return [...snapshot.records].sort(
    (lhs, rhs) => new Date(rhs.uploadedAt).getTime() - new Date(lhs.uploadedAt).getTime(),
  );
}

export async function listNotifications(): Promise<NotificationMessage[]> {
  const snapshot = await readSnapshot();
  return [...snapshot.notifications].sort(
    (lhs, rhs) => new Date(rhs.createdAt).getTime() - new Date(lhs.createdAt).getTime(),
  );
}
