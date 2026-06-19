import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense, useCallback, useState } from 'react';
import { useTasksListQuery } from '@khanect/data-layer';
import type { Task, TaskStatus } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';
import { useUpdateTaskStatusWithOfflineFallback } from '../../lib/hooks/useOfflineAwareStaffMutations';
import { ScanFAB } from '../../components/ScanFAB';
import { ScreenHeader } from '@khanect/shared';
import { KanbanBoard } from '../../components/tasks/KanbanBoard';
import { TaskDetailSheet } from '../../components/tasks/TaskDetailSheet';

const runtime = createMobileStaffRuntime();

type FilterValue = 'all' | 'pending' | 'in_progress' | 'urgent';

interface TasksContentProps {
  filter: FilterValue;
}

function TasksContent({ filter }: TasksContentProps) {
  const input = filter === 'all' || filter === 'urgent'
    ? undefined
    : { status: filter as Task['status'] };

  const { data, refetch, isFetching } = useTasksListQuery(runtime, input);
  const { updateStatus } = useUpdateTaskStatusWithOfflineFallback(runtime);
  const tasks = data.data;

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);

  const onRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const handleTaskPress = useCallback((task: Task) => {
    setSelectedTask(task);
    setDetailVisible(true);
  }, []);

  const handleStatusChange = useCallback(async (taskId: string, newStatus: TaskStatus) => {
    if (newStatus !== 'in_progress' && newStatus !== 'completed') return;
    try {
      await updateStatus(taskId, newStatus);
      await refetch();
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  }, [refetch, updateStatus]);

  const handleDetailStatusChange = useCallback((newStatus: TaskStatus) => {
    if (!selectedTask) return;
    handleStatusChange(selectedTask.id, newStatus);
  }, [selectedTask, handleStatusChange]);

  const handleCloseDetail = useCallback(() => {
    setDetailVisible(false);
    setSelectedTask(null);
  }, []);

  // Client-side filtering
  let displayTasks = tasks;
  if (filter === 'urgent') {
    displayTasks = tasks.filter((t) => t.priority === 'urgent');
  }

  return (
    <View className="flex-1">
      <KanbanBoard
        tasks={displayTasks}
        onTaskPress={handleTaskPress}
        onStatusChange={handleStatusChange}
        onRefresh={onRefresh}
        refreshing={isFetching}
      />
      <TaskDetailSheet
        task={selectedTask}
        visible={detailVisible}
        onClose={handleCloseDetail}
        onStatusChange={handleDetailStatusChange}
      />
    </View>
  );
}

export default function TasksScreen() {
  const [filter, setFilter] = useState<FilterValue>('all');

  const filterLabels: Record<FilterValue, string> = {
    all: 'All Active',
    pending: 'Pending',
    in_progress: 'In Progress',
    urgent: 'Urgent',
  };

  return (
    <View className="flex-1">
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="px-6 pt-4 pb-2">
          <ScreenHeader persona="staff" title="Tasks" subtitle="Your assigned tasks" />

          <View className="flex-row gap-2 mb-2 mt-3">
            {(['all', 'pending', 'in_progress', 'urgent'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                className={`px-4 py-2 rounded-full ${filter === f ? 'bg-primary' : 'bg-white border border-gray-200'}`}
                testID={`task-filter-${f}`}
              >
                <Text className={filter === f ? 'text-white font-medium text-sm' : 'text-gray-700 text-sm'}>
                  {filterLabels[f]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Suspense
          fallback={
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#f54e00" />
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
