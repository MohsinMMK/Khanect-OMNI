import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Notifications from 'expo-notifications'

const STORAGE_KEY_PREFIX = '@mobile-staff/notifications/tasks'

function getStorageKey(taskId: string): string {
  return `${STORAGE_KEY_PREFIX}/${taskId}`
}

export async function getScheduledNotificationIds(taskId: string): Promise<string[]> {
  const key = getStorageKey(taskId)
  const raw = await AsyncStorage.getItem(key)
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as string[]
    return []
  } catch {
    return []
  }
}

export async function scheduleTaskReminder(
  taskId: string,
  dueAt: string,
  title: string,
): Promise<string[]> {
  const dueTime = new Date(dueAt).getTime()
  const now = Date.now()
  const ids: string[] = []

  const thirtyMinBefore = dueTime - 30 * 60 * 1000

  if (thirtyMinBefore > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Task Due Soon',
        body: `${title} is due in 30 minutes.`,
        data: { taskId, type: 'task-reminder' },
      },
      trigger: { date: thirtyMinBefore } as Notifications.NotificationTriggerInput,
    })
    ids.push(id)
  }

  const key = getStorageKey(taskId)
  await AsyncStorage.setItem(key, JSON.stringify(ids))
  return ids
}

export async function cancelTaskReminders(taskId: string): Promise<void> {
  const ids = await getScheduledNotificationIds(taskId)
  for (const id of ids) {
    await Notifications.cancelScheduledNotificationAsync(id)
  }
  const key = getStorageKey(taskId)
  await AsyncStorage.removeItem(key)
}
