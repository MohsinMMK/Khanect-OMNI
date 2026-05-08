import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEUE_KEY = 'error_queue_v1';
const MAX_QUEUE_SIZE = 50;

interface QueuedError {
  id: string;
  type: 'api' | 'sync' | 'unknown';
  message: string;
  endpoint?: string;
  timestamp: number;
}

export async function queueOfflineError(error: Omit<QueuedError, 'id' | 'timestamp'>) {
  try {
    const existing = await getQueuedErrors();
    const queued: QueuedError = {
      ...error,
      id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      timestamp: Date.now(),
    };
    const updated = [queued, ...existing].slice(0, MAX_QUEUE_SIZE);
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(updated));
  } catch {
    // If AsyncStorage fails, drop the error silently
  }
}

export async function getQueuedErrors(): Promise<QueuedError[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as QueuedError[]) : [];
  } catch {
    return [];
  }
}

export async function flushQueuedErrors(): Promise<QueuedError[]> {
  const errors = await getQueuedErrors();
  try {
    await AsyncStorage.removeItem(QUEUE_KEY);
  } catch {
    // Ignore cleanup errors
  }
  return errors;
}

export async function clearErrorQueue() {
  try {
    await AsyncStorage.removeItem(QUEUE_KEY);
  } catch {
    // Ignore
  }
}
