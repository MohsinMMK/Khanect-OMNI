import { colors } from '../constants/colors';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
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
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" keyboardShouldPersistTaps="handled">
        <View className="py-6">
          <Text className="text-2xl font-bold text-gray-900">Book Appointment</Text>
          <Text className="text-sm text-gray-500 mt-1">Create a new schedule event</Text>
        </View>

        {error && (
          <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
            <Text className="text-sm text-red-700">{error}</Text>
          </View>
        )}

        <View className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-1">Provider ID</Text>
          <TextInput
            value={providerId}
            onChangeText={setProviderId}
            placeholder="Enter provider UUID"
            autoCapitalize="none"
            className="rounded-xl border border-gray-200 px-3 py-3 text-gray-900"
          />

          <Text className="text-sm font-medium text-gray-700 mt-4 mb-1">Date (YYYY-MM-DD)</Text>
          <TextInput
            value={date}
            onChangeText={setDate}
            placeholder="2026-02-26"
            autoCapitalize="none"
            className="rounded-xl border border-gray-200 px-3 py-3 text-gray-900"
          />

          <Text className="text-sm font-medium text-gray-700 mt-4 mb-1">Time (HH:mm)</Text>
          <TextInput
            value={time}
            onChangeText={setTime}
            placeholder="10:00"
            autoCapitalize="none"
            className="rounded-xl border border-gray-200 px-3 py-3 text-gray-900"
          />

          <Text className="text-sm font-medium text-gray-700 mt-4 mb-1">Reason (optional)</Text>
          <TextInput
            value={reason}
            onChangeText={setReason}
            placeholder="Follow-up consultation"
            multiline
            className="rounded-xl border border-gray-200 px-3 py-3 text-gray-900 min-h-24"
          />
        </View>

        <TouchableOpacity
          className={`rounded-xl py-4 items-center ${submitting ? 'bg-primary/50' : 'bg-primary'}`}
          onPress={handleBooking}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator size="small" color={colors.primaryForeground} />
          ) : (
            <Text className="text-white font-semibold text-base">Book appointment</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity className="items-center py-4 mb-6" onPress={() => router.back()} disabled={submitting}>
          <Text className="text-gray-500">Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
