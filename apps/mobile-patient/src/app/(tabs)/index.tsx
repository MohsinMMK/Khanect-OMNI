import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Calendar, FileText, Pill, Stethoscope, Clock, MapPin, Lightbulb } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/authStore';
import { VoiceButton } from '../../components/voice/VoiceButton';
import { SurfaceCard } from '@khanect/shared';
import { PatientScreenShell } from '../../components/patient-screen-shell';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const userName = user?.user_metadata?.full_name || 'Patient';

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <PatientScreenShell title="Welcome back," subtitle={userName}>

        {/* Quick Actions */}
        <View className="flex-row gap-3 mb-4">
          <TouchableOpacity className="flex-1 bg-primary-600 rounded-2xl p-4" onPress={() => router.push('/booking')}>
            <Calendar color="white" size={24} />
            <Text className="text-white font-semibold text-base mt-3">Book</Text>
            <Text className="text-primary-100 text-sm">Appointment</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 bg-gray-100 rounded-2xl p-4" onPress={() => router.push('/records')}>
            <FileText color="#374151" size={24} />
            <Text className="text-gray-900 font-semibold text-base mt-3">View</Text>
            <Text className="text-gray-500 text-sm">Records</Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming Appointment */}
        <SurfaceCard persona="patient" style={{ marginBottom: 16 }}>
          <Text className="text-base font-semibold text-gray-900 mb-3">Upcoming Appointment</Text>
          <View className="flex-row items-start gap-3">
            <View className="w-12 h-12 rounded-full bg-primary-100 items-center justify-center">
              <Calendar color="#2563eb" size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-gray-900">Dr. Sarah Johnson</Text>
              <Text className="text-gray-600">General Medicine</Text>
              <View className="flex-row items-center mt-2 gap-4">
                <View className="flex-row items-center gap-1">
                  <Clock color="#6b7280" size={14} />
                  <Text className="text-gray-500 text-sm">2:30 PM</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <MapPin color="#6b7280" size={14} />
                  <Text className="text-gray-500 text-sm">Room 204</Text>
                </View>
              </View>
            </View>
          </View>
        </SurfaceCard>

        {/* Stats */}
        <View className="flex-row gap-3 mb-4">
          <SurfaceCard persona="patient" style={{ flex: 1 }}>
            <View className="flex-row items-center gap-2">
              <Stethoscope color="#2563eb" size={20} />
              <Text className="text-2xl font-bold text-gray-900">3</Text>
            </View>
            <Text className="text-gray-500 text-sm mt-1">Visits this month</Text>
          </SurfaceCard>
          <SurfaceCard persona="patient" style={{ flex: 1 }}>
            <View className="flex-row items-center gap-2">
              <Pill color="#16a34a" size={20} />
              <Text className="text-2xl font-bold text-gray-900">5</Text>
            </View>
            <Text className="text-gray-500 text-sm mt-1">Active prescriptions</Text>
          </SurfaceCard>
        </View>

        {/* Health Tip */}
        <SurfaceCard persona="patient" style={{ marginBottom: 24 }}>
          <View className="flex-row items-start gap-3">
            <View className="w-10 h-10 rounded-full bg-primary-100 items-center justify-center">
              <Lightbulb color="#2563eb" size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-primary-800 font-semibold">Stay Hydrated</Text>
              <Text className="text-primary-700 text-sm mt-1">Drink at least 8 glasses of water daily to maintain optimal health.</Text>
            </View>
          </View>
        </SurfaceCard>
        </PatientScreenShell>
      </ScrollView>
      <VoiceButton />
    </SafeAreaView>
  );
}
