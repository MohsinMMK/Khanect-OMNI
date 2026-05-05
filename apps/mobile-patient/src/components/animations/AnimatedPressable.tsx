import { useCallback } from 'react';
import { Pressable, type PressableProps, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

const AnimatedPressableView = Animated.createAnimatedComponent(Pressable);

interface AnimatedPressableProps extends PressableProps {
  scale?: number;
  haptic?: boolean;
  hapticStyle?: Haptics.ImpactFeedbackStyle | 'light' | 'medium' | 'heavy';
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
}

export function AnimatedPressable({
  scale = 0.96,
  haptic = true,
  hapticStyle = Haptics.ImpactFeedbackStyle.Light,
  onPressIn,
  onPressOut,
  children,
  style,
  ...props
}: AnimatedPressableProps) {
  const pressed = useSharedValue(false);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: withSpring(pressed.value ? scale : 1, {
          damping: 15,
          stiffness: 400,
        }),
      },
    ],
  }));

  const resolveHapticStyle = useCallback((style: AnimatedPressableProps['hapticStyle']): Haptics.ImpactFeedbackStyle => {
    if (typeof style === 'string') {
      switch (style) {
        case 'light': return Haptics.ImpactFeedbackStyle.Light;
        case 'medium': return Haptics.ImpactFeedbackStyle.Medium;
        case 'heavy': return Haptics.ImpactFeedbackStyle.Heavy;
        default: return Haptics.ImpactFeedbackStyle.Light;
      }
    }
    return style ?? Haptics.ImpactFeedbackStyle.Light;
  }, []);

  const handlePressIn = useCallback(
    (event: Parameters<NonNullable<PressableProps['onPressIn']>>[0]) => {
      pressed.value = true;
      if (haptic) {
        runOnJS(Haptics.impactAsync)(resolveHapticStyle(hapticStyle));
      }
      onPressIn?.(event);
    },
    [pressed, haptic, hapticStyle, onPressIn, resolveHapticStyle]
  );

  const handlePressOut = useCallback(
    (event: Parameters<NonNullable<PressableProps['onPressOut']>>[0]) => {
      pressed.value = false;
      onPressOut?.(event);
    },
    [pressed, onPressOut]
  );

  return (
    <AnimatedPressableView
      style={[style, animatedStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      {children}
    </AnimatedPressableView>
  );
}
