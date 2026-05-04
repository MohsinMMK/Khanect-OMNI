import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Calendar, FileText, Pill, Stethoscope, Clock, MapPin, Lightbulb } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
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
    <SafeAreaView className="flex-1 bg-canvas">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <PatientScreenShell title="Welcome back," subtitle={userName}>

        {/* Quick Actions */}
        <View className="flex-row gap-3 mb-4">
          <TouchableOpacity className="flex-1 bg-primary rounded-2xl p-4" onPress={() => router.push('/booking')}>
            <Calendar color={colors.primaryForeground} size={24} />
            <Text className="text-primary-foreground font-semibold text-base mt-3">Book</Text>
            <Text className="text-primary-foreground/70 text-sm">Appointment</Text>
          </TouchableOpacity>
          <TouchableOpacity className="flex-1 bg-muted rounded-2xl p-4" onPress={() => router.push('/records')}>
            <FileText color={colors.ink} size={24} />
            <Text className="text-ink font-semibold text-base mt-3">View</Text>
            <Text className="text-muted-foreground text-sm">Records</Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming Appointment */}
        <SurfaceCard persona="patient" style={{ marginBottom: 16 }}>
          <Text className="text-base font-semibold text-ink mb-3">Upcoming Appointment</Text>
          <View className="flex-row items-start gap-3">
            <View className="w-12 h-12 rounded-full bg-primary-subtle items-center justify-center">
              <Calendar color={colors.primary} size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-semibold text-ink">Dr. Sarah Johnson</Text>
              <Text className="text-body">General Medicine</Text>
              <View className="flex-row items-center mt-2 gap-4">
                <View className="flex-row items-center gap-1">
                  <Clock color={colors.mutedForeground} size={14} />
                  <Text className="text-muted-foreground text-sm">2:30 PM</Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <MapPin color={colors.mutedForeground} size={14} />
                  <Text className="text-muted-foreground text-sm">Room 204</Text>
                </View>
              </View>
            </View>
          </View>
        </SurfaceCard>

        {/* Stats */}
        <View className="flex-row gap-3 mb-4">
          <SurfaceCard persona="patient" style={{ flex: 1 }}>
            <View className="flex-row items-center gap-2">
              <Stethoscope color={colors.primary} size={20} />
              <Text className="text-2xl font-bold text-ink">3</Text>
            </View>
            <Text className="text-muted-foreground text-sm mt-1">Visits this month</Text>
          </SurfaceCard>
          <SurfaceCard persona="patient" style={{ flex: 1 }}>
            <View className="flex-row items-center gap-2">
              <Pill color={colors.success} size={20} />
              <Text className="text-2xl font-bold text-ink">5</Text>
            </View>
            <Text className="text-muted-foreground text-sm mt-1">Active prescriptions</Text>
          </SurfaceCard>
        </View>

        {/* Health Tip */}
        <SurfaceCard persona="patient" style={{ marginBottom: 24 }}>
          <View className="flex-row items-start gap-3">
            <View className="w-10 h-10 rounded-full bg-primary-subtle items-center justify-center">
              <Lightbulb color={colors.primary} size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-primary-active font-semibold">Stay Hydrated</Text>
              <Text className="text-primary text-sm mt-1">Drink at least 8 glasses of water daily to maintain optimal health.</Text>
            </View>
          </View>
        </SurfaceCard>
        </PatientScreenShell>
      </ScrollView>
      <VoiceButton />
    </SafeAreaView>
  );
}
