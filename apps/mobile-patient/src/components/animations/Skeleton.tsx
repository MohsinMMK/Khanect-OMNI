import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps {
  width?: number;
  height?: number;
  borderRadius?: number;
  className?: string;
}

export function Skeleton({
  width = 200,
  height = 16,
  borderRadius = 8,
  className,
}: SkeletonProps) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + shimmer.value * 0.3,
  }));

  return (
    <Animated.View
      style={[{ width, height, borderRadius }, animatedStyle]}
      className={cn('bg-border dark:bg-border-dark', className)}
    />
  );
}

export function SkeletonCard() {
  return (
    <View className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark p-card-padding gap-3">
      <View className="flex-row items-center gap-3">
        <Skeleton width={48} height={48} borderRadius={12} />
        <View className="flex-1 gap-2">
          <Skeleton width={140} height={16} />
          <Skeleton width={80} height={12} />
        </View>
      </View>
      <Skeleton width={280} height={12} />
      <Skeleton width={180} height={12} />
    </View>
  );
}
