import { View, Text, TouchableOpacity } from 'react-native';
import type { Task, TaskStatus } from '@khanect/data-layer';

const priorityBorderColors: Record<Task['priority'], string> = {
  low: 'border-green-500',
  medium: 'border-yellow-500',
  high: 'border-orange-500',
  urgent: 'border-red-500',
};

const priorityBgColors: Record<Task['priority'], string> = {
  low: 'bg-green-50',
  medium: 'bg-yellow-50',
  high: 'bg-orange-50',
  urgent: 'bg-red-50',
};

const priorityTextColors: Record<Task['priority'], string> = {
  low: 'text-green-700',
  medium: 'text-yellow-700',
  high: 'text-orange-700',
  urgent: 'text-red-700',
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

function getNextStatus(current: Task['status']): TaskStatus | null {
  if (current === 'pending') return 'in_progress';
  if (current === 'in_progress') return 'completed';
  return null;
}

function getActionLabel(current: Task['status']): string | null {
  if (current === 'pending') return 'Start';
  if (current === 'in_progress') return 'Complete';
  return null;
}

export interface TaskCardProps {
  task: Task;
  onPress?: (task: Task) => void;
  onStatusChange?: (taskId: string, status: TaskStatus) => void;
}

export function TaskCard({ task, onPress, onStatusChange }: TaskCardProps) {
  const borderColor = priorityBorderColors[task.priority];
  const nextStatus = getNextStatus(task.status);
  const actionLabel = getActionLabel(task.status);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress?.(task)}
      accessibilityRole="button"
      accessibilityLabel={`${task.title}, ${task.priority} priority`}
    >
      <View className={`bg-white rounded-xl border border-gray-200 border-l-4 ${borderColor} p-3 mb-2 shadow-sm`}>
        <View className="flex-row justify-between items-start mb-1.5">
          <Text className="text-gray-900 font-semibold flex-1 text-sm" numberOfLines={1}>
            {task.title}
          </Text>
          <View className={`${priorityBgColors[task.priority]} px-2 py-0.5 rounded ml-2`}>
            <Text className={`${priorityTextColors[task.priority]} text-xs font-medium uppercase`}>
              {task.priority}
            </Text>
          </View>
        </View>

        {task.description && (
          <Text className="text-gray-600 text-xs mb-2" numberOfLines={2}>
            {task.description}
          </Text>
        )}

        <View className="flex-row justify-between items-center">
          <Text className="text-gray-500 text-xs">
            Due: {formatDueTime(task.due_at)}
          </Text>

          {actionLabel && nextStatus && onStatusChange && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onStatusChange(task.id, nextStatus);
              }}
              className={`px-3 py-1 rounded-lg ${task.status === 'pending' ? 'bg-primary' : 'bg-success'}`}
              accessibilityRole="button"
              accessibilityLabel={actionLabel}
            >
              <Text className="text-white text-xs font-medium">{actionLabel}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
