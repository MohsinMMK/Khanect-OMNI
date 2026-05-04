import { colors } from '../../constants/colors';
import { useRef, useEffect } from 'react';
import { TouchableOpacity, View, Animated, Platform } from 'react-native';
import { Siren } from 'phosphor-react-native';
import * as Haptics from 'expo-haptics';

interface EmergencyButtonProps {
  size?: number;
  onTrigger: () => void;
  progress: number; // 0-1 for long press animation
  isPressing: boolean;
  onPressIn: () => void;
  onPressOut: () => void;
}

// Progress Ring Component using React Native View
function ProgressRing({ 
  size, 
  progress 
}: { 
  size: number; 
  progress: number;
}) {
  const ringSize = size + 8;
  const borderWidth = 4;
  
  // Calculate opacity based on progress
  const opacity = progress > 0 ? 1 : 0;
  
  // Simulate partial ring using border colors
  // Progress fills the ring clockwise starting from top
  const getBorderColor = (segment: number): string => {
    if (progress >= segment) return 'white';
    return 'transparent';
  };
  
  return (
    <View
      className="absolute rounded-full"
      style={{
        width: ringSize,
        height: ringSize,
        borderWidth,
        borderColor: 'transparent',
        opacity,
        borderTopColor: getBorderColor(0.25),
        borderRightColor: getBorderColor(0.5),
        borderBottomColor: getBorderColor(0.75),
        borderLeftColor: getBorderColor(1.0),
        top: -4,
        left: -4,
        pointerEvents: 'none',
      }}
    />
  );
}

export function EmergencyButton({
  size = 56,
  onTrigger,
  progress,
  isPressing,
  onPressIn,
  onPressOut,
}: EmergencyButtonProps) {
  // Animation scale value
  const scaleAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isPressing ? 0.95 : 1,
      useNativeDriver: true,
      friction: 5,
    }).start();
  }, [isPressing, scaleAnim]);

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPressIn();
  };

  const handlePressOut = () => {
    onPressOut();
  };

  return (
    <TouchableOpacity
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.8}
      accessibilityLabel="Emergency - long press to activate"
      accessibilityRole="button"
      accessibilityHint="Hold for 2 seconds to trigger emergency"
      className="relative items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Progress ring */}
      {isPressing && <ProgressRing size={size} progress={progress} />}
      
      {/* Button background */}
      <Animated.View
        className="rounded-full items-center justify-center"
        style={{
          width: size,
          height: size,
          backgroundColor: colors.destructive, // Emergency red from UI-SPEC (oklch 55% 0.20 25)
          transform: [{ scale: scaleAnim }],
          ...(Platform.OS === 'web'
            ? { boxShadow: '0px 2px 4px rgba(220, 38, 38, 0.3)' }
            : {
                elevation: 4,
                shadowColor: colors.destructive,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
              }),
        }}
      >
        <Siren size={24} color={colors.primaryForeground} weight="fill" />
      </Animated.View>
    </TouchableOpacity>
  );
}
