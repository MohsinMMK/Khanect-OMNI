import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  ArrowLeft,
  User,
  Calendar,
  Clock,
  NotePencil,
} from 'phosphor-react-native';
import * as Notifications from 'expo-notifications';
import { colors } from '../../constants/colors';
import { FadeIn, StaggerContainer } from '../../components/animations';
import { useHaptics } from '../../hooks/useHaptics';
import { useToast } from '../../components/feedback/Toast';
import { useAuthStore } from '../../stores/authStore';
import {
  createAppointment,
  AppointmentApiError,
} from '../../lib/appointment-api';

export default function ConfirmScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const { showToast } = useToast();
  const user = useAuthStore((state) => state.user);
  const patientId = (
    user?.user_metadata?.patient_id || user?.app_metadata?.patient_id
  ) as string | undefined;

  const { providerId, date, startTime, endTime } = useLocalSearchParams<{
    providerId: string;
    date: string;
    startTime: string;
    endTime: string;
  }>();

  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBook = async () => {
    if (!patientId) {
      setError('Patient ID not found. Please log in again.');
      haptics.error();
      showToast('Authentication required', 'error');
      return;
    }

    if (!providerId || !date || !startTime) {
      setError('Missing booking details.');
      haptics.error();
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const appointment = await createAppointment({
        patientId,
        providerId,
        scheduledAt: `${date}T${startTime}`,
        durationMinutes: 30,
        reason: reason.trim() || undefined,
      });

      haptics.success();
      showToast('Appointment booked successfully!', 'success');

      // Schedule local notification reminder
      try {
        const appointmentDate = new Date(appointment.scheduled_at);
        const reminderDate = new Date(
          appointmentDate.getTime() - 60 * 60 * 1000
        ); // 1 hour before
        const now = new Date();
        if (reminderDate > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: 'Upcoming Appointment',
              body: `You have an appointment at ${startTime.slice(
                0,
                5
              )} IST`,
              data: {
                link: `khanect:///appointments/${appointment.id}`,
              },
            },
            trigger: {
              date: reminderDate,
            } as Notifications.NotificationTriggerInput,
          });
        }
      } catch {
        // Silently ignore notification scheduling failures
      }

      router.replace(`/appointments/${appointment.id}`);
    } catch (err) {
      haptics.error();
      if (
        err instanceof AppointmentApiError &&
        err.code === 'AlreadyExists'
      ) {
        setError(
          'This slot was just booked by someone else. Please select another slot.'
        );
        showToast('Slot no longer available', 'error');
        setTimeout(() => {
          router.back();
        }, 1500);
      } else {
        const msg =
          err instanceof Error ? err.message : 'Unable to book appointment.';
        setError(msg);
        showToast(msg, 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        keyboardShouldPersistTaps="handled"
      >
        <FadeIn delay={0}>
          <View className="py-6">
            <View className="flex-row items-center gap-2 mb-2">
              <TouchableOpacity
                onPress={handleBack}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <ArrowLeft
                  size={24}
                  color={colors.text}
                  weight="bold"
                />
              </TouchableOpacity>
              <Text
                className="text-headline-lg text-text dark:text-dark-text font-inter"
                maxFontSizeMultiplier={1.2}
              >
                Confirm Booking
              </Text>
            </View>
            <Text
              className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mt-1"
              maxFontSizeMultiplier={1.3}
            >
              Review and confirm your appointment
            </Text>
          </View>
        </FadeIn>

        {error && (
          <FadeIn delay={0}>
            <View
              className="mb-4 rounded-xl border border-error-soft bg-error-soft dark:bg-error-dark-soft p-3"
              accessibilityRole="alert"
            >
              <Text
                className="text-body-sm text-error font-inter"
                maxFontSizeMultiplier={1.3}
              >
                {error}
              </Text>
            </View>
          </FadeIn>
        )}

        <StaggerContainer staggerDelay={60}>
          <View className="bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark p-card-padding mb-4 gap-4">
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-pill bg-surface-muted">
                <User size={20} color={colors.primary} />
              </View>
              <View>
                <Text
                  className="text-label-sm text-text-muted dark:text-dark-text-muted font-inter"
                  maxFontSizeMultiplier={1.2}
                >
                  Provider
                </Text>
                <Text
                  className="text-body-md text-text dark:text-dark-text font-inter"
                  maxFontSizeMultiplier={1.3}
                >
                  {providerId}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-pill bg-surface-muted">
                <Calendar size={20} color={colors.primary} />
              </View>
              <View>
                <Text
                  className="text-label-sm text-text-muted dark:text-dark-text-muted font-inter"
                  maxFontSizeMultiplier={1.2}
                >
                  Date
                </Text>
                <Text
                  className="text-body-md text-text dark:text-dark-text font-inter"
                  maxFontSizeMultiplier={1.3}
                >
                  {date}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-pill bg-surface-muted">
                <Clock size={20} color={colors.primary} />
              </View>
              <View>
                <Text
                  className="text-label-sm text-text-muted dark:text-dark-text-muted font-inter"
                  maxFontSizeMultiplier={1.2}
                >
                  Time
                </Text>
                <Text
                  className="text-body-md text-text dark:text-dark-text font-inter"
                  maxFontSizeMultiplier={1.3}
                >
                  {startTime?.slice(0, 5)} – {endTime?.slice(0, 5)} IST
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-pill bg-surface-muted">
                <Clock size={20} color={colors.primary} />
              </View>
              <View>
                <Text
                  className="text-label-sm text-text-muted dark:text-dark-text-muted font-inter"
                  maxFontSizeMultiplier={1.2}
                >
                  Duration
                </Text>
                <Text
                  className="text-body-md text-text dark:text-dark-text font-inter"
                  maxFontSizeMultiplier={1.3}
                >
                  30 minutes
                </Text>
              </View>
            </View>
          </View>

          <View className="bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark p-card-padding mb-4">
            <Text
              className="text-label-sm text-text dark:text-dark-text font-inter mb-2"
              maxFontSizeMultiplier={1.2}
            >
              Reason (optional)
            </Text>
            <View className="flex-row items-start bg-input dark:bg-input-dark rounded-xl border border-border dark:border-border-dark px-4 py-3">
              <View className="mr-3 mt-0.5">
                <NotePencil size={20} color={colors.iconMuted} />
              </View>
              <TextInput
                value={reason}
                onChangeText={setReason}
                placeholder="Follow-up consultation, check-up, etc."
                multiline
                className="flex-1 text-text dark:text-dark-text text-body-md font-inter min-h-24"
                placeholderTextColor={colors.textSubtle}
                accessibilityLabel="Reason for appointment"
                maxFontSizeMultiplier={1.3}
              />
            </View>
          </View>
        </StaggerContainer>

        <FadeIn delay={300}>
          <TouchableOpacity
            className={`h-button-height rounded-pill items-center justify-center ${
              submitting
                ? 'bg-primary/50'
                : 'bg-primary dark:bg-primary-dark'
            }`}
            onPress={handleBook}
            disabled={submitting}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Book appointment"
          >
            {submitting ? (
              <ActivityIndicator
                size="small"
                color={colors.primaryForeground}
              />
            ) : (
              <Text
                className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md"
                maxFontSizeMultiplier={1.2}
              >
                Book Appointment
              </Text>
            )}
          </TouchableOpacity>
        </FadeIn>

        <FadeIn delay={360}>
          <TouchableOpacity
            className="items-center py-4 mb-6"
            onPress={handleBack}
            disabled={submitting}
          >
            <Text
              className="text-body-md text-text-muted dark:text-dark-text-muted font-inter"
              maxFontSizeMultiplier={1.3}
            >
              Back to slots
            </Text>
          </TouchableOpacity>
        </FadeIn>
      </ScrollView>
    </SafeAreaView>
  );
}
