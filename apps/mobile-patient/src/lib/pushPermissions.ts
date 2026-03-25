type NotificationPermissionStatusLike = {
  status?: 'granted' | 'undetermined' | 'denied' | string;
  ios?: {
    status?: number | null;
  } | null;
};

// Expo notifications reports iOS provisional permission with status code 3.
const IOS_PROVISIONAL_AUTHORIZATION_STATUS = 3;

export function hasGrantedNotificationPermission(
  permissionStatus: NotificationPermissionStatusLike,
): boolean {
  return (
    permissionStatus.status === 'granted' ||
    permissionStatus.ios?.status === IOS_PROVISIONAL_AUTHORIZATION_STATUS
  );
}
