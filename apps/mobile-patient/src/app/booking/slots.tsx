import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { ArrowLeft, Clock } from 'phosphor-react-native';
import { colors } from '../../constants/colors';
import { FadeIn, Skeleton } from '../../components/animations';
import { useHaptics } from '../../hooks/useHaptics';
import { useToast } from '../../components/feedback/Toast';
import {
  getProviderSlots,
  type TimeSlot,
  AppointmentApiError,
} from '../../lib/appointment-api';

export default function SlotsScreen() {
  const router = useRouter();
  const haptics = useHaptics();
  const { showToast } = useToast();
  const { providerId, date } = useLocalSearchParams<{
    providerId: string;
    date: string;
  }>();

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!providerId || !date) {
      setError('Missing provider or date.');
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const res = await getProviderSlots(providerId, date);
        if (!cancelled) {
          setSlots(res.slots);
        }
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof AppointmentApiError
              ? err.message
              : 'Unable to load slots.';
          setError(msg);
          showToast(msg, 'error');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [providerId, date, showToast]);

  const handleSelect = (slot: TimeSlot) => {
    if (!slot.is_available) return;
    haptics.light();
    router.push({
      pathname: '/booking/confirm',
      params: {
        providerId: providerId!,
        date: date!,
        startTime: slot.start_time,
        endTime: slot.end_time,
      },
    });
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <FadeIn delay={0}>
          <View className="py-6">
            <View className="flex-row items-center gap-2 mb-2">
              <TouchableOpacity
                onPress={handleBack}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <ArrowLeft size={24} color={colors.text} weight="bold" />
              </TouchableOpacity>
              <Text
                className="text-headline-lg text-text dark:text-dark-text font-inter"
                maxFontSizeMultiplier={1.2}
              >
                Available Slots
              </Text>
            </View>
            <Text
              className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mt-1"
              maxFontSizeMultiplier={1.3}
            >
              {date} • All times are in IST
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

        {loading ? (
          <View className="flex-row flex-wrap gap-3 mt-2">
            <SlotSkeleton />
            <SlotSkeleton />
            <SlotSkeleton />
            <SlotSkeleton />
            <SlotSkeleton />
            <SlotSkeleton />
          </View>
        ) : (
          <View className="flex-row flex-wrap gap-3 mt-2">
            {slots.map((slot, index) => (
              <FadeIn
                key={`${slot.start_time}-${slot.end_time}`}
                delay={index * 40}
                translateY={10}
              >
                <TouchableOpacity
                  onPress={() => handleSelect(slot)}
                  disabled={!slot.is_available}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`${slot.start_time.slice(0, 5)} to ${slot.end_time.slice(0, 5)} ${slot.is_available ? 'available' : 'unavailable'}`}
                  className={`px-4 py-3 rounded-xl border items-center justify-center min-w-[100px] ${
                    slot.is_available
                      ? 'bg-primary border-primary dark:bg-primary-dark dark:border-primary-dark'
                      : 'bg-surface-muted border-border opacity-60'
                  }`}
                >
                  <View className="flex-row items-center gap-1.5">
                    <Clock
                      size={14}
                      color={
                        slot.is_available
                          ? colors.primaryForeground
                          : colors.iconMuted
                      }
                    />
                    <Text
                      className={`font-inter text-label-sm font-semibold ${
                        slot.is_available
                          ? 'text-primary-foreground dark:text-primary-dark-foreground'
                          : 'text-text-muted'
                      }`}
                      maxFontSizeMultiplier={1.2}
                    >
                      {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                    </Text>
                  </View>
                  {!slot.is_available && slot.reason ? (
                    <Text
                      className="mt-1 font-inter text-micro text-text-muted"
                      maxFontSizeMultiplier={1.15}
                    >
                      {slot.reason}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              </FadeIn>
            ))}
          </View>
        )}

        {!loading && slots.length === 0 && !error && (
          <FadeIn delay={0}>
            <View className="mt-8 items-center">
              <Text
                className="text-body-md text-text-muted dark:text-dark-text-muted font-inter"
                maxFontSizeMultiplier={1.3}
              >
                No slots available for this date.
              </Text>
            </View>
          </FadeIn>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SlotSkeleton() {
  return <Skeleton width={100} height={48} borderRadius={12} />;
}
