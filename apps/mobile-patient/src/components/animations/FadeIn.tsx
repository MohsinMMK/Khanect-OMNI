import { useEffect } from 'react';
import { View, type ViewProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

const AnimatedView = Animated.createAnimatedComponent(View);

interface FadeInProps extends ViewProps {
  delay?: number;
  duration?: number;
  translateY?: number;
  children: React.ReactNode;
}

export function FadeIn({
  delay = 0,
  duration = 400,
  translateY = 20,
  children,
  style,
  ...props
}: FadeInProps) {
  const opacity = useSharedValue(0);
  const translate = useSharedValue(translateY);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration, easing: Easing.out(Easing.cubic) })
    );
    translate.value = withDelay(
      delay,
      withTiming(0, { duration, easing: Easing.out(Easing.cubic) })
    );
  }, [delay, duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translate.value }],
  }));

  return (
    <AnimatedView style={[style, animatedStyle]} {...props}>
      {children}
    </AnimatedView>
  );
}
