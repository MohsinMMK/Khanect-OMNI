import { View, Text, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useCallback, useEffect } from 'react';
import { fetchTasks, Task, updateTaskStatus } from '../../lib/api';

const priorityColors = {
  urgent: { bg: 'bg-red-100', text: 'text-red-700' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  low: { bg: 'bg-gray-100', text: 'text-gray-700' },
};

const statusColors = {
  pending: { bg: 'bg-gray-100', text: 'text-gray-700' },
  in_progress: { bg: 'bg-blue-100', text: 'text-blue-700' },
  completed: { bg: 'bg-green-100', text: 'text-green-700' },
  cancelled: { bg: 'bg-red-100', text: 'text-red-700' },
};

export default function TasksScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress'>('all');

  const loadTasks = useCallback(async () => {
    try {
      const statusParam = filter === 'all' ? 'pending,in_progress' : filter;
      const data = await fetchTasks({ status: statusParam });
      setTasks(data.tasks);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadTasks();
  }, [loadTasks]);

  const handleStatusUpdate = async (taskId: string, newStatus: 'in_progress' | 'completed') => {
    try {
      await updateTaskStatus(taskId, newStatus);
      loadTasks();
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const formatDueTime = (dueAt?: string) => {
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
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-500">Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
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

      <ScrollView
        className="flex-1 px-6"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {tasks.map((task) => {
          const priority = priorityColors[task.priority];
          const status = statusColors[task.status];
          
          return (
            <View key={task.id} className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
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
        })}

        {tasks.length === 0 && (
          <View className="items-center py-8">
            <Text className="text-gray-500">No tasks found</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
