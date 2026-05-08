import * as Notifications from 'expo-notifications'

export async function setBadgeCount(count: number): Promise<void> {
  await Notifications.setBadgeCountAsync(count)
}

export async function incrementBadgeCount(): Promise<void> {
  const current = await Notifications.getBadgeCountAsync()
  await Notifications.setBadgeCountAsync(current + 1)
}

export async function clearBadgeCount(): Promise<void> {
  await Notifications.setBadgeCountAsync(0)
}
