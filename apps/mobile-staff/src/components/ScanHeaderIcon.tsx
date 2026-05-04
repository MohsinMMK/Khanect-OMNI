import { colors } from '../constants/colors';
import { Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { QrCode } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';

/**
 * Header-right scan icon for screens that don't show the FAB.
 *
 * Shown on Schedule, Alerts, and Profile screens.
 * Uses Phosphor QrCode icon (regular weight, 20px).
 * 44px touch target (accessibility minimum).
 */
export function ScanHeaderIcon() {
  const router = useRouter();

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/scan');
  };

  return (
    <Pressable
      onPress={handlePress}
      style={styles.container}
      accessibilityLabel="Scan Patient"
      accessibilityRole="button"
      hitSlop={8}
    >
      <QrCode color={colors.primary} size={20} weight="regular" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
