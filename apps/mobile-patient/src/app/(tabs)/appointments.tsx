import { colors } from '../../constants/colors';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Plus, Calendar, Clock, CaretRight } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import {
  useScheduleWindowQuery,
  useSetScheduleEventStatusMutation,
  type ScheduleEvent,
} from '@khanect/data-layer';
import { EmptyState, ErrorState, ScreenHeader } from '@khanect/shared';
import { createMobilePatientRuntime } from '../../lib/data-layer/runtime';

// Singleton runtime created once per module load.
const mobileRuntime = createMobilePatientRuntime();

const PAST_STATUSES: ScheduleEvent['status'][] = ['completed', 'cancelled', 'no_show'];

const statusColors: Record<ScheduleEvent['status'], string> = {
  scheduled: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
  no_show: 'bg-orange-100 text-orange-800',
};

function formatDateTime(value: string, pattern: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'TBD';
  }
  return format(date, pattern);
}

function toTimestamp(value: string): number {
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function startOfTodayIso(): string {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.toISOString();
}

function endOfNow30DaysIso(): string {
  const now = new Date();
  now.setDate(now.getDate() + 30);
  now.setHours(23, 59, 59, 999);
  return now.toISOString();
}

export default function AppointmentsScreen() {
  const router = useRouter();

  const window = useMemo(
    () => ({ from: startOfTodayIso(), to: endOfNow30DaysIso() }),
    [],
  );

  const {
    data: scheduleResult,
    isLoading,
    isRefetching,
    refetch,
    error,
  } = useScheduleWindowQuery(mobileRuntime, window);

  const setStatusMutation = useSetScheduleEventStatusMutation(mobileRuntime);

  const events: ScheduleEvent[] = scheduleResult?.events ?? [];

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const now = Date.now();

    const upcoming = events
      .filter(
        (event) =>
          !PAST_STATUSES.includes(event.status) && toTimestamp(event.scheduledAt) >= now,
      )
      .sort((a, b) => toTimestamp(a.scheduledAt) - toTimestamp(b.scheduledAt));

    const past = events
      .filter(
        (event) =>
          PAST_STATUSES.includes(event.status) || toTimestamp(event.scheduledAt) < now,
      )
      .sort((a, b) => toTimestamp(b.scheduledAt) - toTimestamp(a.scheduledAt));

    return { upcomingEvents: upcoming, pastEvents: past };
  }, [events]);

  const renderAppointmentItem = ({ item: appointment }: { item: ScheduleEvent }) => {
    const isPast =
      PAST_STATUSES.includes(appointment.status) ||
      toTimestamp(appointment.scheduledAt) < Date.now();
    return (
      <TouchableOpacity
        className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center"
        onPress={() =>
          setStatusMutation.mutate({ id: appointment.id, status: 'confirmed' })
        }
      >
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="text-base font-semibold text-gray-900">
              {appointment.reason ?? 'Appointment'}
            </Text>
            <View className={`px-2 py-0.5 rounded-full ${statusColors[appointment.status]}`}>
              <Text className="text-xs font-medium capitalize">
                {appointment.status.replace('_', ' ')}
              </Text>
            </View>
          </View>
          {isPast ? (
            <Text className="text-gray-500 text-sm mt-1">
              {formatDateTime(appointment.scheduledAt, 'EEE, MMM d - h:mm a')}
            </Text>
          ) : (
            <View className="flex-row items-center gap-4">
              <View className="flex-row items-center gap-1">
                <Calendar color={colors.mutedForeground} size={14} />
                <Text className="text-gray-500 text-sm">
                  {formatDateTime(appointment.scheduledAt, 'EEE, MMM d')}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Clock color={colors.mutedForeground} size={14} />
                <Text className="text-gray-500 text-sm">
                  {formatDateTime(appointment.scheduledAt, 'h:mm a')}
                </Text>
              </View>
            </View>
          )}
        </View>
        <CaretRight color={colors.mutedForeground} size={20} />
      </TouchableOpacity>
    );
  };

  const keyExtractor = (item: ScheduleEvent) => item.id;

  type ListItem =
    | ScheduleEvent
    | { type: 'header'; title: string; id: string }
    | { type: 'empty'; message: string; id: string };

  const allSections = useMemo(() => {
    const items: ListItem[] = [];
    items.push({ type: 'header' as const, title: 'Upcoming', id: 'header-upcoming' });
    if (upcomingEvents.length === 0) {
      items.push({
        type: 'empty' as const,
        message: 'No upcoming appointments yet.',
        id: 'empty-upcoming',
      });
    }
    items.push(...upcomingEvents);
    items.push({ type: 'header' as const, title: 'Past', id: 'header-past' });
    if (pastEvents.length === 0) {
      items.push({
        type: 'empty' as const,
        message: 'No past appointments yet.',
        id: 'empty-past',
      });
    }
    items.push(...pastEvents);
    return items;
  }, [upcomingEvents, pastEvents]);

  const renderItem = ({ item }: { item: ListItem }) => {
    if ('type' in item && item.type === 'header') {
      return (
        <Text className="text-lg font-semibold text-gray-900 mb-3 mt-4">{item.title}</Text>
      );
    }
    if ('type' in item && item.type === 'empty') {
      return (
        <View className="mb-3">
          <EmptyState persona="patient" title="Nothing here yet" body={item.message} />
        </View>
      );
    }
    return renderAppointmentItem({ item: item as ScheduleEvent });
  };

  const flatKeyExtractor = (item: ListItem) => {
    if ('type' in item) return item.id;
    return (item as ScheduleEvent).id;
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-4 py-6 flex-row items-center justify-between">
        <ScreenHeader persona="patient" title="Appointments" />
        <TouchableOpacity
          className="bg-primary rounded-full p-2"
          onPress={() => router.push('/booking')}
        >
          <Plus color={colors.primaryForeground} size={24} />
        </TouchableOpacity>
      </View>

      {error && (
        <View className="mx-4 mb-4">
          <ErrorState
            persona="patient"
            title="We couldn't load this right now."
            body={error instanceof Error ? error.message : 'Failed to load appointments'}
          />
        </View>
      )}

      {isLoading ? (
        <View className="py-12 items-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-gray-500 mt-3">Loading appointments...</Text>
        </View>
      ) : (
        <FlatList
          data={allSections}
          renderItem={renderItem}
          keyExtractor={flatKeyExtractor}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}
