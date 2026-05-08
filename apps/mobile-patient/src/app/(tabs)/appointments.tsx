import { useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { Calendar, Clock, DotsThree, Plus } from 'phosphor-react-native';
import * as DropdownMenu from 'zeego/dropdown-menu';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { EmptyState, ErrorState } from '@khanect/shared';
import { useSetScheduleEventStatusMutation } from '@khanect/data-layer';
import { colors } from '../../constants/colors';
import { Card } from '../../components/ui/Card';
import { SwipeableRow } from '../../components/ui/SwipeableRow';
import { FadeIn, SkeletonCard } from '../../components/animations';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useHaptics } from '../../hooks/useHaptics';
import { useToast } from '../../components/feedback/Toast';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';
import { createMobilePatientRuntime } from '../../lib/data-layer/runtime';
import { useAuthStore } from '../../stores/authStore';
import { listCachedAppointments } from '../../db/appointmentRepository';
import { listAppointments, type Appointment } from '../../lib/appointment-api';

const mobileRuntime = createMobilePatientRuntime();
const PAST_STATUSES: Appointment['status'][] = ['completed', 'cancelled', 'no_show'];

const statusClasses: Record<Appointment['status'], string> = {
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

function getSafeMessage(_error: unknown): string {
  return 'Something went wrong while loading your appointments. Please try again.';
}

type ListItem =
  | Appointment
  | { type: 'header'; title: string; id: string }
  | { type: 'empty'; message: string; id: string };

export default function AppointmentsScreen() {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const haptics = useHaptics();
  const { showToast } = useToast();
  const user = useAuthStore((state) => state.user);
  const patientId = (user?.user_metadata?.patient_id || user?.app_metadata?.patient_id) as
    | string
    | undefined;

  const window = useMemo(() => ({ from: startOfTodayIso(), to: endOfNow30DaysIso() }), []);

  const [unsyncedIds, setUnsyncedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    async function loadUnsynced() {
      try {
        const cached = await listCachedAppointments();
        const ids = new Set(cached.filter((a) => a.syncState !== 'synced').map((a) => a.id));
        if (!cancelled) setUnsyncedIds(ids);
      } catch {
        // Silently ignore cache read failures
      }
    }
    loadUnsynced();
    return () => {
      cancelled = true;
    };
  }, []);

  const {
    data: response,
    isLoading,
    isRefetching,
    refetch,
    error,
  } = useQuery({
    queryKey: ['appointments', patientId, window.from, window.to],
    queryFn: () =>
      listAppointments({ patientId: patientId!, from: window.from, to: window.to }),
    enabled: !!patientId,
  });

  const setStatusMutation = useSetScheduleEventStatusMutation(mobileRuntime);
  const events: Appointment[] = response?.data ?? [];

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const now = Date.now();
    const upcoming = events
      .filter(
        (event) =>
          !PAST_STATUSES.includes(event.status) && toTimestamp(event.scheduled_at) >= now,
      )
      .sort((a, b) => toTimestamp(a.scheduled_at) - toTimestamp(b.scheduled_at));
    const past = events
      .filter(
        (event) =>
          PAST_STATUSES.includes(event.status) || toTimestamp(event.scheduled_at) < now,
      )
      .sort((a, b) => toTimestamp(b.scheduled_at) - toTimestamp(a.scheduled_at));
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

  const handleConfirm = (appointment: Appointment) => {
    setStatusMutation.mutate({ id: appointment.id, status: 'confirmed' });
    haptics.success();
    showToast('Appointment confirmed', 'success');
  };

  const handleCancel = (appointment: Appointment) => {
    setStatusMutation.mutate({ id: appointment.id, status: 'cancelled' });
    haptics.warning();
    showToast('Appointment cancelled', 'warning');
  };

  const renderAppointmentItem = ({
    item: appointment,
    index,
  }: {
    item: Appointment;
    index: number;
  }) => {
    const isPast =
      PAST_STATUSES.includes(appointment.status) ||
      toTimestamp(appointment.scheduled_at) < Date.now();
    const canSwipe = !isPast && appointment.status === 'scheduled';
    const isUnsynced = unsyncedIds.has(appointment.id);

    const card = (
      <AppointmentCard
        appointment={appointment}
        isPast={isPast}
        isUnsynced={isUnsynced}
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
              {
                label: 'Confirm',
                color: colors.success,
                textColor: 'text-white',
                onPress: () => handleConfirm(appointment),
              },
              {
                label: 'Cancel',
                color: colors.error,
                textColor: 'text-white',
                onPress: () => handleCancel(appointment),
              },
            ]}
          >
            {card}
          </SwipeableRow>
        ) : (
          card
        )}
      </FadeIn>
    );
  };

  const renderItem = ({ item, index }: { item: ListItem; index: number }) => {
    if ('type' in item && item.type === 'header') {
      return (
        <View className="mb-3 mt-5 flex-row items-center justify-between">
          <Text
            className="font-inter text-title-lg font-bold text-text"
            maxFontSizeMultiplier={1.2}
          >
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

    return renderAppointmentItem({ item: item as Appointment, index });
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      <View className="px-screen-padding pb-2 pt-6">
        <View className="flex-row items-start justify-between gap-4">
          <View className="flex-1">
            <Text
              className="font-inter text-body-sm font-semibold text-text-muted"
              maxFontSizeMultiplier={1.2}
            >
              Your care schedule
            </Text>
            <Text
              className="mt-1 font-inter text-headline-lg font-bold text-text"
              maxFontSizeMultiplier={1.25}
              testID="appointments-header"
            >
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
            body={getSafeMessage(error)}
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
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => refetch()}
              tintColor={colors.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

function AppointmentCard({
  appointment,
  isPast,
  isUnsynced,
  onDetails,
  onConfirm,
  onCancel,
}: {
  appointment: Appointment;
  isPast: boolean;
  isUnsynced: boolean;
  onDetails: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Card
      className="mb-3 rounded-xl border-border bg-surface"
      accessibilityRole="button"
      accessibilityLabel={`${appointment.reason ?? 'Appointment'} on ${formatDateTime(
        appointment.scheduled_at,
        'EEEE, MMMM do',
      )}`}
      testID="appointment-card"
    >
      <View className="flex-row items-start gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-pill bg-surface-muted">
          <Calendar
            color={isPast ? colors.iconMuted : colors.primary}
            size={22}
            weight={isPast ? 'regular' : 'bold'}
          />
        </View>

        <View className="flex-1">
          <View className="flex-row items-start justify-between gap-2">
            <View className="flex-1">
              <Text
                className="font-inter text-title-md font-semibold text-text"
                maxFontSizeMultiplier={1.2}
              >
                {appointment.reason ?? 'Appointment'}
              </Text>
              <Text
                className="mt-0.5 font-inter text-body-sm text-text-muted"
                maxFontSizeMultiplier={1.25}
              >
                {appointment.provider_id ?? 'Provider to be assigned'}
              </Text>
            </View>
            <View className="flex-row items-center gap-1.5">
              {isUnsynced ? (
                <View
                  className="h-2.5 w-2.5 rounded-full bg-warning"
                  accessibilityLabel="Pending sync"
                />
              ) : null}
              <StatusBadge status={appointment.status} />
            </View>
          </View>

          <View className="mt-3 flex-row items-center gap-4">
            <View className="flex-row items-center gap-1">
              <Calendar color={colors.iconMuted} size={14} />
              <Text
                className="font-inter text-body-sm text-text-muted"
                maxFontSizeMultiplier={1.2}
              >
                {formatDateTime(appointment.scheduled_at, 'EEE, MMM d')}
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Clock color={colors.iconMuted} size={14} />
              <Text
                className="font-inter text-body-sm text-text-muted"
                maxFontSizeMultiplier={1.2}
              >
                {formatDateTime(appointment.scheduled_at, 'h:mm a')} IST
              </Text>
            </View>
          </View>

          {!isPast && appointment.status === 'scheduled' ? (
            <View className="mt-4 flex-row gap-2">
              <TouchableOpacity
                className="h-10 flex-1 items-center justify-center rounded-pill bg-primary"
                onPress={onConfirm}
                activeOpacity={0.82}
              >
                <Text className="font-inter text-label-sm font-semibold text-primary-foreground">
                  Confirm
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="h-10 flex-1 items-center justify-center rounded-pill border border-border bg-surface"
                onPress={onCancel}
                activeOpacity={0.82}
              >
                <Text className="font-inter text-label-sm font-semibold text-text">Cancel</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        <AppointmentMenu
          isPast={isPast}
          status={appointment.status}
          onDetails={onDetails}
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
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
  status: Appointment['status'];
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

function StatusBadge({ status }: { status: Appointment['status'] }) {
  return (
    <View className={`rounded-pill px-2.5 py-1 ${statusClasses[status]}`}>
      <Text
        className="font-inter text-micro font-semibold capitalize"
        maxFontSizeMultiplier={1.15}
      >
        {status.replace('_', ' ')}
      </Text>
    </View>
  );
}

function SummaryPill({
  label,
  value,
  active = false,
}: {
  label: string;
  value: string;
  active?: boolean;
}) {
  return (
    <View
      className={`flex-1 rounded-xl border p-4 ${active ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
    >
      <Text
        className={`font-inter text-headline-md font-bold ${active ? 'text-primary-foreground' : 'text-text'}`}
        maxFontSizeMultiplier={1.15}
      >
        {value}
      </Text>
      <Text
        className={`mt-1 font-inter text-body-sm ${active ? 'text-primary-foreground/70' : 'text-text-muted'}`}
        maxFontSizeMultiplier={1.2}
      >
        {label}
      </Text>
    </View>
  );
}
