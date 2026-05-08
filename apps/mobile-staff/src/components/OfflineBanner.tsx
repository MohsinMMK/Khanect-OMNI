import { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { WifiSlash, X } from 'phosphor-react-native';
import { useNetworkStatus } from '../hooks/useNetworkStatus';

export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();
  const [dismissed, setDismissed] = useState(false);

  if (!isOffline || dismissed) return null;

  return (
    <View
      className="h-10 flex-row items-center justify-between bg-amber-100 px-4 dark:bg-amber-900"
      accessibilityRole="alert"
      accessibilityLabel="You are offline. Some features may be unavailable."
    >
      <View className="flex-row items-center gap-2">
        <WifiSlash size={16} color="#92400e" />
        <Text
          className="text-sm font-medium text-amber-800 dark:text-amber-200"
          accessibilityLiveRegion="polite"
        >
          You are offline. Some features may be unavailable.
        </Text>
      </View>
      <TouchableOpacity onPress={() => setDismissed(true)} accessibilityLabel="Dismiss offline banner">
        <X size={16} color="#92400e" />
      </TouchableOpacity>
    </View>
  );
}
