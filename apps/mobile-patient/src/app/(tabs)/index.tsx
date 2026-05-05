import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Calendar,
  FileText,
  Pill,
  Stethoscope,
  Clock,
  MapPin,
  Lightbulb,
  MagnifyingGlass,
} from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../constants/colors';
import { useAuthStore } from '../../stores/authStore';
import { VoiceButton } from '../../components/voice/VoiceButton';
import { Card } from '../../components/ui/Card';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const userName = user?.user_metadata?.full_name || 'Patient';

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        className="flex-1 px-screen-padding"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => setTimeout(() => setRefreshing(false), 1000)}
          />
        }
      >
        {/* Header */}
        <View className="py-6">
          <Text className="text-headline-lg text-text dark:text-dark-text font-inter">
            Welcome back,
          </Text>
          <Text className="text-title-lg text-text dark:text-dark-text font-inter">
            {userName}
          </Text>
        </View>

        {/* Quick Actions */}
        <View className="flex-row gap-3 mb-5">
          <TouchableOpacity
            className="flex-1 bg-primary dark:bg-primary-dark rounded-xl p-4"
            onPress={() => router.push('/find-care')}
            activeOpacity={0.8}
          >
            <MagnifyingGlass color={colors.primaryForeground} size={24} />
            <Text className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md mt-3">
              Find
            </Text>
            <Text className="text-primary-foreground/70 dark:text-primary-dark-foreground/70 font-inter text-body-sm">
              Doctor
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-1 bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-xl p-4"
            onPress={() => router.push('/records')}
            activeOpacity={0.8}
          >
            <FileText color={colors.icon} size={24} />
            <Text className="text-text dark:text-dark-text font-inter font-semibold text-label-md mt-3">
              View
            </Text>
            <Text className="text-text-muted dark:text-dark-text-muted font-inter text-body-sm">
              Records
            </Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming Appointment */}
        <Card variant="default" className="mb-4">
          <Text className="text-title-md text-text dark:text-dark-text font-inter mb-3">
            Upcoming Appointment
          </Text>
          <View className="flex-row items-start gap-3">
            <View className="w-12 h-12 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center">
              <Calendar color={colors.primary} size={24} />
            </View>
            <View className="flex-1">
              <Text className="text-title-md text-text dark:text-dark-text font-inter">
                Dr. Sarah Johnson
              </Text>
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter">
                General Medicine
              </Text>
              <View className="flex-row items-center mt-2 gap-4">
                <View className="flex-row items-center gap-1">
                  <Clock color={colors.iconMuted} size={14} />
                  <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter">
                    2:30 PM
                  </Text>
                </View>
                <View className="flex-row items-center gap-1">
                  <MapPin color={colors.iconMuted} size={14} />
                  <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter">
                    Room 204
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </Card>

        {/* Stats */}
        <View className="flex-row gap-3 mb-4">
          <Card variant="muted" className="flex-1">
            <View className="flex-row items-center gap-2">
              <Stethoscope color={colors.primary} size={20} />
              <Text className="text-headline-md text-text dark:text-dark-text font-inter">3</Text>
            </View>
            <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter mt-1">
              Visits this month
            </Text>
          </Card>
          <Card variant="muted" className="flex-1">
            <View className="flex-row items-center gap-2">
              <Pill color={colors.success} size={20} />
              <Text className="text-headline-md text-text dark:text-dark-text font-inter">5</Text>
            </View>
            <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter mt-1">
              Active prescriptions
            </Text>
          </Card>
        </View>

        {/* Health Tip */}
        <Card variant="default" className="mb-8">
          <View className="flex-row items-start gap-3">
            <View className="w-10 h-10 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center">
              <Lightbulb color={colors.primary} size={20} />
            </View>
            <View className="flex-1">
              <Text className="text-label-md text-text dark:text-dark-text font-inter">
                Stay Hydrated
              </Text>
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mt-1">
                Drink at least 8 glasses of water daily to maintain optimal health.
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>
      <VoiceButton />
    </SafeAreaView>
  );
}
