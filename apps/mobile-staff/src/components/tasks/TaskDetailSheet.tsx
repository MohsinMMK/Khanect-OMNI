import React from 'react';
import { View, Text, Modal, TouchableOpacity, Pressable } from 'react-native';
import type { Task } from '@khanect/data-layer';

type TaskStatus = Task['status'];

const priorityBadgeColors: Record<Task['priority'], { bg: string; text: string }> = {
  low: { bg: 'bg-green-100', text: 'text-green-700' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700' },
  urgent: { bg: 'bg-red-100', text: 'text-red-700' },
};

export interface TaskDetailSheetProps {
  task: Task | null;
  visible: boolean;
  onClose: () => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleString();
}

/**
 * Task detail bottom sheet with full information and status action buttons.
 *
 * Modal with slide animation. Closes on backdrop tap or Close button.
 */
export function TaskDetailSheet({ task, visible, onClose, onStatusChange }: TaskDetailSheetProps) {
  if (!task) return null;

  const handleStatusChange = (status: TaskStatus) => {
    onStatusChange(task.id, status);
    onClose();
  };

  const priority = priorityBadgeColors[task.priority];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <Pressable className="flex-1 bg-black/40" onPress={onClose} accessibilityRole="button" accessibilityLabel="Close task detail">
        <View className="flex-1 justify-end">
          <Pressable className="bg-white rounded-t-3xl p-6 pb-10" onPress={(e) => e.stopPropagation()}>
            {/* Drag handle */}
            <View className="w-12 h-1 bg-gray-300 rounded-full self-center mb-6" />

            {/* Header */}
            <View className="flex-row justify-between items-start mb-4">
              <Text className="text-xl font-bold text-gray-900 flex-1 mr-3" numberOfLines={2}>
                {task.title}
              </Text>
              <View className={`px-2.5 py-1 rounded-lg ${priority.bg}`}>
                <Text className={`text-xs font-semibold uppercase ${priority.text}`}>
                  {task.priority}
                </Text>
              </View>
            </View>

            {task.description && (
              <Text className="text-gray-600 text-base mb-4">{task.description}</Text>
            )}

            {/* Metadata */}
            <View className="gap-2.5 mb-6">
              <View className="flex-row justify-between">
                <Text className="text-gray-500 text-sm">Due</Text>
                <Text className="text-gray-900 text-sm font-medium">{formatDateTime(task.due_at)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-500 text-sm">Assigned to</Text>
                <Text className="text-gray-900 text-sm font-medium">{task.assigned_to}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-500 text-sm">Created</Text>
                <Text className="text-gray-900 text-sm font-medium">{formatDateTime(task.created_at)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-500 text-sm">Status</Text>
                <Text className="text-gray-900 text-sm font-medium capitalize">{task.status.replace('_', ' ')}</Text>
              </View>
            </View>

            {/* Action buttons */}
            <View className="gap-3">
              {task.status === 'pending' && (
                <TouchableOpacity
                  onPress={() => handleStatusChange('in_progress')}
                  className="bg-primary py-3.5 rounded-xl items-center"
                  accessibilityRole="button"
                  accessibilityLabel="Mark In Progress"
                >
                  <Text className="text-white font-semibold text-base">Mark In Progress</Text>
                </TouchableOpacity>
              )}
              {task.status === 'in_progress' && (
                <TouchableOpacity
                  onPress={() => handleStatusChange('completed')}
                  className="bg-blue-600 py-3.5 rounded-xl items-center"
                  accessibilityRole="button"
                  accessibilityLabel="Mark Completed"
                >
                  <Text className="text-white font-semibold text-base">Mark Completed</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={onClose}
                className="bg-gray-100 py-3.5 rounded-xl items-center"
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Text className="text-gray-700 font-semibold text-base">Close</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </View>
      </Pressable>
    </Modal>
  );
}
