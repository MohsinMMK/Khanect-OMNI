import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Notifications from 'expo-notifications'

const STORAGE_KEY_PREFIX = '@mobile-patient/notifications/appointments'

function getStorageKey(appointmentId: string): string {
  return `${STORAGE_KEY_PREFIX}/${appointmentId}`
}

export async function getScheduledNotificationIds(
  appointmentId: string
): Promise<string[]> {
  const key = getStorageKey(appointmentId)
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

export async function scheduleAppointmentReminder(
  appointmentId: string,
  scheduledAt: string
): Promise<string[]> {
  const appointmentTime = new Date(scheduledAt).getTime()
  const now = Date.now()
  const ids: string[] = []

  const twentyFourHoursBefore = appointmentTime - 24 * 60 * 60 * 1000
  const oneHourBefore = appointmentTime - 60 * 60 * 1000

  if (twentyFourHoursBefore > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Upcoming Appointment',
        body: 'You have an appointment tomorrow.',
        data: { appointmentId, type: 'appointment-reminder' },
      },
      trigger: {
        date: twentyFourHoursBefore,
      } as Notifications.NotificationTriggerInput,
    })
    ids.push(id)
  }

  if (oneHourBefore > now) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Appointment Soon',
        body: 'Your appointment is in 1 hour.',
        data: { appointmentId, type: 'appointment-reminder' },
      },
      trigger: {
        date: oneHourBefore,
      } as Notifications.NotificationTriggerInput,
    })
    ids.push(id)
  }

  const key = getStorageKey(appointmentId)
  await AsyncStorage.setItem(key, JSON.stringify(ids))
  return ids
}

export async function cancelAppointmentReminders(
  appointmentId: string
): Promise<void> {
  const ids = await getScheduledNotificationIds(appointmentId)
  for (const id of ids) {
    await Notifications.cancelScheduledNotificationAsync(id)
  }
  const key = getStorageKey(appointmentId)
  await AsyncStorage.removeItem(key)
}
