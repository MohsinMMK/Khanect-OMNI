import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchScheduleEvents, type ScheduleEvent } from '../../lib/api';

function startOfTodayIso() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.toISOString();
}

function endOfTodayIso() {
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  return now.toISOString();
}

function formatDateTime(iso: string, pattern: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'TBD';
  if (pattern === 'h:mm a') {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  return date.toLocaleString();
}

function eventStatusColor(status: string): string {
  const normalized = status.toLowerCase();
  if (normalized === 'completed') return 'text-green-700';
  if (normalized === 'in_progress' || normalized === 'confirmed') return 'text-blue-700';
  if (normalized === 'cancelled' || normalized === 'no_show') return 'text-red-700';
  return 'text-yellow-700';
}

export default function ScheduleScreen() {
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await fetchScheduleEvents({
        from: startOfTodayIso(),
        to: endOfTodayIso(),
        include_tasks: true,
      });
      const sorted = [...result.events].sort(
        (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
      );
      setEvents(sorted);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load schedule');
    } finally {
      if (mode === 'refresh') {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadEvents('initial');
  }, [loadEvents]);

  const groupedEvents = useMemo(() => {
    const buckets: Record<string, ScheduleEvent[]> = {};
    for (const event of events) {
      const key = formatDateTime(event.starts_at, 'h:mm a');
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(event);
    }
    return buckets;
  }, [events]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1 p-6"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadEvents('refresh')} />}
      >
        <Text className="text-2xl font-bold text-gray-900 mb-2">Schedule</Text>
        <Text className="text-gray-600 mb-6">Today's timeline</Text>

        {error ? (
          <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
            <Text className="text-sm text-red-700">{error}</Text>
          </View>
        ) : null}

        {loading ? (
          <View className="items-center py-8">
            <Text className="text-gray-500">Loading schedule...</Text>
          </View>
        ) : events.length === 0 ? (
          <View className="items-center py-8">
            <Text className="text-gray-500">No items scheduled for today</Text>
          </View>
        ) : (
          Object.entries(groupedEvents).map(([timeLabel, timeEvents]) => (
            <View key={timeLabel} className="mb-4">
              <Text className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
                {timeLabel}
              </Text>
              <View className="gap-2">
                {timeEvents.map((event) => (
                  <View key={event.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                    <View className="flex-row justify-between items-start">
                      <View className="flex-1">
                        <Text className="text-gray-900 font-semibold">{event.title}</Text>
                        <Text className="text-gray-500 text-xs mt-1">
                          {event.kind === 'appointment' ? 'Appointment' : 'Task'}
                        </Text>
                      </View>
                      <Text className={`text-xs font-semibold uppercase ${eventStatusColor(event.status)}`}>
                        {event.status.replace('_', ' ')}
                      </Text>
                    </View>
                    <Text className="text-gray-500 text-sm mt-2">
                      {formatDateTime(event.starts_at, 'h:mm a')} - {formatDateTime(event.ends_at, 'h:mm a')}
                    </Text>
                    {event.notes ? <Text className="text-gray-600 text-sm mt-2">{event.notes}</Text> : null}
                  </View>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
