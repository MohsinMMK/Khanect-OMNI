import '../global.css';
import { Slot, usePathname, useRouter } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { startStaffSyncWorker, stopStaffSyncWorker } from '../lib/sync/worker';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, initializeAuth } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const publicRoutes = ['/login'];
    if (!isAuthenticated && !publicRoutes.includes(pathname)) {
      router.replace('/login');
      return;
    }

    if (isAuthenticated && publicRoutes.includes(pathname)) {
      router.replace('/');
    }
  }, [isAuthenticated, isLoading, pathname]);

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

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Slot />
    </SafeAreaProvider>
  );
}
