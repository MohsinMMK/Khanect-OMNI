import { useMemo } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { Calendar, Clock, DotsThree, Plus } from 'phosphor-react-native';
import * as DropdownMenu from 'zeego/dropdown-menu';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useScheduleWindowQuery, useSetScheduleEventStatusMutation, type ScheduleEvent } from '@khanect/data-layer';
import { EmptyState, ErrorState } from '@khanect/shared';
import { colors } from '../../constants/colors';
import { Card } from '../../components/ui/Card';
import { SwipeableRow } from '../../components/ui/SwipeableRow';
import { FadeIn, SkeletonCard } from '../../components/animations';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useHaptics } from '../../hooks/useHaptics';
import { useToast } from '../../components/feedback/Toast';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';
import { createMobilePatientRuntime } from '../../lib/data-layer/runtime';

const mobileRuntime = createMobilePatientRuntime();
const PAST_STATUSES: ScheduleEvent['status'][] = ['completed', 'cancelled', 'no_show'];

const statusClasses: Record<ScheduleEvent['status'], string> = {
  scheduled: 'bg-surface-muted text-text-muted',
  confirmed: 'bg-accent text-primary-foreground',
  completed: 'bg-success-soft text-success',
  cancelled: 'bg-error-soft text-error',
  no_show: 'bg-warning-soft text-warning',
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

type ListItem = ScheduleEvent | { type: 'header'; title: string; id: string } | { type: 'empty'; message: string; id: string };

export default function AppointmentsScreen() {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const haptics = useHaptics();
  const { showToast } = useToast();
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

  const allSections = useMemo(() => {
    const items: ListItem[] = [];
    items.push({ type: 'header', title: 'Upcoming', id: 'header-upcoming' });
    if (upcomingEvents.length === 0) {
      items.push({ type: 'empty', message: 'No upcoming appointments yet.', id: 'empty-upcoming' });
    }
    items.push(...upcomingEvents);
    items.push({ type: 'header', title: 'Past', id: 'header-past' });
    if (pastEvents.length === 0) {
      items.push({ type: 'empty', message: 'No past appointments yet.', id: 'empty-past' });
    }
    items.push(...pastEvents);
    return items;
  }, [upcomingEvents, pastEvents]);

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
    const canSwipe = !isPast && appointment.status === 'scheduled';

    const card = (
      <AppointmentCard
        appointment={appointment}
        isPast={isPast}
        onDetails={() => {
          haptics.light();
          router.push(`/appointments/${appointment.id}`);
        }}
        onConfirm={() => handleConfirm(appointment)}
        onCancel={() => handleCancel(appointment)}
      />
    );

    return (
      <FadeIn delay={index * 50} translateY={10}>
        {canSwipe ? (
          <SwipeableRow
            rightActions={[
              { label: 'Confirm', color: colors.success, textColor: 'text-white', onPress: () => handleConfirm(appointment) },
              { label: 'Cancel', color: colors.error, textColor: 'text-white', onPress: () => handleCancel(appointment) },
            ]}
          >
            {card}
          </SwipeableRow>
        ) : card}
      </FadeIn>
    );
  };

  const renderItem = ({ item, index }: { item: ListItem; index: number }) => {
    if ('type' in item && item.type === 'header') {
      return (
        <View className="mb-3 mt-5 flex-row items-center justify-between">
          <Text className="font-inter text-title-lg font-bold text-text" maxFontSizeMultiplier={1.2}>
            {item.title}
          </Text>
        </View>
      );
    }

    if ('type' in item && item.type === 'empty') {
      return (
        <View className="mb-3 rounded-xl border border-border bg-surface p-4">
          <EmptyState persona="patient" title="Nothing here yet" body={item.message} />
        </View>
      );
    }

    return renderAppointmentItem({ item: item as ScheduleEvent, index });
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      <View className="px-screen-padding pb-2 pt-6">
        <View className="flex-row items-start justify-between gap-4">
          <View className="flex-1">
            <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
              Your care schedule
            </Text>
            <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
              Appointments
            </Text>
          </View>
          <TouchableOpacity
            className="h-12 w-12 items-center justify-center rounded-pill bg-primary"
            onPress={() => router.push('/booking')}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Book new appointment"
          >
            <Plus color={colors.primaryForeground} size={23} weight="bold" />
          </TouchableOpacity>
        </View>

        <View className="mt-5 flex-row gap-3">
          <SummaryPill label="Upcoming" value={String(upcomingEvents.length)} active />
          <SummaryPill label="Past" value={String(pastEvents.length)} />
        </View>
      </View>

      {error ? (
        <View className="mx-screen-padding mb-4 mt-3 rounded-xl border border-border bg-surface p-4">
          <ErrorState
            persona="patient"
            title="We couldn't load this right now."
            body={error instanceof Error ? error.message : 'Failed to load appointments'}
          />
        </View>
      ) : null}

      {isLoading ? (
        <View className="gap-3 px-screen-padding pt-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : (
        <FlatList
          data={allSections}
          renderItem={renderItem}
          keyExtractor={(item) => ('type' in item ? item.id : item.id)}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 116 }}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} tintColor={colors.primary} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

function AppointmentCard({
  appointment,
  isPast,
  onDetails,
  onConfirm,
  onCancel,
}: {
  appointment: ScheduleEvent;
  isPast: boolean;
  onDetails: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Card
      className="mb-3 rounded-xl border-border bg-surface"
      accessibilityRole="button"
      accessibilityLabel={`${appointment.reason ?? 'Appointment'} on ${formatDateTime(appointment.scheduledAt, 'EEEE, MMMM do')}`}
    >
      <View className="flex-row items-start gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-pill bg-surface-muted">
          <Calendar color={isPast ? colors.iconMuted : colors.primary} size={22} weight={isPast ? 'regular' : 'bold'} />
        </View>

        <View className="flex-1">
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1">
              <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
                {appointment.reason ?? 'Appointment'}
              </Text>
              <Text className="mt-0.5 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.25}>
                {appointment.providerId ?? 'Provider to be assigned'}
              </Text>
            </View>
            <StatusBadge status={appointment.status} />
          </View>

          <View className="mt-3 flex-row items-center gap-4">
            <View className="flex-row items-center gap-1">
              <Calendar color={colors.iconMuted} size={14} />
              <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                {formatDateTime(appointment.scheduledAt, 'EEE, MMM d')}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Clock color={colors.iconMuted} size={14} />
              <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                {formatDateTime(appointment.scheduledAt, 'h:mm a')}
              </Text>
            </View>
          </View>

          {!isPast && appointment.status === 'scheduled' ? (
            <View className="mt-4 flex-row gap-2">
              <TouchableOpacity className="h-10 flex-1 items-center justify-center rounded-pill bg-primary" onPress={onConfirm} activeOpacity={0.82}>
                <Text className="font-inter text-label-sm font-semibold text-primary-foreground">Confirm</Text>
              </TouchableOpacity>
              <TouchableOpacity className="h-10 flex-1 items-center justify-center rounded-pill border border-border bg-surface" onPress={onCancel} activeOpacity={0.82}>
                <Text className="font-inter text-label-sm font-semibold text-text">Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        <AppointmentMenu isPast={isPast} status={appointment.status} onDetails={onDetails} onConfirm={onConfirm} onCancel={onCancel} />
      </View>
    </Card>
  );
}

function AppointmentMenu({
  isPast,
  status,
  onDetails,
  onConfirm,
  onCancel,
}: {
  isPast: boolean;
  status: ScheduleEvent['status'];
  onDetails: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <View className="rounded-pill p-2">
          <DotsThree size={20} color={colors.iconMuted} weight="bold" />
        </View>
      </DropdownMenu.Trigger>
      <DropdownMenu.Content>
        <DropdownMenu.Item key="details" onSelect={onDetails}>
          <DropdownMenu.ItemTitle>View Details</DropdownMenu.ItemTitle>
        </DropdownMenu.Item>
        {!isPast && status === 'scheduled' ? (
          <>
            <DropdownMenu.Item key="confirm" onSelect={onConfirm}>
              <DropdownMenu.ItemTitle>Confirm</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
            <DropdownMenu.Item key="cancel" onSelect={onCancel}>
              <DropdownMenu.ItemTitle>Cancel</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          </>
        ) : null}
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

function StatusBadge({ status }: { status: ScheduleEvent['status'] }) {
  return (
    <View className={`rounded-pill px-2.5 py-1 ${statusClasses[status]}`}>
      <Text className="font-inter text-micro font-semibold capitalize" maxFontSizeMultiplier={1.15}>
        {status.replace('_', ' ')}
      </Text>
    </View>
  );
}

function SummaryPill({ label, value, active = false }: { label: string; value: string; active?: boolean }) {
  return (
    <View className={`flex-1 rounded-xl border p-4 ${active ? 'border-primary bg-primary' : 'border-border bg-surface'}`}>
      <Text className={`font-inter text-headline-md font-bold ${active ? 'text-primary-foreground' : 'text-text'}`} maxFontSizeMultiplier={1.15}>
        {value}
      </Text>
      <Text className={`mt-1 font-inter text-body-sm ${active ? 'text-primary-foreground/70' : 'text-text-muted'}`} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </View>
  );
}
