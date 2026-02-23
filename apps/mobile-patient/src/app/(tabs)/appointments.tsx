import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Plus, Calendar, Clock, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';

const mockAppointments = [
  { id: '1', providerName: 'Dr. Sarah Johnson', specialty: 'General Medicine', scheduledAt: new Date(Date.now() + 86400000).toISOString(), status: 'confirmed' as const },
  { id: '2', providerName: 'Dr. Michael Chen', specialty: 'Cardiology', scheduledAt: new Date(Date.now() + 86400000 * 3).toISOString(), status: 'scheduled' as const },
  { id: '3', providerName: 'Dr. Emily Davis', specialty: 'Dermatology', scheduledAt: new Date(Date.now() - 86400000).toISOString(), status: 'completed' as const },
];

const statusColors: Record<string, string> = {
  scheduled: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

export default function AppointmentsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <View className="py-6 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900">Appointments</Text>
          <TouchableOpacity className="bg-primary-600 rounded-full p-2" onPress={() => router.push('/booking')}>
            <Plus color="white" size={24} />
          </TouchableOpacity>
        </View>

        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Upcoming</Text>
          {mockAppointments.filter(a => a.status !== 'completed').map(appointment => (
            <TouchableOpacity key={appointment.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="flex-1">
                <View className="flex-row items-center gap-2 mb-1">
                  <Text className="text-base font-semibold text-gray-900">{appointment.providerName}</Text>
                  <View className={`px-2 py-0.5 rounded-full ${statusColors[appointment.status]}`}>
                    <Text className="text-xs font-medium capitalize">{appointment.status}</Text>
                  </View>
                </View>
                <Text className="text-gray-600 text-sm mb-2">{appointment.specialty}</Text>
                <View className="flex-row items-center gap-4">
                  <View className="flex-row items-center gap-1">
                    <Calendar color="#6b7280" size={14} />
                    <Text className="text-gray-500 text-sm">{format(new Date(appointment.scheduledAt), 'EEE, MMM d')}</Text>
                  </View>
                  <View className="flex-row items-center gap-1">
                    <Clock color="#6b7280" size={14} />
                    <Text className="text-gray-500 text-sm">{format(new Date(appointment.scheduledAt), 'h:mm a')}</Text>
                  </View>
                </View>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>

        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">Past</Text>
          {mockAppointments.filter(a => a.status === 'completed').map(appointment => (
            <TouchableOpacity key={appointment.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">{appointment.providerName}</Text>
                <Text className="text-gray-600 text-sm">{appointment.specialty}</Text>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
