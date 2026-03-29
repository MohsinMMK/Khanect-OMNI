/**
 * Push notification helpers for the staff app.
 *
 * Mirrors the patient app's push module structure, using the same
 * `data.link` contract for notification-tap deep linking (D-10).
 *
 * Registration talks to the staff tRPC client while the notification
 * response listener is wired from the root layout.
 */

import type {
  MobilePushRegisterInput,
  MobilePushUnregisterInput,
} from '@khanect/api-client';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';

import { mobileStaffTrpcClient } from './trpc/client';

// ---------------------------------------------------------------------------
// Permission helper (inline — staff app has no pushPermissions module yet)
// ---------------------------------------------------------------------------

type NotificationPermissionStatusLike = {
  status?: 'granted' | 'undetermined' | 'denied' | string;
  ios?: {
    status?: number | null;
  } | null;
};

const IOS_PROVISIONAL_AUTHORIZATION_STATUS = 3;

function hasGrantedNotificationPermission(
  permissionStatus: NotificationPermissionStatusLike,
): boolean {
  return (
    permissionStatus.status === 'granted' ||
    permissionStatus.ios?.status === IOS_PROVISIONAL_AUTHORIZATION_STATUS
  );
}

// ---------------------------------------------------------------------------
// Token registration
// ---------------------------------------------------------------------------

let registeredToken: string | null = null;

function getProjectId(): string | undefined {
  const easProjectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (easProjectId) return easProjectId;
  return Constants.easConfig?.projectId;
}

function resolvePlatform(): MobilePushRegisterInput['platform'] | null {
  if (Platform.OS === 'ios') return 'ios';
  if (Platform.OS === 'android') return 'android';
  if (Platform.OS === 'web') return 'web';
  return null;
}

export async function registerDevicePushToken(
  accessToken: string,
): Promise<string | null> {
  const platform = resolvePlatform();
  if (!platform || platform === 'web') return null;

  const existingPermissions = await Notifications.getPermissionsAsync();
  let finalPermissions = existingPermissions;

  if (!hasGrantedNotificationPermission(finalPermissions)) {
    finalPermissions = await Notifications.requestPermissionsAsync();
  }

  if (!hasGrantedNotificationPermission(finalPermissions)) return null;

  const pushToken = await Notifications.getExpoPushTokenAsync({
    projectId: getProjectId(),
  });
  const token = pushToken.data;
  if (!token) return null;

  if (registeredToken === token) {
    return token;
  }

  const payload: MobilePushRegisterInput = {
    token,
    platform,
    device_info: {
      device_name: Constants.deviceName ?? 'unknown',
      app_version: Constants.expoConfig?.version ?? 'unknown',
      app_ownership: Constants.appOwnership ?? 'unknown',
    },
  };

  void accessToken;
  await mobileStaffTrpcClient.mobile.push.register.mutate(payload);
  registeredToken = token;
  return token;
}

export async function unregisterDevicePushToken(
  accessToken: string,
): Promise<void> {
  if (!registeredToken) return;

  try {
    void accessToken;
    const payload: MobilePushUnregisterInput = { token: registeredToken };
    await mobileStaffTrpcClient.mobile.push.unregister.mutate(payload);
  } finally {
    registeredToken = null;
  }
}

// ---------------------------------------------------------------------------
// Notification response handling (tap-to-navigate)
// ---------------------------------------------------------------------------

/**
 * Extract the deep link URL from a notification response payload.
 *
 * The push payload contract (D-10) expects `data.link` to contain a
 * `khanect://` deep link. This helper extracts the raw URL string so
 * that the root layout can pass it through the shared `parseDeepLink()`
 * resolver.
 *
 * @returns The `khanect://` URL string, or `null` if no link is present.
 */
export function extractDeepLinkFromNotification(
  response: Notifications.NotificationResponse,
): string | null {
  const data = response.notification.request.content.data;
  if (!data || typeof data !== 'object') return null;

  const link = (data as Record<string, unknown>).link;
  if (typeof link === 'string' && link.length > 0) {
    return link;
  }

  return null;
}
