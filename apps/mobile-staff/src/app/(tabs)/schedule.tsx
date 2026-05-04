import { useMemo } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useScheduleWindowQuery, type ScheduleEvent } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';
import { ScanHeaderIcon } from '../../components/ScanHeaderIcon';
import { EmptyState, ErrorState, ScreenHeader } from '@khanect/shared';

// Singleton runtime created once per module load.
const mobileRuntime = createMobileStaffRuntime();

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

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function eventStatusColor(status: string): string {
  const normalized = status.toLowerCase();
  if (normalized === 'completed') return 'text-success';
  if (normalized === 'in_progress' || normalized === 'confirmed') return 'text-primary-active';
  if (normalized === 'cancelled' || normalized === 'no_show') return 'text-red-700';
  return 'text-yellow-700';
}

export default function ScheduleScreen() {
  const todayWindow = useMemo(
    () => ({ from: startOfTodayIso(), to: endOfTodayIso() }),
    [],
  );

  const {
    data: scheduleResult,
    isLoading,
    isRefetching,
    refetch,
    error,
  } = useScheduleWindowQuery(mobileRuntime, todayWindow);

  const events: ScheduleEvent[] = scheduleResult?.events ?? [];

  const groupedEvents = useMemo(() => {
    const buckets: Record<string, ScheduleEvent[]> = {};
    for (const event of events) {
      const key = formatTime(event.scheduledAt);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(event);
    }
    return buckets;
  }, [events]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1 p-6"
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />
        }
      >
        <View className="flex-row justify-between items-center mb-2">
          <ScreenHeader persona="staff" title="Schedule" />
          <ScanHeaderIcon />
        </View>
        <Text className="text-gray-600 mb-6">Today's timeline</Text>

        {error ? (
          <ErrorState
            persona="staff"
            title="Unable to load the latest data."
            body={error instanceof Error ? error.message : 'Failed to load schedule'}
          />
        ) : null}

        {isLoading ? (
          <View className="items-center py-8">
            <Text className="text-gray-500">Loading schedule...</Text>
          </View>
        ) : events.length === 0 ? (
          <EmptyState
            persona="staff"
            title="No active items"
            body="No items scheduled for today"
          />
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
                        <Text className="text-gray-900 font-semibold">
                          {event.reason ?? 'Event'}
                        </Text>
                      </View>
                      <Text
                        className={`text-xs font-semibold uppercase ${eventStatusColor(event.status)}`}
                      >
                        {event.status.replace('_', ' ')}
                      </Text>
                    </View>
                    <Text className="text-gray-500 text-sm mt-2">
                      {formatTime(event.scheduledAt)}
                    </Text>
                    {event.notes ? (
                      <Text className="text-gray-600 text-sm mt-2">{event.notes}</Text>
                    ) : null}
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
