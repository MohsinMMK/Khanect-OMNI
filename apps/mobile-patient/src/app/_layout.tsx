import { colors } from '../constants/colors';
import '../global.css';
import { Stack, useRouter, usePathname } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '../components/error/ErrorBoundary';
import { SafeAreaErrorFallback } from '../components/error/SafeAreaErrorFallback';
import { setupGlobalErrorHandler } from '../lib/error/global-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useCallback, useState } from 'react';
import { QueryProvider } from '../components/providers/QueryProvider';
import { ToastProvider } from '../components/feedback/Toast';
import { OfflineBanner } from '../components/feedback/OfflineBanner';
import { useAuthStore } from '../stores/authStore';
import { ActivityIndicator, Platform, View } from 'react-native';
import * as Linking from 'expo-linking';
import { startPatientSyncWorker, stopPatientSyncWorker } from '../lib/sync/worker';
import { VoiceProvider } from '../contexts/VoiceContext';
import { useVoiceRoom } from '../hooks/useVoiceRoom';
import { voiceAnalytics } from '../lib/analytics/voice';
import { parseDeepLink, getPatientRoute } from '@khanect/shared/navigation';
import { setupSupabaseAutoRefresh } from '../lib/supabase';
import { resolvePatientAuthRedirect } from '../lib/auth/route-guard';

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
  const [errorBoundaryKey, setErrorBoundaryKey] = useState(0);

  useEffect(() => { initializeAuth(); }, []);

  useEffect(() => setupSupabaseAutoRefresh(), []);

  // Initialize LiveKit on app startup
  useEffect(() => {
    initializeLiveKit();
  }, []);

  useEffect(() => {
    setupGlobalErrorHandler();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const redirect = resolvePatientAuthRedirect(pathname, isAuthenticated);
    if (redirect) router.replace(redirect);
  }, [isAuthenticated, isLoading, pathname, router]);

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

      const appointmentsMatch = url.match(/^khanect:\/\/appointments\/(.+)$/);
      if (appointmentsMatch) {
        const id = appointmentsMatch[1];
        router.replace(`/appointments/${id}`);
        return;
      }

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
      <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark">
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryProvider>
        <SafeAreaProvider>
          <BottomSheetModalProvider>
            <ToastProvider>
              <StatusBar style="auto" />
              <VoiceProviderWrapper>
              <ErrorBoundary
                key={errorBoundaryKey}
                fallback={
                  <SafeAreaErrorFallback
                    onReset={() => setErrorBoundaryKey(k => k + 1)}
                  />
                }
                onError={(error, errorInfo) => {
                  if (__DEV__) {
                    console.error('ErrorBoundary:', error, errorInfo);
                  }
                }}
              >
                <OfflineBanner />
                <Stack screenOptions={{ headerShown: false }}>
            {/* Tab shell — default stack push transition */}
            <Stack.Screen name="(tabs)" />

            {/* Modal screens (D-13): slide from bottom, all platforms */}
            <Stack.Screen
              name="voice-call"
              options={{
                presentation: 'modal',
                gestureEnabled: false, // D-14: disable swipe-dismiss on active voice
              }}
            />
            <Stack.Screen
              name="booking"
              options={{
                presentation: 'modal',
                gestureEnabled: false, // D-14: disable swipe-dismiss during booking form
              }}
            />
            <Stack.Screen
              name="emergency"
              options={{
                presentation: 'modal',
              }}
            />

            {/* Auth screens — default stack push, no gesture back */}
            <Stack.Screen name="login" options={{ gestureEnabled: false }} />
            <Stack.Screen name="signup" options={{ gestureEnabled: false }} />
            <Stack.Screen name="forgot-password" options={{ gestureEnabled: false }} />
            <Stack.Screen name="reset-password" options={{ gestureEnabled: false }} />

            {/* Booking flow screens */}
            <Stack.Screen name="find-care" />
            <Stack.Screen name="find-doctor" />
            <Stack.Screen name="doctor-profile" />

            {/* Booking modal screens */}
            <Stack.Screen
              name="booking/slots"
              options={{
                presentation: 'modal',
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="booking/confirm"
              options={{
                presentation: 'modal',
                gestureEnabled: false,
              }}
            />
            <Stack.Screen
              name="booking/reschedule"
              options={{
                presentation: 'modal',
                gestureEnabled: false,
              }}
            />

            {/* Appointment detail — default stack push */}
            <Stack.Screen name="appointments/[id]" />

            {/* Detail/utility screens — default stack push (slide from right) */}
            <Stack.Screen name="billing" />
            <Stack.Screen name="compliance" />

                </Stack>
              </ErrorBoundary>
            </VoiceProviderWrapper>
            </ToastProvider>
          </BottomSheetModalProvider>
        </SafeAreaProvider>
      </QueryProvider>
    </GestureHandlerRootView>
  );
}
