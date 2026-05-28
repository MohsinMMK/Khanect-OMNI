import { colors } from '../constants/colors';
import '../global.css';
import { Redirect, Stack, usePathname, useRouter } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useCallback, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { ErrorBoundary } from '../components/error/ErrorBoundary';
import { SafeAreaErrorFallback } from '../components/error/SafeAreaErrorFallback';
import { setupGlobalErrorHandler } from '../lib/error/global-handler';
import * as Linking from 'expo-linking';
import { useAuthStore } from '../stores/authStore';
import { startStaffSyncWorker, stopStaffSyncWorker } from '../lib/sync/worker';
import { resolveStaffAuthRedirect } from '../lib/auth/route-guard';
import { QueryProvider } from '../components/providers/QueryProvider';
import { parseDeepLink, getStaffRoute } from '@khanect/shared/navigation';
import { setupSupabaseAutoRefresh } from '../lib/supabase';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, session, initializeAuth } = useAuthStore();
  const [errorBoundaryKey, setErrorBoundaryKey] = useState(0);

  useEffect(() => {
    initializeAuth();
  }, []);

  useEffect(() => setupSupabaseAutoRefresh(), []);

  useEffect(() => {
    setupGlobalErrorHandler();
  }, []);

  // Register push token when authenticated (mirrors patient app pattern)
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
      stopStaffSyncWorker();
      return;
    }

    const stop = startStaffSyncWorker();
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

      // Only handle links targeting the staff app
      if (result.data.app !== 'staff') return;

      try {
        const path = getStaffRoute(
          result.data.route as Parameters<typeof getStaffRoute>[0],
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
        // Check if a notification was tapped while the app was killed (cold start)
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
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const redirectPath = resolveStaffAuthRedirect({
    isAuthenticated,
    isLoading,
    pathname,
  });

  if (redirectPath) {
    return <Redirect href={redirectPath} />;
  }

  return (
    <QueryProvider>
      <SafeAreaProvider>
        <StatusBar style="auto" />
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
          <Stack screenOptions={{ headerShown: false }}>
            {/* Tab shell — default stack push transition */}
            <Stack.Screen name="(tabs)" />

            {/* Modal screens (D-13): slide from bottom, all platforms */}
            <Stack.Screen
              name="scan"
              options={{
                presentation: 'modal',
              }}
            />

            {/* Detail screens — default stack push (slide from right) */}
            <Stack.Screen name="patient/[id]" />
            <Stack.Screen name="patient/[id]_vitals" />
            <Stack.Screen name="patient/[id]_icu-vitals" />
            <Stack.Screen name="patient/[id]_note" />

            {/* Claims / Billing screens */}
            <Stack.Screen name="claims/upload" />

            {/* Auth screen — no gesture back */}
            <Stack.Screen name="login" options={{ gestureEnabled: false }} />
          </Stack>
        </ErrorBoundary>
      </SafeAreaProvider>
    </QueryProvider>
  );
}
