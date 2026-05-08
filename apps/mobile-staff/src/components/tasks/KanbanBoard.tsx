import { View, Text, FlatList, RefreshControl, ScrollView } from 'react-native';
import type { Task, TaskStatus } from '@khanect/data-layer';
import { EmptyState } from '@khanect/shared';
import { TaskCard } from './TaskCard';

interface ColumnConfig {
  key: TaskStatus;
  label: string;
}

const COLUMNS: ColumnConfig[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

interface KanbanBoardProps {
  tasks: Task[];
  onTaskPress: (task: Task) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onRefresh: () => void;
  refreshing: boolean;
}

function ColumnHeader({ label, count }: { label: string; count: number }) {
  return (
    <View className="flex-row items-center justify-between mb-3 px-1">
      <Text className="text-gray-900 font-bold text-sm">{label}</Text>
      <View className="bg-gray-200 rounded-full px-2.5 py-0.5">
        <Text className="text-gray-700 text-xs font-semibold">{count}</Text>
      </View>
    </View>
  );
}

function ColumnEmptyState({ label }: { label: string }) {
  return (
    <View className="flex-1 items-center justify-center py-8">
      <EmptyState persona="staff" title={`No ${label.toLowerCase()} tasks`} body="Tasks will appear here" />
    </View>
  );
}

export function KanbanBoard({ tasks, onTaskPress, onStatusChange, onRefresh, refreshing }: KanbanBoardProps) {
  // Filter out cancelled tasks
  const activeTasks = tasks.filter((t) => t.status !== 'cancelled');

  // Group by status
  const columns: Record<TaskStatus, Task[]> = {
    pending: [],
    in_progress: [],
    completed: [],
    cancelled: [],
  };
  for (const task of activeTasks) {
    if (columns[task.status]) {
      columns[task.status].push(task);
    }
  }

  // Sort each column by due date (soonest first), then updated_at
  for (const key of COLUMNS.map((c) => c.key)) {
    columns[key].sort((a, b) => {
      const dueA = a.due_at ? new Date(a.due_at).getTime() : Infinity;
      const dueB = b.due_at ? new Date(b.due_at).getTime() : Infinity;
      if (dueA !== dueB) return dueA - dueB;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}
      >
        {COLUMNS.map((column, colIndex) => {
          const columnTasks = columns[column.key];
          return (
            <View
              key={column.key}
              className={`w-[300px] mx-1 ${colIndex < COLUMNS.length - 1 ? 'border-r border-gray-200 pr-2' : ''}`}
            >
              <ColumnHeader label={column.label} count={columnTasks.length} />
              <FlatList
                data={columnTasks}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TaskCard
                    task={item}
                    onPress={() => onTaskPress(item)}
                    onStatusChange={(status) => onStatusChange(item.id, status)}
                  />
                )}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#f54e00" />
                }
                ListEmptyComponent={<ColumnEmptyState label={column.label} />}
                contentContainerStyle={columnTasks.length === 0 ? { flex: 1 } : { paddingBottom: 16 }}
                showsVerticalScrollIndicator={false}
              />
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
