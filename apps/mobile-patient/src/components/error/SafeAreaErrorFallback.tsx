import { View, Text, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

interface SafeAreaErrorFallbackProps {
  onReset: () => void
}

export function SafeAreaErrorFallback({ onReset }: SafeAreaErrorFallbackProps) {
  const insets = useSafeAreaInsets()

  return (
    <View
      className="flex-1 items-center justify-center bg-background px-6"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <Text className="text-xl font-semibold text-foreground mb-2">
        Something went wrong
      </Text>
      <Text className="text-sm text-muted-foreground text-center mb-6">
        The app encountered an unexpected error. Please try reloading.
      </Text>
      <Pressable
        onPress={onReset}
        className="bg-primary px-6 py-3 rounded-lg active:opacity-80"
      >
        <Text className="text-primary-foreground font-medium">Reload App</Text>
      </Pressable>
    </View>
  )
}
