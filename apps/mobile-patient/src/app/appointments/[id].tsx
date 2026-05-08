import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import {
  Calendar,
  Clock,
  MapPin,
  Stethoscope,
  CheckCircle,
  XCircle,
  ArrowLeft,
} from 'phosphor-react-native';
import { colors } from '../../constants/colors';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { FadeIn, Skeleton } from '../../components/animations';
import { useHaptics } from '../../hooks/useHaptics';
import { useToast } from '../../components/feedback/Toast';
import {
  getAppointment,
  cancelAppointment,
  checkInAppointment,
  type Appointment,
} from '../../lib/appointment-api';
import { cancelAppointmentReminders } from '../../lib/notifications';

const statusClasses: Record<Appointment['status'], string> = {
  scheduled: 'bg-surface-muted text-text-muted',
  confirmed: 'bg-accent text-primary-foreground',
  completed: 'bg-success-soft text-success',
  cancelled: 'bg-error-soft text-error',
  no_show: 'bg-warning-soft text-warning',
};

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

function toTimestamp(value: string): number {
  return new Date(value).getTime();
}

function isMoreThanTwoHoursBefore(scheduledAt: string): boolean {
  const scheduled = toTimestamp(scheduledAt);
  return scheduled - Date.now() > 2 * 60 * 60 * 1000;
}

function isWithinFifteenMinutes(scheduledAt: string): boolean {
  const scheduled = toTimestamp(scheduledAt);
  const diff = Math.abs(Date.now() - scheduled);
  return diff <= 15 * 60 * 1000;
}

