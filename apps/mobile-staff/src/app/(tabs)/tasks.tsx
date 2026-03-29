import { View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense, useCallback, useState } from 'react';
import { useTasksListQuery } from '@khanect/data-layer';
import type { Task } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';
import { updateTaskStatus } from '../../lib/api';
import { ScanFAB } from '../../components/ScanFAB';

const runtime = createMobileStaffRuntime();

const priorityColors = {
  urgent: { bg: 'bg-red-100', text: 'text-red-700' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  low: { bg: 'bg-gray-100', text: 'text-gray-700' },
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

type FilterValue = 'all' | 'pending' | 'in_progress';

interface TasksContentProps {
  filter: FilterValue;
}

function TasksContent({ filter }: TasksContentProps) {
  const input = filter === 'all' ? undefined : { status: filter as Task['status'] };
  const { data, refetch } = useTasksListQuery(runtime, input);

  const tasks = data.data;

  const onRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const handleStatusUpdate = useCallback(async (taskId: string, newStatus: 'in_progress' | 'completed') => {
    try {
      await updateTaskStatus(taskId, newStatus);
      await refetch();
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  }, [refetch]);

  const keyExtractor = useCallback((item: Task) => item.id, []);

  const renderTask = useCallback(({ item: task }: { item: Task }) => {
    const priority = priorityColors[task.priority];
    return (
      <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
        <View className="flex-row justify-between items-start mb-2">
          <Text className="text-gray-900 font-semibold flex-1" numberOfLines={1}>
            {task.title}
          </Text>
          <View className={`${priority.bg} px-2 py-1 rounded ml-2`}>
            <Text className={`${priority.text} text-xs font-medium uppercase`}>
              {task.priority}
            </Text>
          </View>
        </View>
        {task.description && (
          <Text className="text-gray-600 text-sm mb-2" numberOfLines={2}>
            {task.description}
          </Text>
        )}
        <View className="flex-row justify-between items-center">
          <Text className="text-gray-500 text-sm">
            Due: {formatDueTime(task.due_at)}
          </Text>
          <View className="flex-row gap-2">
            {task.status === 'pending' && (
              <TouchableOpacity
                onPress={() => handleStatusUpdate(task.id, 'in_progress')}
                className="bg-primary-600 px-3 py-1.5 rounded-lg"
              >
                <Text className="text-white text-sm font-medium">Start</Text>
              </TouchableOpacity>
            )}
            {task.status === 'in_progress' && (
              <TouchableOpacity
                onPress={() => handleStatusUpdate(task.id, 'completed')}
                className="bg-green-600 px-3 py-1.5 rounded-lg"
              >
                <Text className="text-white text-sm font-medium">Complete</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }, [handleStatusUpdate]);

  return (
    <FlatList
      data={tasks}
      keyExtractor={keyExtractor}
      renderItem={renderTask}
      contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={onRefresh} />}
      ListEmptyComponent={
        <View className="items-center py-8">
          <Text className="text-gray-500">No tasks found</Text>
        </View>
      }
    />
  );
}

export default function TasksScreen() {
  const [filter, setFilter] = useState<FilterValue>('all');

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="px-6 pt-4 pb-2">
          <Text className="text-2xl font-bold text-gray-900">Tasks</Text>
          <Text className="text-gray-600 mb-4">Your assigned tasks</Text>

          <View className="flex-row gap-2 mb-4">
            {(['all', 'pending', 'in_progress'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                className={`px-4 py-2 rounded-full ${filter === f ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}
              >
                <Text className={filter === f ? 'text-white font-medium' : 'text-gray-700'}>
                  {f === 'all' ? 'All Active' : f === 'pending' ? 'Pending' : 'In Progress'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Suspense
          fallback={
            <View className="flex-1 items-center justify-center">
              <Text className="text-gray-500">Loading...</Text>
            </View>
          }
        >
          <TasksContent filter={filter} />
        </Suspense>
      </SafeAreaView>
      <ScanFAB />
    </View>
  );
}
