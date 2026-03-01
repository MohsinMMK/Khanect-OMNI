import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { mobilePatientTrpcClient } from './trpc/client';

let registeredToken: string | null = null;

type RegisterPayload = {
  token: string;
  platform: 'ios' | 'android' | 'web';
  device_info?: Record<string, string>;
};

async function postWithAuth(path: string, _accessToken: string, body: Record<string, unknown>) {
  if (path === '/push/register') {
    await mobilePatientTrpcClient.mobile.push.register.mutate(body as RegisterPayload);
    return;
  }

  if (path === '/push/unregister') {
    await mobilePatientTrpcClient.mobile.push.unregister.mutate(body as { token: string });
    return;
  }

  throw new Error(`Unsupported push path: ${path}`);
}

function getProjectId(): string | undefined {
  const easProjectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (easProjectId) return easProjectId;
  return Constants.easConfig?.projectId;
}

function resolvePlatform(): RegisterPayload['platform'] | null {
  if (Platform.OS === 'ios') return 'ios';
  if (Platform.OS === 'android') return 'android';
  if (Platform.OS === 'web') return 'web';
  return null;
}

export async function registerDevicePushToken(accessToken: string): Promise<string | null> {
  const platform = resolvePlatform();
  if (!platform || platform === 'web') return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (finalStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  const pushToken = await Notifications.getExpoPushTokenAsync({
    projectId: getProjectId(),
  });
  const token = pushToken.data;
  if (!token) return null;

  if (registeredToken === token) {
    return token;
  }

  const payload: RegisterPayload = {
    token,
    platform,
    device_info: {
      device_name: Constants.deviceName ?? 'unknown',
      app_version: Constants.expoConfig?.version ?? 'unknown',
      app_ownership: Constants.appOwnership ?? 'unknown',
    },
  };

  await postWithAuth('/push/register', accessToken, payload);
  registeredToken = token;
  return token;
}

export async function unregisterDevicePushToken(accessToken: string): Promise<void> {
  if (!registeredToken) return;

  try {
    await postWithAuth('/push/unregister', accessToken, { token: registeredToken });
  } finally {
    registeredToken = null;
  }
}
