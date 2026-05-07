import { View, Text } from 'react-native';
import { WifiSlash } from 'phosphor-react-native';
import { FadeIn } from '../animations';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();

  if (!isOffline) return null;

  return (
    <FadeIn delay={0} translateY={-10}>
      <View
        className="h-10 flex-row items-center justify-center gap-2 bg-amber-100 px-4 dark:bg-amber-900"
        accessibilityRole="alert"
        accessibilityLabel="You are offline. Some features may be unavailable."
      >
        <WifiSlash size={16} color="#92400e" />
        <Text
          className="text-sm font-medium text-amber-800 dark:text-amber-200"
          accessibilityLiveRegion="polite"
        >
          You are offline. Some features may be unavailable.
        </Text>
      </View>
    </FadeIn>
  );
}
