import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format, addDays, startOfToday } from 'date-fns';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Stethoscope,
  ArrowsLeftRight,
  CheckCircle,
  XCircle,
} from 'phosphor-react-native';
import * as Notifications from 'expo-notifications';
import { colors } from '../../constants/colors';
import { Card } from '../../components/ui/Card';
import { Chip } from '../../components/ui/Chip';
import { Button } from '../../components/ui/Button';
import { FadeIn, Skeleton } from '../../components/animations';
import { useHaptics } from '../../hooks/useHaptics';
import { useToast } from '../../components/feedback/Toast';
import {
  getAppointment,
  getProviderSlots,
  rescheduleAppointment,
  type Appointment,
  type TimeSlot,
} from '../../lib/appointment-api';

function formatDateTimeIST(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return `${format(date, 'EEEE, MMMM d')} at ${format(date, 'h:mm a')} IST`;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return format(date, 'h:mm a');
}

function toIsoDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return format(date, 'yyyy-MM-dd');
}

function getSafeMessage(_error: unknown): string {
  return 'Something went wrong. Please try again.';
}

function generateDateChips(): { label: string; iso: string; date: Date }[] {
  const today = startOfToday();
  const chips: { label: string; iso: string; date: Date }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = addDays(today, i);
    const label = i === 0 ? 'Today' : format(d, 'EEE d');
    chips.push({ label, iso: format(d, 'yyyy-MM-dd'), date: d });
  }
  return chips;
}

