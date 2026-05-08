import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, PanResponder } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import type { Task } from '@khanect/data-layer';

type TaskStatus = Task['status'];

const priorityBorderColors: Record<Task['priority'], string> = {
  low: 'border-green-500',
  medium: 'border-yellow-500',
  high: 'border-orange-500',
  urgent: 'border-red-500',
};

function formatDueTime(dueAt?: string | null): string {
  if (!dueAt) return 'No deadline';
  const date = new Date(dueAt);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60000);

  if (diffMins < 0) return `${Math.abs(diffMins)}m ago`;
  if (diffMins < 60) return `${diffMins}m`;
  const diffHours = Math.round(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h`;
  return date.toLocaleDateString();
}

function getInitials(id: string): string {
  return id.charAt(0).toUpperCase();
}

export interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onStatusChange: (status: TaskStatus) => void;
}

/**
 * Task card with priority-colored left border, assignee badge,
 * due time, and swipe gestures for quick status changes.
 *
 * Swipe right > 80px → "Start" (pending → in_progress)
 * Swipe left > 80px → "Complete" (in_progress → completed)
 */
export function TaskCard({ task, onPress, onStatusChange }: TaskCardProps) {
  const translateX = useSharedValue(0);

  const canStart = task.status === 'pending';
  const canComplete = task.status === 'in_progress';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const startOverlayStyle = useAnimatedStyle(() => ({
    opacity: translateX.value > 0 ? Math.min(translateX.value / 80, 1) : 0,
  }));

  const completeOverlayStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < 0 ? Math.min(Math.abs(translateX.value) / 80, 1) : 0,
  }));

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_evt, gestureState) => {
        translateX.value = gestureState.dx;
      },
      onPanResponderRelease: (_evt, gestureState) => {
        if (gestureState.dx > 80 && canStart) {
          translateX.value = withSpring(0);
          runOnJS(onStatusChange)('in_progress');
        } else if (gestureState.dx < -80 && canComplete) {
          translateX.value = withSpring(0);
          runOnJS(onStatusChange)('completed');
        } else {
          translateX.value = withSpring(0);
        }
      },
      onPanResponderTerminate: () => {
        translateX.value = withSpring(0);
      },
    }),
  ).current;

  return (
    <Animated.View style={animatedStyle} className="relative mb-3">
      {/* Start action overlay (swipe right) */}
      {canStart && (
        <Animated.View
          style={[StyleSheet.absoluteFillObject, startOverlayStyle]}
          className="bg-green-500 items-center justify-center"
          pointerEvents="none"
        >
          <Text className="text-white font-bold text-lg">Start</Text>
        </Animated.View>
      )}

      {/* Complete action overlay (swipe left) */}
      {canComplete && (
        <Animated.View
          style={[StyleSheet.absoluteFillObject, completeOverlayStyle]}
          className="bg-blue-500 items-center justify-center"
          pointerEvents="none"
        >
          <Text className="text-white font-bold text-lg">Complete</Text>
        </Animated.View>
      )}

      {/* Card content */}
      <View {...panResponder.panHandlers}>
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.9}
          className={`bg-white p-4 rounded-2xl border border-gray-200 border-l-4 ${priorityBorderColors[task.priority]}`}
          accessibilityRole="button"
          accessibilityLabel={`${task.title}, ${task.priority} priority`}
          testID={`task-item-${task.id}`}
        >
          <View className="flex-row justify-between items-start mb-1">
            <Text className="text-gray-900 font-semibold flex-1" numberOfLines={1}>
              {task.title}
            </Text>
            <View className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center ml-2">
              <Text className="text-gray-600 font-bold text-sm">
                {getInitials(task.assigned_to)}
              </Text>
            </View>
          </View>

          {task.description && (
            <Text className="text-gray-600 text-sm mb-2" numberOfLines={2}>
              {task.description}
            </Text>
          )}

          <Text className="text-gray-500 text-sm">
            {formatDueTime(task.due_at)}
          </Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}
