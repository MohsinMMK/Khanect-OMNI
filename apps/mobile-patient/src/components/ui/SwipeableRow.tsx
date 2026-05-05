import { useRef, useCallback } from 'react';
import { View, Text, Animated as RNAnimated, PanResponder, type ViewStyle } from 'react-native';
import { AnimatedPressable } from '../animations/AnimatedPressable';
import { cn } from '../../lib/utils';

interface SwipeableRowProps {
  children: React.ReactNode;
  rightActions?: { label: string; color: string; textColor?: string; onPress: () => void }[];
  leftActions?: { label: string; color: string; textColor?: string; onPress: () => void }[];
  style?: ViewStyle;
}

export function SwipeableRow({ children, rightActions, leftActions, style }: SwipeableRowProps) {
  const translateX = useRef(new RNAnimated.Value(0)).current;
  const currentOffset = useRef(0);

  const resetPosition = useCallback(() => {
    RNAnimated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      friction: 8,
    }).start();
    currentOffset.current = 0;
  }, [translateX]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dy) < 30,
      onPanResponderMove: (_, gestureState) => {
        const maxRight = rightActions ? -rightActions.length * 80 : 0;
        const maxLeft = leftActions ? leftActions.length * 80 : 0;
        let newX = currentOffset.current + gestureState.dx;
        newX = Math.max(maxRight, Math.min(maxLeft, newX));
        translateX.setValue(newX);
      },
      onPanResponderRelease: (_, gestureState) => {
        const threshold = 60;
        if (gestureState.dx < -threshold && rightActions) {
          const target = -rightActions.length * 80;
          RNAnimated.spring(translateX, { toValue: target, useNativeDriver: true, friction: 8 }).start();
          currentOffset.current = target;
        } else if (gestureState.dx > threshold && leftActions) {
          const target = leftActions.length * 80;
          RNAnimated.spring(translateX, { toValue: target, useNativeDriver: true, friction: 8 }).start();
          currentOffset.current = target;
        } else {
          resetPosition();
        }
      },
    })
  ).current;

  const actionContainerStyle = { width: Math.max(
    (rightActions?.length ?? 0) * 80,
    (leftActions?.length ?? 0) * 80
  ) };

  return (
    <View className="overflow-hidden" style={style}>
      {/* Background actions */}
      {(rightActions || leftActions) && (
        <View className="absolute inset-0 flex-row justify-between items-center" style={actionContainerStyle}>
          {leftActions && (
            <View className="flex-row h-full">
              {leftActions.map((action, i) => (
                <AnimatedPressable
                  key={i}
                  scale={0.95}
                  onPress={() => { action.onPress(); resetPosition(); }}
                  className="flex-1 items-center justify-center h-full"
                  style={{ backgroundColor: action.color, minWidth: 80 }}
                >
                  <Text className={cn('text-label-sm font-inter font-semibold', action.textColor ?? 'text-white')}>
                    {action.label}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
          )}
          {rightActions && (
            <View className="flex-row h-full" style={{ marginLeft: 'auto' }}>
              {rightActions.map((action, i) => (
                <AnimatedPressable
                  key={i}
                  scale={0.95}
                  onPress={() => { action.onPress(); resetPosition(); }}
                  className="flex-1 items-center justify-center h-full"
                  style={{ backgroundColor: action.color, minWidth: 80 }}
                >
                  <Text className={cn('text-label-sm font-inter font-semibold', action.textColor ?? 'text-white')}>
                    {action.label}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Foreground content */}
      <RNAnimated.View
        style={[{ transform: [{ translateX }] }]}
        {...panResponder.panHandlers}
      >
        {children}
      </RNAnimated.View>
    </View>
  );
}