export default function RescheduleScreen() {
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const router = useRouter();
  const haptics = useHaptics();
  const { showToast } = useToast();

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDateIso, setSelectedDateIso] = useState<string>('');
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const dateChips = useMemo(() => generateDateChips(), []);

  const fetchAppointment = async () => {
    if (!appointmentId) {
      setError('Invalid appointment ID');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAppointment(appointmentId);
      setAppointment(data);
      const initialDate = toIsoDate(data.scheduled_at);
      setSelectedDateIso(initialDate);
    } catch (err) {
      setError(getSafeMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchAppointment();
  }, [appointmentId]);

  useEffect(() => {
    if (!appointment || !selectedDateIso) return;

    const providerId = appointment.provider_id;
    let cancelled = false;
    async function loadSlots() {
      setSlotsLoading(true);
      setSlotsError(null);
      setSlots([]);
      setSelectedSlot(null);
      try {
        const response = await getProviderSlots(providerId, selectedDateIso);
        if (!cancelled) {
          setSlots(response.slots.filter((s) => s.is_available));
        }
      } catch (err) {
        if (!cancelled) {
          setSlotsError(getSafeMessage(err));
        }
      } finally {
        if (!cancelled) {
          setSlotsLoading(false);
        }
      }
    }

    void loadSlots();
    return () => {
      cancelled = true;
    };
  }, [appointment, selectedDateIso]);

  const handleSelectSlot = (slot: TimeSlot) => {
    haptics.light();
    setSelectedSlot(slot);
    setConfirmError(null);
  };

  const handleConfirmReschedule = async () => {
    if (!appointment || !selectedSlot) return;

    setIsConfirming(true);
    setConfirmError(null);

    try {
      const updated = await rescheduleAppointment(appointment.id, {
        scheduledAt: selectedSlot.start_time,
        durationMinutes: 30,
      });

      // Cancel old notification if present
      try {
        const scheduled = await Notifications.getAllScheduledNotificationsAsync();
        const old = scheduled.find(
          (n) =>
            n.content.data &&
            typeof n.content.data === 'object' &&
            (n.content.data as Record<string, unknown>).appointmentId === appointment.id
        );
        if (old) {
          await Notifications.cancelScheduledNotificationAsync(old.identifier);
        }
      } catch {
        // Ignore notification cancellation errors
      }

      // Schedule new notification (1 hour before, or at appointment time if sooner)
      try {
        const apptTime = new Date(selectedSlot.start_time).getTime();
        const reminderDate = new Date(Math.max(apptTime - 60 * 60 * 1000, Date.now() + 5000));
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Upcoming Appointment',
            body: `Your appointment with ${appointment.provider_id} is at ${formatTime(selectedSlot.start_time)}`,
            data: { appointmentId: appointment.id, link: `khanect://appointments/${appointment.id}` },
          },
          trigger: { date: reminderDate } as Notifications.NotificationTriggerInput,
        });
      } catch {
        // Ignore notification scheduling errors
      }

      haptics.success();
      showToast('Appointment rescheduled successfully', 'success');
      router.replace(`/appointments/${updated.id}`);
    } catch (err) {
      haptics.error();
      const msg = err instanceof Error ? err.message : getSafeMessage(err);
      setConfirmError(msg);
      showToast(msg, 'error');
    } finally {
      setIsConfirming(false);
    }
  };

  const handleBack = () => {
    haptics.light();
    router.back();
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
        <View className="flex-row items-center gap-3 px-4 py-4">
          <Skeleton width={40} height={40} borderRadius={20} />
          <Skeleton width={180} height={20} borderRadius={8} />
        </View>
        <View className="gap-4 px-4 pt-2">
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !appointment) {
    return (
      <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
        <View className="flex-row items-center gap-3 px-4 py-4">
          <TouchableOpacity
            onPress={handleBack}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Go back to appointment details"
            className="h-10 w-10 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-dark-muted"
          >
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text
            className="font-inter text-title-lg font-bold text-text dark:text-dark-text"
            maxFontSizeMultiplier={1.2}
          >
            Reschedule
          </Text>
        </View>
        <View className="flex-1 items-center justify-center px-4">
          <View className="mb-4 rounded-full bg-error-soft dark:bg-error-dark-soft p-4">
            <XCircle size={32} color={colors.error} weight="fill" />
          </View>
          <Text
            className="mb-2 text-center font-inter text-title-md font-semibold text-text dark:text-dark-text"
            maxFontSizeMultiplier={1.2}
          >
            Something went wrong
          </Text>
          <Text
            className="mb-6 text-center font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
            maxFontSizeMultiplier={1.25}
          >
            {error ?? 'Appointment not found'}
          </Text>
          <Button variant="primary" onPress={fetchAppointment}>
            Try Again
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-row items-center gap-3 px-4 py-4">
          <TouchableOpacity
            onPress={handleBack}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Go back to appointment details"
            className="h-10 w-10 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-dark-muted"
          >
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text
            className="font-inter text-title-lg font-bold text-text dark:text-dark-text"
            maxFontSizeMultiplier={1.2}
          >
            Reschedule
          </Text>
        </View>

        <View className="gap-4 px-4 pt-2">
          {/* Current appointment info */}
          <FadeIn delay={0}>
            <Card variant="default">
              <View className="flex-row items-start gap-4">
                <View className="h-14 w-14 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-dark-muted">
                  <Stethoscope size={26} color={colors.primary} weight="bold" />
                </View>
                <View className="flex-1 gap-1">
                  <Text
                    className="font-inter text-title-md font-semibold text-text dark:text-dark-text"
                    maxFontSizeMultiplier={1.2}
                  >
                    {appointment.provider_id}
                  </Text>
                  <Text
                    className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                    maxFontSizeMultiplier={1.25}
                  >
                    Provider
                  </Text>
                </View>
              </View>

              <View className="mt-4 gap-3">
                <View className="flex-row items-center gap-3">
                  <Calendar size={20} color={colors.iconMuted} weight="bold" />
                  <View>
                    <Text
                      className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                      maxFontSizeMultiplier={1.25}
                    >
                      Current Date & Time
                    </Text>
                    <Text
                      className="mt-0.5 font-inter text-body-md font-semibold text-text dark:text-dark-text"
                      maxFontSizeMultiplier={1.2}
                    >
                      {formatDateTimeIST(appointment.scheduled_at)}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-3">
                  <Clock size={20} color={colors.iconMuted} weight="bold" />
                  <View>
                    <Text
                      className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                      maxFontSizeMultiplier={1.25}
                    >
                      Duration
                    </Text>
                    <Text
                      className="mt-0.5 font-inter text-body-md font-semibold text-text dark:text-dark-text"
                      maxFontSizeMultiplier={1.2}
                    >
                      {appointment.duration_minutes} minutes
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          </FadeIn>

          {/* Date picker */}
          <FadeIn delay={60}>
            <Card variant="default" className="gap-3">
              <Text
                className="font-inter text-title-sm font-semibold text-text dark:text-dark-text"
                maxFontSizeMultiplier={1.2}
              >
                Select New Date
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {dateChips.map((chip) => (
                  <Chip
                    key={chip.iso}
                    selected={selectedDateIso === chip.iso}
                    onPress={() => {
                      haptics.light();
                      setSelectedDateIso(chip.iso);
                    }}
                    size="md"
                  >
                    {chip.label}
                  </Chip>
                ))}
              </ScrollView>
            </Card>
          </FadeIn>

          {/* Slots */}
          {slotsLoading ? (
            <FadeIn delay={0}>
              <Card variant="default" className="gap-3">
                <Text
                  className="font-inter text-title-sm font-semibold text-text dark:text-dark-text"
                  maxFontSizeMultiplier={1.2}
                >
                  Available Slots
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  <Skeleton width={72} height={36} borderRadius={18} />
                  <Skeleton width={72} height={36} borderRadius={18} />
                  <Skeleton width={72} height={36} borderRadius={18} />
                  <Skeleton width={72} height={36} borderRadius={18} />
                </View>
              </Card>
            </FadeIn>
          ) : slotsError ? (
            <FadeIn delay={0}>
              <Card variant="default" className="gap-3">
                <Text
                  className="font-inter text-title-sm font-semibold text-text dark:text-dark-text"
                  maxFontSizeMultiplier={1.2}
                >
                  Available Slots
                </Text>
                <View className="flex-row items-center gap-2">
                  <XCircle size={18} color={colors.error} weight="fill" />
                  <Text
                    className="font-inter text-body-sm text-error"
                    maxFontSizeMultiplier={1.25}
                  >
                    {slotsError}
                  </Text>
                </View>
              </Card>
            </FadeIn>
          ) : (
            <FadeIn delay={60}>
              <Card variant="default" className="gap-3">
                <Text
                  className="font-inter text-title-sm font-semibold text-text dark:text-dark-text"
                  maxFontSizeMultiplier={1.2}
                >
                  Available Slots
                </Text>
                {slots.length === 0 ? (
                  <Text
                    className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                    maxFontSizeMultiplier={1.25}
                  >
                    No available slots for this date.
                  </Text>
                ) : (
                  <View className="flex-row flex-wrap gap-2">
                    {slots.map((slot) => (
                      <Chip
                        key={slot.start_time}
                        selected={selectedSlot?.start_time === slot.start_time}
                        onPress={() => handleSelectSlot(slot)}
                        size="md"
                      >
                        {formatTime(slot.start_time)}
                      </Chip>
                    ))}
                  </View>
                )}
              </Card>
            </FadeIn>
          )}

          {/* Confirmation summary */}
          {selectedSlot ? (
            <FadeIn delay={0}>
              <Card variant="selected" className="gap-3">
                <View className="flex-row items-center gap-2">
                  <ArrowsLeftRight size={20} color={colors.primaryForeground} weight="bold" />
                  <Text
                    className="font-inter text-title-sm font-semibold text-primary-foreground dark:text-primary-dark-foreground"
                    maxFontSizeMultiplier={1.2}
                  >
                    Confirm Change
                  </Text>
                </View>
                <View className="gap-1">
                  <Text
                    className="font-inter text-body-sm text-primary-foreground/70 dark:text-primary-dark-foreground/70"
                    maxFontSizeMultiplier={1.25}
                  >
                    From
                  </Text>
                  <Text
                    className="font-inter text-body-md font-semibold text-primary-foreground dark:text-primary-dark-foreground"
                    maxFontSizeMultiplier={1.2}
                  >
                    {formatDateTimeIST(appointment.scheduled_at)}
                  </Text>
                </View>
                <View className="gap-1">
                  <Text
                    className="font-inter text-body-sm text-primary-foreground/70 dark:text-primary-dark-foreground/70"
                    maxFontSizeMultiplier={1.25}
                  >
                    To
                  </Text>
                  <Text
                    className="font-inter text-body-md font-semibold text-primary-foreground dark:text-primary-dark-foreground"
                    maxFontSizeMultiplier={1.2}
                  >
                    {formatDateTimeIST(selectedSlot.start_time)}
                  </Text>
                </View>
              </Card>
            </FadeIn>
          ) : null}

          {confirmError ? (
            <FadeIn delay={0}>
              <View
                className="rounded-xl border border-error-soft bg-error-soft dark:bg-error-dark-soft p-3"
                accessibilityRole="alert"
              >
                <Text
                  className="font-inter text-body-sm text-error"
                  maxFontSizeMultiplier={1.3}
                >
                  {confirmError}
                </Text>
              </View>
            </FadeIn>
          ) : null}

          <FadeIn delay={selectedSlot ? 60 : 0}>
            <Button
              variant="primary"
              onPress={handleConfirmReschedule}
              isLoading={isConfirming}
              disabled={!selectedSlot || isConfirming}
              accessibilityLabel="Confirm reschedule"
            >
              <View className="flex-row items-center gap-2">
                <CheckCircle size={20} color={colors.primaryForeground} weight="bold" />
                <Text className="font-inter text-label-md font-semibold text-primary-foreground">
                  Confirm Reschedule
                </Text>
              </View>
            </Button>
          </FadeIn>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SkeletonCard() {
  return (
    <View className="gap-3 rounded-xl border border-border bg-surface p-4 dark:border-border-dark dark:bg-surface-dark">
      <View className="flex-row items-center gap-3">
        <Skeleton width={48} height={48} borderRadius={24} />
        <View className="flex-1 gap-2">
          <Skeleton width={140} height={16} borderRadius={8} />
          <Skeleton width={80} height={12} borderRadius={6} />
        </View>
      </View>
      <Skeleton width={280} height={12} borderRadius={6} />
      <Skeleton width={180} height={12} borderRadius={6} />
    </View>
  );
}
