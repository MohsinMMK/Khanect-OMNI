import { colors } from '../constants/colors';
import { Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { QrCode } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeInDown,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Floating Action Button for launching the Scan screen.
 *
 * Shown on Rounds and Tasks screens only.
 * 56px diameter, bottom-right position, 16px from edges.
 * Uses Phosphor QrCode icon (bold, white, 24px).
 * Entry animation: FadeInDown 150ms.
 * Press feedback: scale(0.94) + light haptic.
 */
export function ScanFAB() {
  const router = useRouter();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.94, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/scan');
  };

  return (
    <AnimatedPressable
      entering={FadeInDown.duration(150)}
      style={[styles.fab, animatedStyle]}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityLabel="Scan Patient"
      accessibilityRole="button"
    >
      <QrCode color="white" size={24} weight="bold" />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    zIndex: 10,
  },
});
