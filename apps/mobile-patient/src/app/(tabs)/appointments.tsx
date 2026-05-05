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
import { Card } from '../../components/ui/Card';
import { createMobilePatientRuntime } from '../../lib/data-layer/runtime';

const mobileRuntime = createMobilePatientRuntime();

const PAST_STATUSES: ScheduleEvent['status'][] = ['completed', 'cancelled', 'no_show'];

const statusColors: Record<ScheduleEvent['status'], string> = {
  scheduled: 'bg-accent-soft dark:bg-accent-dark-soft text-text dark:text-dark-text',
  confirmed: 'bg-success-soft dark:bg-success-dark-soft text-success',
  completed: 'bg-surface-muted dark:bg-surface-dark-muted text-text-muted dark:text-dark-text-muted',
  cancelled: 'bg-error-soft dark:bg-error-dark-soft text-error',
  no_show: 'bg-warning-soft dark:bg-warning-dark-soft text-warning',
};

function formatDateTime(value: string, pattern: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'TBD';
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
  const window = useMemo(() => ({ from: startOfTodayIso(), to: endOfNow30DaysIso() }), []);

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
      .filter((event) => !PAST_STATUSES.includes(event.status) && toTimestamp(event.scheduledAt) >= now)
      .sort((a, b) => toTimestamp(a.scheduledAt) - toTimestamp(b.scheduledAt));
    const past = events
      .filter((event) => PAST_STATUSES.includes(event.status) || toTimestamp(event.scheduledAt) < now)
      .sort((a, b) => toTimestamp(b.scheduledAt) - toTimestamp(a.scheduledAt));
    return { upcomingEvents: upcoming, pastEvents: past };
  }, [events]);

  const renderAppointmentItem = ({ item: appointment }: { item: ScheduleEvent }) => {
    const isPast = PAST_STATUSES.includes(appointment.status) || toTimestamp(appointment.scheduledAt) < Date.now();
    return (
      <TouchableOpacity
        className="mb-3"
        activeOpacity={0.8}
        onPress={() => setStatusMutation.mutate({ id: appointment.id, status: 'confirmed' })}
      >
        <Card variant="default" className="flex-row items-center">
          <View className="flex-1">
            <View className="flex-row items-center gap-2 mb-1">
              <Text className="text-title-md text-text dark:text-dark-text font-inter">
                {appointment.reason ?? 'Appointment'}
              </Text>
              <View className={`px-2 py-0.5 rounded-full ${statusColors[appointment.status]}`}>
                <Text className="text-micro font-inter capitalize">
                  {appointment.status.replace('_', ' ')}
                </Text>
              </View>
            </View>
            {isPast ? (
              <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter mt-1">
                {formatDateTime(appointment.scheduledAt, 'EEE, MMM d - h:mm a')}
              </Text>
            ) : (
              <View className="flex-row items-center gap-4">
                <View className="flex-row items-center gap-1">
                  <Calendar color={colors.iconMuted} size={14} />
                  <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter">
                    {formatDateTime(appointment.scheduledAt, 'EEE, MMM d')}
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <Clock color={colors.iconMuted} size={14} />
                  <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter">
                    {formatDateTime(appointment.scheduledAt, 'h:mm a')}
                  </Text>
                </View>
              </View>
            )}
          </View>
          <CaretRight color={colors.iconMuted} size={20} />
        </Card>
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
      items.push({ type: 'empty' as const, message: 'No upcoming appointments yet.', id: 'empty-upcoming' });
    }
    items.push(...upcomingEvents);
    items.push({ type: 'header' as const, title: 'Past', id: 'header-past' });
    if (pastEvents.length === 0) {
      items.push({ type: 'empty' as const, message: 'No past appointments yet.', id: 'empty-past' });
    }
    items.push(...pastEvents);
    return items;
  }, [upcomingEvents, pastEvents]);

  const renderItem = ({ item }: { item: ListItem }) => {
    if ('type' in item && item.type === 'header') {
      return (
        <Text className="text-headline-md text-text dark:text-dark-text font-inter mb-3 mt-4">
          {item.title}
        </Text>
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
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <View className="px-screen-padding py-6 flex-row items-center justify-between">
        <ScreenHeader persona="patient" title="Appointments" />
        <TouchableOpacity
          className="bg-primary dark:bg-primary-dark rounded-full p-2.5"
          onPress={() => router.push('/booking')}
          activeOpacity={0.8}
        >
          <Plus color={colors.primaryForeground} size={24} />
        </TouchableOpacity>
      </View>

      {error && (
        <View className="mx-screen-padding mb-4">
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
          <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mt-3">
            Loading appointments...
          </Text>
        </View>
      ) : (
        <FlatList
          data={allSections}
          renderItem={renderItem}
          keyExtractor={flatKeyExtractor}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}
