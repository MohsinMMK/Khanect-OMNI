import { useRef } from 'react';
import { View, ScrollView, type ScrollViewProps } from 'react-native';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

interface ParallaxScrollViewProps extends ScrollViewProps {
  parallaxHeaderHeight?: number;
  parallaxHeader: React.ReactNode;
  children: React.ReactNode;
  stickyHeader?: React.ReactNode;
}

export function ParallaxScrollView({
  parallaxHeaderHeight = 200,
  parallaxHeader,
  children,
  stickyHeader,
  ...props
}: ParallaxScrollViewProps) {
  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          scrollY.value,
          [-parallaxHeaderHeight, 0, parallaxHeaderHeight],
          [-parallaxHeaderHeight / 2, 0, parallaxHeaderHeight * 0.5],
          Extrapolation.CLAMP
        ),
      },
      {
        scale: interpolate(
          scrollY.value,
          [-parallaxHeaderHeight, 0, parallaxHeaderHeight],
          [1.5, 1, 1],
          Extrapolation.CLAMP
        ),
      },
    ],
    opacity: interpolate(
      scrollY.value,
      [0, parallaxHeaderHeight * 0.8],
      [1, 0],
      Extrapolation.CLAMP
    ),
  }));

  return (
    <View className="flex-1">
      <AnimatedScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        {...props}
      >
        <View style={{ height: parallaxHeaderHeight }} className="overflow-hidden">
          <Animated.View
            style={[{ height: parallaxHeaderHeight }, headerAnimatedStyle]}
            className="absolute inset-0"
          >
            {parallaxHeader}
          </Animated.View>
        </View>
        {stickyHeader && (
          <View className="sticky top-0 z-10">{stickyHeader}</View>
        )}
        {children}
      </AnimatedScrollView>
    </View>
  );
}