export default function AppointmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const haptics = useHaptics();
  const { showToast } = useToast();

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const fetchAppointment = async () => {
    if (!id) {
      setError('Invalid appointment ID');
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAppointment(id);
      setAppointment(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appointment');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void fetchAppointment();
  }, [id]);

  const canCancel = useMemo(() => {
    if (!appointment) return false;
    return (
      (appointment.status === 'scheduled' || appointment.status === 'confirmed') &&
      isMoreThanTwoHoursBefore(appointment.scheduled_at)
    );
  }, [appointment]);

  const canReschedule = useMemo(() => {
    if (!appointment) return false;
    return appointment.status === 'scheduled' || appointment.status === 'confirmed';
  }, [appointment]);

  const canCheckIn = useMemo(() => {
    if (!appointment) return false;
    return (
      (appointment.status === 'scheduled' || appointment.status === 'confirmed') &&
      isWithinFifteenMinutes(appointment.scheduled_at)
    );
  }, [appointment]);

  const handleCancelPress = () => {
    haptics.light();
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    if (!appointment) return;
    setIsCancelling(true);
    try {
      await cancelAppointment(appointment.id);
      try {
        await cancelAppointmentReminders(appointment.id);
      } catch {
        // Ignore notification cleanup errors
      }
      haptics.warning();
      showToast('Appointment cancelled', 'warning');
      setShowCancelModal(false);
      router.back();
    } catch (err) {
      haptics.error();
      showToast(err instanceof Error ? err.message : 'Failed to cancel appointment', 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleReschedule = () => {
    haptics.light();
    router.push(`/booking/reschedule?appointmentId=${encodeURIComponent(id)}`);
  };

  const handleCheckIn = async () => {
    if (!appointment) return;
    setIsCheckingIn(true);
    try {
      const updated = await checkInAppointment(appointment.id);
      setAppointment(updated);
      haptics.success();
      showToast('Checked in successfully', 'success');
    } catch (err) {
      haptics.error();
      showToast(err instanceof Error ? err.message : 'Check-in failed', 'error');
    } finally {
      setIsCheckingIn(false);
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
            accessibilityLabel="Go back to appointments"
            className="h-10 w-10 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-dark-muted"
          >
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text className="font-inter text-title-lg font-bold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
            Appointment Details
          </Text>
        </View>
        <View className="flex-1 items-center justify-center px-4">
          <View className="mb-4 rounded-full bg-error-soft dark:bg-error-dark-soft p-4">
            <XCircle size={32} color={colors.error} weight="fill" />
          </View>
          <Text className="mb-2 text-center font-inter text-title-md font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
            Something went wrong
          </Text>
          <Text className="mb-6 text-center font-inter text-body-sm text-text-muted dark:text-dark-text-muted" maxFontSizeMultiplier={1.25}>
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
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-3 px-4 py-4">
          <TouchableOpacity
            onPress={handleBack}
            activeOpacity={0.82}
            accessibilityRole="button"
            accessibilityLabel="Go back to appointments"
            className="h-10 w-10 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-dark-muted"
          >
            <ArrowLeft size={20} color={colors.text} />
          </TouchableOpacity>
          <Text className="font-inter text-title-lg font-bold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
            Appointment Details
          </Text>
        </View>

        <View className="gap-4 px-4 pt-2">
          <FadeIn delay={0}>
            <Card variant="default">
              <View className="flex-row items-start gap-4">
                <View className="h-14 w-14 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-dark-muted">
                  <Stethoscope size={26} color={colors.primary} weight="bold" />
                </View>
                <View className="flex-1 gap-1">
                  <Text className="font-inter text-title-md font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
                    {appointment.provider_id}
                  </Text>
                  <Text className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted" maxFontSizeMultiplier={1.25}>
                    Provider
                  </Text>
                </View>
                <View className={`rounded-pill px-3 py-1 ${statusClasses[appointment.status]}`}>
                  <Text className="font-inter text-micro font-semibold capitalize" maxFontSizeMultiplier={1.15}>
                    {appointment.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>
            </Card>
          </FadeIn>

          <FadeIn delay={60}>
            <Card variant="default" className="gap-4">
              <View className="flex-row items-center gap-3">
                <Calendar size={20} color={colors.iconMuted} weight="bold" />
                <View>
                  <Text className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted" maxFontSizeMultiplier={1.25}>
                    Date & Time
                  </Text>
                  <Text className="mt-0.5 font-inter text-body-md font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
                    {formatDateTimeIST(appointment.scheduled_at)}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3">
                <Clock size={20} color={colors.iconMuted} weight="bold" />
                <View>
                  <Text className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted" maxFontSizeMultiplier={1.25}>
                    Duration
                  </Text>
                  <Text className="mt-0.5 font-inter text-body-md font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
                    {appointment.duration_minutes} minutes
                  </Text>
                </View>
              </View>

              <View className="flex-row items-center gap-3">
                <MapPin size={20} color={colors.iconMuted} weight="bold" />
                <View>
                  <Text className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted" maxFontSizeMultiplier={1.25}>
                    Location
                  </Text>
                  <Text className="mt-0.5 font-inter text-body-md font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
                    {appointment.department_id ?? 'Main Hospital'}
                  </Text>
                </View>
              </View>
            </Card>
          </FadeIn>

          <FadeIn delay={120}>
            <Card variant="default" className="gap-3">
              <Text className="font-inter text-title-sm font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
                Reason for Visit
              </Text>
              <Text className="font-inter text-body-md text-text dark:text-dark-text" maxFontSizeMultiplier={1.25}>
                {appointment.reason ?? 'Not specified'}
              </Text>
            </Card>
          </FadeIn>

          {appointment.notes ? (
            <FadeIn delay={160}>
              <Card variant="default" className="gap-3">
                <Text className="font-inter text-title-sm font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
                  Notes
                </Text>
                <Text className="font-inter text-body-md text-text dark:text-dark-text" maxFontSizeMultiplier={1.25}>
                  {appointment.notes}
                </Text>
              </Card>
            </FadeIn>
          ) : null}

          <FadeIn delay={200}>
            <View className="rounded-xl border border-border dark:border-border-dark bg-surface-muted dark:bg-surface-dark-muted p-4">
              <Text className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted" maxFontSizeMultiplier={1.25}>
                Appointments can be cancelled up to 2 hours before the scheduled time.
              </Text>
            </View>
          </FadeIn>

          <FadeIn delay={240}>
            <View className="gap-3 pt-2">
              {canCheckIn ? (
                <Button
                  variant="primary"
                  onPress={handleCheckIn}
                  isLoading={isCheckingIn}
                  accessibilityLabel="Check in for appointment"
                >
                  <View className="flex-row items-center gap-2">
                    <CheckCircle size={20} color={colors.primaryForeground} weight="bold" />
                    <Text className="font-inter text-label-md font-semibold text-primary-foreground">
                      Check In
                    </Text>
                  </View>
                </Button>
              ) : null}

              {canReschedule ? (
                <Button
                  variant="secondary"
                  onPress={handleReschedule}
                  accessibilityLabel="Reschedule appointment"
                >
                  Reschedule
                </Button>
              ) : null}

              {canCancel ? (
                <Button
                  variant="outline"
                  onPress={handleCancelPress}
                  accessibilityLabel="Cancel appointment"
                >
                  <View className="flex-row items-center gap-2">
                    <XCircle size={20} color={colors.error} />
                    <Text className="font-inter text-label-md font-semibold text-error">
                      Cancel Appointment
                    </Text>
                  </View>
                </Button>
              ) : null}
            </View>
          </FadeIn>
        </View>
      </ScrollView>

      <Modal
        visible={showCancelModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCancelModal(false)}
        accessibilityViewIsModal
      >
        <View className="flex-1 items-center justify-center bg-overlay/50 px-6">
          <View className="w-full max-w-sm rounded-2xl bg-surface dark:bg-surface-dark p-6">
            <View className="mb-4 items-center">
              <View className="mb-3 h-14 w-14 items-center justify-center rounded-full bg-error-soft dark:bg-error-dark-soft">
                <XCircle size={28} color={colors.error} weight="fill" />
              </View>
              <Text className="text-center font-inter text-title-md font-semibold text-text dark:text-dark-text" maxFontSizeMultiplier={1.2}>
                Cancel Appointment?
              </Text>
              <Text className="mt-1 text-center font-inter text-body-sm text-text-muted dark:text-dark-text-muted" maxFontSizeMultiplier={1.25}>
                This action cannot be undone.
              </Text>
            </View>

            <View className="gap-3">
              <Button
                variant="primary"
                onPress={handleConfirmCancel}
                isLoading={isCancelling}
                accessibilityLabel="Confirm cancellation"
              >
                Yes, Cancel
              </Button>
              <Button
                variant="ghost"
                onPress={() => setShowCancelModal(false)}
                disabled={isCancelling}
                accessibilityLabel="Keep appointment"
              >
                Keep Appointment
              </Button>
            </View>
          </View>
        </View>
      </Modal>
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
