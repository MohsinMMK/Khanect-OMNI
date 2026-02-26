import { View, Text, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Calendar, Clock, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { fetchScheduleEvents, type ScheduleEvent, type ScheduleEventStatus } from '../../lib/api';

const PAST_STATUSES: ScheduleEventStatus[] = ['completed', 'cancelled', 'no_show'];

const statusColors: Record<ScheduleEventStatus, string> = {
  scheduled: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
  no_show: 'bg-orange-100 text-orange-800',
};

function formatDateTime(value: string, pattern: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'TBD';
  }
  return format(date, pattern);
}

function toTimestamp(value: string): number {
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export default function AppointmentsScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const scheduleEvents = await fetchScheduleEvents();
      setEvents(scheduleEvents);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appointments');
    } finally {
      if (mode === 'refresh') {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadEvents('initial');
  }, [loadEvents]);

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

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadEvents('refresh')} />}>
        <View className="py-6 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900">Appointments</Text>
          <TouchableOpacity className="bg-primary-600 rounded-full p-2" onPress={() => router.push('/booking')}>
            <Plus color="white" size={24} />
          </TouchableOpacity>
        </View>

        {error && (
          <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
            <Text className="text-sm text-red-700">{error}</Text>
          </View>
        )}

        {loading ? (
          <View className="py-12 items-center">
            <ActivityIndicator size="large" color="#2563eb" />
            <Text className="text-gray-500 mt-3">Loading appointments...</Text>
          </View>
        ) : (
          <>
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Upcoming</Text>
                {upcomingEvents.length === 0 && (
                  <View className="rounded-xl border border-dashed border-gray-200 bg-white p-4">
                    <Text className="text-sm text-gray-500">No upcoming appointments yet.</Text>
                  </View>
                )}
                {upcomingEvents.map((appointment) => (
            <TouchableOpacity key={appointment.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="flex-1">
                <View className="flex-row items-center gap-2 mb-1">
                  <Text className="text-base font-semibold text-gray-900">{appointment.providerName}</Text>
                        <View className={`px-2 py-0.5 rounded-full ${statusColors[appointment.status]}`}>
                          <Text className="text-xs font-medium capitalize">{appointment.status.replace('_', ' ')}</Text>
                  </View>
                </View>
                <Text className="text-gray-600 text-sm mb-2">{appointment.specialty}</Text>
                <View className="flex-row items-center gap-4">
                  <View className="flex-row items-center gap-1">
                    <Calendar color="#6b7280" size={14} />
                          <Text className="text-gray-500 text-sm">{formatDateTime(appointment.scheduledAt, 'EEE, MMM d')}</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Clock color="#6b7280" size={14} />
                          <Text className="text-gray-500 text-sm">{formatDateTime(appointment.scheduledAt, 'h:mm a')}</Text>
                  </View>
                </View>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>

        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Past</Text>
                {pastEvents.length === 0 && (
                  <View className="rounded-xl border border-dashed border-gray-200 bg-white p-4">
                    <Text className="text-sm text-gray-500">No past appointments yet.</Text>
                  </View>
                )}
                {pastEvents.map((appointment) => (
            <TouchableOpacity key={appointment.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="flex-1">
                      <View className="flex-row items-center gap-2 mb-1">
                        <Text className="text-base font-semibold text-gray-900">{appointment.providerName}</Text>
                        <View className={`px-2 py-0.5 rounded-full ${statusColors[appointment.status]}`}>
                          <Text className="text-xs font-medium capitalize">{appointment.status.replace('_', ' ')}</Text>
                        </View>
                      </View>
                      <Text className="text-gray-600 text-sm">{appointment.specialty}</Text>
                      <Text className="text-gray-500 text-sm mt-1">{formatDateTime(appointment.scheduledAt, 'EEE, MMM d - h:mm a')}</Text>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
