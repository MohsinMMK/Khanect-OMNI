import '../global.css';
import { Slot, useRouter, usePathname } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { QueryProvider } from '../components/providers/QueryProvider';
import { useAuthStore } from '../stores/authStore';
import { ActivityIndicator, Platform, View } from 'react-native';
import { startPatientSyncWorker, stopPatientSyncWorker } from '../lib/sync/worker';
import { VoiceProvider } from '../contexts/VoiceContext';
import { useVoiceRoom } from '../hooks/useVoiceRoom';
import { voiceAnalytics } from '../lib/analytics/voice';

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
