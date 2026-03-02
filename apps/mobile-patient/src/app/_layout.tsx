import '../global.css';
import { Slot, useRouter, usePathname } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { QueryProvider } from '../components/providers/QueryProvider';
import { useAuthStore } from '../stores/authStore';
import { ActivityIndicator, View } from 'react-native';
import { registerDevicePushToken } from '../lib/push';
import { startPatientSyncWorker, stopPatientSyncWorker } from '../lib/sync/worker';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, session, initializeAuth } = useAuthStore();

  useEffect(() => { initializeAuth(); }, []);

  useEffect(() => {
    if (!isLoading) {
      const publicRoutes = ['/login', '/signup'];
      if (!isAuthenticated && !publicRoutes.includes(pathname)) router.replace('/login');
      else if (isAuthenticated && publicRoutes.includes(pathname)) router.replace('/');
    }
  }, [isAuthenticated, isLoading, pathname]);

  useEffect(() => {
    if (!isAuthenticated || !session?.access_token) return;

    registerDevicePushToken(session.access_token).catch(() => {
      // Push registration failures should not block the app shell.
    });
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
        <Slot />
      </SafeAreaProvider>
    </QueryProvider>
  );
}
