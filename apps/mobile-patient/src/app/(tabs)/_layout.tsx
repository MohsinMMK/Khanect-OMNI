import { Stack } from 'expo-router';
import { View } from 'react-native';
import { FloatingDock } from '../../components/ui/FloatingDock';

/**
 * Patient tab shell with a custom floating pill dock.
 *
 * Uses Stack for screen transitions + FloatingDock overlay for navigation.
 * This gives us the exact pill-shaped dock from the design reference:
 * - Active tab: black filled pill with icon + label
 * - Inactive tabs: gray icons only
 * - Separate search pill on the right
 */

export default function TabLayout() {
  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="appointments" />
        <Stack.Screen name="records" />
        <Stack.Screen name="care" />
        <Stack.Screen name="profile" />
      </Stack>
      <FloatingDock />
    </View>
  );
}
