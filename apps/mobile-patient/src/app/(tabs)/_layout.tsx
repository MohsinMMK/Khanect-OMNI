import { Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import * as Haptics from 'expo-haptics';
import { colors } from '../../constants/colors';
import { FloatingDock } from '../../components/ui/FloatingDock';
import { useNotifications } from '../../hooks/useNotifications';

/**
 * Patient app tab shell.
 *
 * Hybrid dock strategy:
 * - iOS: NativeTabs so iOS 26 can render native Liquid Glass automatically.
 * - Android/web: custom floating pill dock for the exact premium reference style.
 */
export default function TabLayout() {
  const { unreadCount } = useNotifications();

  if (Platform.OS !== 'ios') {
    return (
      <View className="flex-1 bg-background dark:bg-background-dark">
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="appointments" />
          <Stack.Screen name="records" />
          <Stack.Screen name="care" />
          <Stack.Screen name="profile" />
        </Stack>
        <FloatingDock badgeCounts={{ profile: unreadCount }} />
      </View>
    );
  }

  return (
    <NativeTabs
      tintColor={colors.primary}
      iconColor={{ default: colors.iconMuted, selected: colors.primary }}
      labelStyle={{
        default: { fontFamily: 'Inter', fontSize: 12, fontWeight: '600' },
        selected: { fontFamily: 'Inter', fontSize: 12, fontWeight: '700' },
      }}
      blurEffect="systemChromeMaterial"
      indicatorColor={colors.primary}
      rippleColor={colors.surfacePressed}
      disableTransparentOnScrollEdge
      minimizeBehavior="automatic"
      labelVisibilityMode="selected"
      screenListeners={{
        tabPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="appointments">
        <NativeTabs.Trigger.Icon sf={{ default: 'calendar', selected: 'calendar' }} md="calendar_today" />
        <NativeTabs.Trigger.Label>Appointments</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="records">
        <NativeTabs.Trigger.Icon sf={{ default: 'folder', selected: 'folder.fill' }} md="folder" />
        <NativeTabs.Trigger.Label>Records</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="care">
        <NativeTabs.Trigger.Icon sf={{ default: 'heart', selected: 'heart.fill' }} md="favorite" />
        <NativeTabs.Trigger.Label>Care</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        {unreadCount > 0 ? (
          <NativeTabs.Trigger.Badge>{String(unreadCount)}</NativeTabs.Trigger.Badge>
        ) : null}
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
