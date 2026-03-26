import '../global.css';
import { Redirect, Slot, usePathname } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { startStaffSyncWorker, stopStaffSyncWorker } from '../lib/sync/worker';
import { resolveStaffAuthRedirect } from '../lib/auth/route-guard';
import { QueryProvider } from '../components/providers/QueryProvider';

export default function RootLayout() {
  const pathname = usePathname();
  const { isAuthenticated, isLoading, initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, []);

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

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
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
        <Slot />
      </SafeAreaProvider>
    </QueryProvider>
  );
}
