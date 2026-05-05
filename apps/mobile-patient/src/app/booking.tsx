import { colors } from '../constants/colors';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Calendar, Clock, NotePencil, User } from 'phosphor-react-native';
import { createScheduleEvent } from '../lib/api';

function getDefaultDateTime() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  tomorrow.setMinutes(0, 0, 0);
  return {
    date: format(tomorrow, 'yyyy-MM-dd'),
    time: format(tomorrow, 'HH:mm'),
  };
}

export default function BookingScreen() {
  const router = useRouter();
  const defaults = getDefaultDateTime();

  const [providerId, setProviderId] = useState('');
  const [date, setDate] = useState(defaults.date);
  const [time, setTime] = useState(defaults.time);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBooking = async () => {
    const trimmedProviderId = providerId.trim();
    const trimmedReason = reason.trim();

    if (!trimmedProviderId) {
      setError('Provider ID is required.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      setError('Use date as YYYY-MM-DD and time as HH:mm.');
      return;
    }

    const scheduledAt = new Date(`${date}T${time}`);
    if (Number.isNaN(scheduledAt.getTime())) {
      setError('Please enter a valid date and time.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await createScheduleEvent({
        providerId: trimmedProviderId,
        scheduledAt: scheduledAt.toISOString(),
        reason: trimmedReason || undefined,
      });
      router.replace('/appointments');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView className="flex-1 px-screen-padding" keyboardShouldPersistTaps="handled">
        <View className="py-6">
          <Text className="text-headline-lg text-text dark:text-dark-text font-inter">Book Appointment</Text>
          <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mt-1">Create a new schedule event</Text>
        </View>

        {error && (
          <View className="mb-4 rounded-lg border border-error-soft bg-error-soft dark:bg-error-dark-soft p-3">
            <Text className="text-body-sm text-error font-inter">{error}</Text>
          </View>
        )}

        <View className="bg-surface dark:bg-surface-dark rounded-lg border border-border dark:border-border-dark p-card-padding mb-4 gap-4">
          <View>
            <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2">Provider ID</Text>
            <View className="flex-row items-center bg-input dark:bg-dark-input rounded-md border border-border dark:border-border-dark px-4 h-field-height">
              <View className="mr-3"><User size={20} color={colors.iconMuted} /></View>
              <TextInput
                value={providerId}
                onChangeText={setProviderId}
                placeholder="Enter provider UUID"
                autoCapitalize="none"
                className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                placeholderTextColor={colors.textSubtle}
              />
            </View>
          </View>

          <View>
            <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2">Date (YYYY-MM-DD)</Text>
            <View className="flex-row items-center bg-input dark:bg-dark-input rounded-md border border-border dark:border-border-dark px-4 h-field-height">
              <View className="mr-3"><Calendar size={20} color={colors.iconMuted} /></View>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="2026-02-26"
                autoCapitalize="none"
                className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                placeholderTextColor={colors.textSubtle}
              />
            </View>
          </View>

          <View>
            <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2">Time (HH:mm)</Text>
            <View className="flex-row items-center bg-input dark:bg-dark-input rounded-md border border-border dark:border-border-dark px-4 h-field-height">
              <View className="mr-3"><Clock size={20} color={colors.iconMuted} /></View>
              <TextInput
                value={time}
                onChangeText={setTime}
                placeholder="10:00"
                autoCapitalize="none"
                className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                placeholderTextColor={colors.textSubtle}
              />
            </View>
          </View>

          <View>
            <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2">Reason (optional)</Text>
            <View className="flex-row items-start bg-input dark:bg-dark-input rounded-md border border-border dark:border-border-dark px-4 py-3">
              <View className="mr-3 mt-0.5"><NotePencil size={20} color={colors.iconMuted} /></View>
              <TextInput
                value={reason}
                onChangeText={setReason}
                placeholder="Follow-up consultation"
                multiline
                className="flex-1 text-text dark:text-dark-text text-body-md font-inter min-h-24"
                placeholderTextColor={colors.textSubtle}
              />
            </View>
          </View>
        </View>

        <TouchableOpacity
          className={`h-button-height rounded-pill items-center justify-center ${submitting ? 'bg-primary/50' : 'bg-primary dark:bg-primary-dark'}`}
          onPress={handleBooking}
          disabled={submitting}
          activeOpacity={0.8}
        >
          {submitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md">Book appointment</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity className="items-center py-4 mb-6" onPress={() => router.back()} disabled={submitting}>
          <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter">Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
