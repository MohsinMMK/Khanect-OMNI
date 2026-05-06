import { colors } from '../../constants/colors';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Plus, Calendar, Clock, CaretRight, X, Check, DotsThree } from 'phosphor-react-native';
import * as DropdownMenu from 'zeego/dropdown-menu';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { useScheduleWindowQuery, useSetScheduleEventStatusMutation, type ScheduleEvent } from '@khanect/data-layer';
import { EmptyState, ErrorState, ScreenHeader } from '@khanect/shared';
import { Card } from '../../components/ui/Card';
import { SwipeableRow } from '../../components/ui/SwipeableRow';
import { FadeIn, StaggerContainer, SkeletonCard } from '../../components/animations';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useHaptics } from '../../hooks/useHaptics';
import { useToast } from '../../components/feedback/Toast';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';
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
  const { isOffline } = useNetworkStatus();
  const haptics = useHaptics();
  const { showToast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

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

  const handleConfirm = (appointment: ScheduleEvent) => {
    setStatusMutation.mutate({ id: appointment.id, status: 'confirmed' });
    haptics.success();
    showToast('Appointment confirmed', 'success');
  };

  const handleCancel = (appointment: ScheduleEvent) => {
    setStatusMutation.mutate({ id: appointment.id, status: 'cancelled' });
    haptics.warning();
    showToast('Appointment cancelled', 'warning');
  };

  const renderAppointmentItem = ({ item: appointment, index }: { item: ScheduleEvent; index: number }) => {
    const isPast = PAST_STATUSES.includes(appointment.status) || toTimestamp(appointment.scheduledAt) < Date.now();
    const canSwipe = !isPast && (appointment.status === 'scheduled');

    const menu = (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>
          <View className="p-2"
          >
            <DotsThree size={20} color={colors.iconMuted} />
          </View>
        </DropdownMenu.Trigger>
        <DropdownMenu.Content>
          <DropdownMenu.Item key="details" onSelect={() => { haptics.light(); router.push(`/appointments/${appointment.id}`); }}>
            <DropdownMenu.ItemTitle>View Details</DropdownMenu.ItemTitle>
          </DropdownMenu.Item>
          {!isPast && appointment.status === 'scheduled' && (
            <>
              <DropdownMenu.Item key="confirm" onSelect={() => handleConfirm(appointment)}>
                <DropdownMenu.ItemTitle>Confirm</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
              <DropdownMenu.Item key="cancel" onSelect={() => handleCancel(appointment)}>
                <DropdownMenu.ItemTitle>Cancel</DropdownMenu.ItemTitle>
              </DropdownMenu.Item>
            </>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    );

    const cardContent = (
      <Card variant="default" className="flex-row items-center"
        accessibilityRole="button"
        accessibilityLabel={`${appointment.reason ?? 'Appointment'} with ${appointment.providerId ?? 'provider'} on ${formatDateTime(appointment.scheduledAt, 'EEEE, MMMM do')}`}
      >
        <View className="flex-1">
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="text-title-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>
              {appointment.reason ?? 'Appointment'}
            </Text>
            <View className={`px-2 py-0.5 rounded-full ${statusColors[appointment.status]}`}>
              <Text className="text-micro font-inter capitalize" maxFontSizeMultiplier={1.2}>
                {appointment.status.replace('_', ' ')}
              </Text>
            </View>
          </View>
          {isPast ? (
            <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter mt-1" maxFontSizeMultiplier={1.3}>
              {formatDateTime(appointment.scheduledAt, 'EEE, MMM d - h:mm a')}
            </Text>
          ) : (
            <View className="flex-row items-center gap-4">
              <View className="flex-row items-center gap-1">
                <Calendar color={colors.iconMuted} size={14} />
                <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>
                  {formatDateTime(appointment.scheduledAt, 'EEE, MMM d')}
                </Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Clock color={colors.iconMuted} size={14} />
                <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>
                  {formatDateTime(appointment.scheduledAt, 'h:mm a')}
                </Text>
              </View>
            </View>
          )}
        </View>
        {menu}
      </Card>
    );

    if (!canSwipe) {
      return (
        <FadeIn delay={index * 60} translateY={10}>
          {cardContent}
        </FadeIn>
      );
    }

    return (
      <FadeIn delay={index * 60} translateY={10}>
        <SwipeableRow
          rightActions={[
            { label: 'Confirm', color: colors.success, textColor: 'text-white', onPress: () => handleConfirm(appointment) },
            { label: 'Cancel', color: colors.error, textColor: 'text-white', onPress: () => handleCancel(appointment) },
          ]}
        >
          {cardContent}
        </SwipeableRow>
      </FadeIn>
    );
  };

  const keyExtractor = (item: ScheduleEvent) => item.id;

  type ListItem = ScheduleEvent | { type: 'header'; title: string; id: string } | { type: 'empty'; message: string; id: string };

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

  const renderItem = ({ item, index }: { item: ListItem; index: number }) => {
    if ('type' in item && item.type === 'header') {
      return (
        <Text className="text-headline-md text-text dark:text-dark-text font-inter mb-3 mt-4" maxFontSizeMultiplier={1.2}>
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
    return renderAppointmentItem({ item: item as ScheduleEvent, index });
  };

  const flatKeyExtractor = (item: ListItem) => {
    if ('type' in item) return item.id;
    return (item as ScheduleEvent).id;
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline && <OfflineBanner />}

      <View className="px-screen-padding py-6 flex-row items-center justify-between">
        <ScreenHeader persona="patient" title="Appointments" />
        <TouchableOpacity
          className="bg-primary dark:bg-primary-dark rounded-full p-2.5"
          onPress={() => router.push('/booking')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Book new appointment"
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
        <View className="px-screen-padding gap-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : (
        <FlatList
          data={allSections}
          renderItem={renderItem}
          keyExtractor={flatKeyExtractor}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}
