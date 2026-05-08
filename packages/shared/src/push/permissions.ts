import * as Notifications from 'expo-notifications'

const IOS_PROVISIONAL_AUTHORIZATION_STATUS = 3

export function hasGrantedNotificationPermission(
  permissionStatus: Notifications.NotificationPermissionsStatus,
): boolean {
  return (
    permissionStatus.status === 'granted' ||
    permissionStatus.ios?.status === IOS_PROVISIONAL_AUTHORIZATION_STATUS
  )
}
