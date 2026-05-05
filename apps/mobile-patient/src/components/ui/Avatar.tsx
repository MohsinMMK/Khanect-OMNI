import { useState } from 'react';
import { View, Image, type ImageProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { User } from 'phosphor-react-native';
import { colors } from '../../constants/colors';

const AnimatedImage = Animated.createAnimatedComponent(Image);

interface AvatarProps extends Omit<ImageProps, 'source'> {
  source: string;
  size?: number;
  fallbackIcon?: React.ReactNode;
  borderRadius?: number;
}

export function Avatar({
  source,
  size = 56,
  fallbackIcon,
  borderRadius = 12,
  ...props
}: AvatarProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const opacity = useSharedValue(0);

  const handleLoad = () => {
    setLoaded(true);
    opacity.value = withTiming(1, { duration: 300 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const showFallback = error || !source;

  return (
    <View
      style={{ width: size, height: size, borderRadius }}
      className="bg-surface-muted dark:bg-surface-dark-muted items-center justify-center overflow-hidden"
    >
      {showFallback ? (
        fallbackIcon ?? <User size={size * 0.4} color={colors.iconMuted} />
      ) : (
        <>
          {!loaded && (
            <View className="absolute inset-0 bg-border dark:bg-border-dark animate-pulse" />
          )}
          <AnimatedImage
            source={{ uri: source }}
            style={[{ width: size, height: size }, animatedStyle]}
            onLoad={handleLoad}
            onError={() => setError(true)}
            {...props}
          />
        </>
      )}
    </View>
  );
}
