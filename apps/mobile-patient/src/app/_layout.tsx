import '../global.css';
import { Slot, useRouter, usePathname } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useCallback } from 'react';
import { QueryProvider } from '../components/providers/QueryProvider';
import { useAuthStore } from '../stores/authStore';
import { ActivityIndicator, Platform, View } from 'react-native';
import * as Linking from 'expo-linking';
import { startPatientSyncWorker, stopPatientSyncWorker } from '../lib/sync/worker';
import { VoiceProvider } from '../contexts/VoiceContext';
import { useVoiceRoom } from '../hooks/useVoiceRoom';
import { voiceAnalytics } from '../lib/analytics/voice';
import { parseDeepLink, getPatientRoute } from '@khanect/shared/navigation';

// Initialize LiveKit globals exactly once at app startup.
// @livekit/react-native is native-only (uses requireNativeComponent) so we
// dynamic-import it to avoid crashing the Metro web bundle.
let liveKitInitialized = false;
async function initializeLiveKit(): Promise<void> {
  if (liveKitInitialized || Platform.OS === 'web') {
    return;
  }

  try {
    const { registerGlobals, AudioSession } = await import('@livekit/react-native');
    registerGlobals();
    await AudioSession.startAudioSession();

    liveKitInitialized = true;
    voiceAnalytics.trackEvent('livekit_initialized', { success: true });
  } catch (err) {
    voiceAnalytics.trackEvent('livekit_init_error', {
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    console.error('Failed to initialize LiveKit:', err);
  }
}

function VoiceProviderWrapper({ children }: { children: React.ReactNode }) {
  const {
    connect,
    disconnect,
    reconnect,
    isConnected,
    error,
    isAvailable,
    availability,
    booking,
    transcript,
  } = useVoiceRoom();

  return (
    <VoiceProvider
      connect={connect}
      disconnect={disconnect}
      reconnect={reconnect}
      isConnected={isConnected}
      error={error}
      isAvailable={isAvailable}
      availability={availability}
      booking={booking}
      transcript={transcript}
    >
      {children}
    </VoiceProvider>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, session, initializeAuth } = useAuthStore();

  useEffect(() => { initializeAuth(); }, []);

  // Initialize LiveKit on app startup
  useEffect(() => {
    initializeLiveKit();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const publicRoutes = ['/login', '/signup'];
      if (!isAuthenticated && !publicRoutes.includes(pathname)) router.replace('/login');
      else if (isAuthenticated && publicRoutes.includes(pathname)) router.replace('/');
    }
  }, [isAuthenticated, isLoading, pathname]);

  useEffect(() => {
    if (Platform.OS === 'web' || !isAuthenticated || !session?.access_token) return;

    let cancelled = false;
    void import('../lib/push')
      .then(async ({ registerDevicePushToken }) => {
        if (cancelled) return;
        await registerDevicePushToken(session.access_token);
      })
      .catch(() => {
      // Push registration failures should not block the app shell.
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, session?.access_token]);

  useEffect(() => {
    if (!isAuthenticated) {
      stopPatientSyncWorker();
      return;
    }

    const stop = startPatientSyncWorker();
    return () => {
      stop();
    };
  }, [isAuthenticated]);

  // Deep link handler — resolves khanect:// URLs into validated navigation targets
  const handleDeepLink = useCallback(
    (url: string) => {
      if (!isAuthenticated) return;

      const result = parseDeepLink(url);
      if (!result.success) {
        // Invalid deep link — stay on current screen
        return;
      }

      // Only handle links targeting the patient app
      if (result.data.app !== 'patient') return;

      try {
        const path = getPatientRoute(
          result.data.route as Parameters<typeof getPatientRoute>[0],
          result.data.params,
        );
        router.replace(path);
      } catch {
        // Unknown route — fall back to home
        router.replace('/');
      }
    },
    [isAuthenticated, router],
  );

  // Process the initial URL that launched the app (cold start deep link)
  useEffect(() => {
    if (!isAuthenticated) return;

    void Linking.getInitialURL()
      .then((url) => {
        if (url) handleDeepLink(url);
      })
      .catch(() => {
        // Linking failures should not block the app shell.
      });
  }, [isAuthenticated, handleDeepLink]);

  // Subscribe to incoming deep links while the app is running (warm start)
  useEffect(() => {
    if (!isAuthenticated) return;

    const subscription = Linking.addEventListener('url', (event) => {
      handleDeepLink(event.url);
    });

    return () => {
      subscription.remove();
    };
  }, [isAuthenticated, handleDeepLink]);

  // Listen for push notification taps — extract data.link and navigate (D-10)
  useEffect(() => {
    if (Platform.OS === 'web' || !isAuthenticated) return;

    let subscription: { remove(): void } | null = null;

    void import('expo-notifications')
      .then((Notifications) => {
        // Also check if a notification was tapped while the app was killed (cold start)
        void Notifications.getLastNotificationResponseAsync().then((response) => {
          if (!response) return;
          void import('../lib/push').then(({ extractDeepLinkFromNotification }) => {
            const url = extractDeepLinkFromNotification(response);
            if (url) handleDeepLink(url);
          });
        });

        subscription = Notifications.addNotificationResponseReceivedListener(
          (response) => {
            void import('../lib/push').then(({ extractDeepLinkFromNotification }) => {
              const url = extractDeepLinkFromNotification(response);
              if (url) handleDeepLink(url);
            });
          },
        );
      })
      .catch(() => {
        // Notification listener registration failures should not block the app.
      });

    return () => {
      subscription?.remove();
    };
  }, [isAuthenticated, handleDeepLink]);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <QueryProvider>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <VoiceProviderWrapper>
          <Slot />
        </VoiceProviderWrapper>
      </SafeAreaProvider>
    </QueryProvider>
  );
}
