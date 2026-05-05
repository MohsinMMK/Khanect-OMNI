import { View, Text } from 'react-native';
import { WifiSlash } from 'phosphor-react-native';
import { FadeIn } from '../animations';
import { colors } from '../../constants/colors';

export function OfflineBanner() {
  return (
    <FadeIn delay={0} translateY={-10}>
      <View className="flex-row items-center justify-center gap-2 bg-warning-soft dark:bg-warning-dark-soft px-4 py-2.5"
        accessibilityRole="alert"
        accessibilityLabel="You are offline. Some features may be unavailable."
      >
        <WifiSlash size={16} color={colors.warning} />
        <Text className="text-label-sm text-warning font-inter"
          accessibilityLiveRegion="polite"
        >
          You are offline. Some features may be unavailable.
        </Text>
      </View>
    </FadeIn>
  );
}
