import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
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
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { VoiceButton } from '../../components/voice/VoiceButton';
import { Card } from '../../components/ui/Card';
import { GradientScreen, GlassSurface } from '../../components/ui';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';
import { AnimatedPressable } from '../../components/animations/AnimatedPressable';
import { FadeIn, StaggerContainer, SkeletonCard } from '../../components/animations';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { isOffline } = useNetworkStatus();
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const userName = user?.user_metadata?.full_name || 'Patient';

  const onRefresh = async () => {
    setRefreshing(true);
    setIsLoading(true);
    // Simulate data fetch
    setTimeout(() => {
      setRefreshing(false);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <GradientScreen>
      {isOffline && <OfflineBanner />}

      <ScrollView
        className="flex-1 px-screen-padding"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <FadeIn delay={0}>
          <View className="py-6">
            <Text
              className="text-headline-lg text-text dark:text-dark-text font-inter"
              maxFontSizeMultiplier={1.3}
            >
              Welcome back,
            </Text>
            <Text
              className="text-title-lg text-text dark:text-dark-text font-inter"
              maxFontSizeMultiplier={1.3}
            >
              {userName}
            </Text>
          </View>
        </FadeIn>

        {isLoading ? (
          <StaggerContainer staggerDelay={100}>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </StaggerContainer>
        ) : (
          <>
            {/* Liquid glass hero search */}
            <FadeIn delay={40}>
              <GlassSurface variant="card" className="mb-5">
                <View className="p-4">
                  <Text className="text-display text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.15}>
                    Health solution{`\n`}made simple 🧑‍⚕️
                  </Text>
                  <AnimatedPressable
                    scale={0.97}
                    hapticStyle="light"
                    onPress={() => router.push('/find-doctor')}
                    className="mt-5 h-16 rounded-xl bg-white/80 dark:bg-surface-dark/80 border border-white/80 dark:border-border-dark px-4 flex-row items-center"
                    accessibilityRole="button"
                    accessibilityLabel="Search doctors or health packages"
                  >
                    <MagnifyingGlass color={colors.icon} size={28} />
                    <Text className="ml-3 text-body-lg text-text-subtle dark:text-dark-text-subtle font-inter">Search Doctor</Text>
                  </AnimatedPressable>
                </View>
              </GlassSurface>
            </FadeIn>

            {/* Quick Actions */}
            <FadeIn delay={60}>
              <View className="flex-row gap-3 mb-5">
                <AnimatedPressable
                  scale={0.95}
                  hapticStyle="light"
                  className="flex-1 rounded-xl p-4 overflow-hidden"
                  onPress={() => router.push('/find-care')}
                  accessibilityRole="button"
                  accessibilityLabel="Find a doctor"
                >
                  <LinearGradient colors={['#2D90FF', '#6B5BFF', '#6CE2FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} className="absolute inset-0" />
                  <MagnifyingGlass color={colors.primaryForeground} size={24} />
                  <Text
                    className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md mt-3"
                    maxFontSizeMultiplier={1.2}
                  >
                    Find
                  </Text>
                  <Text
                    className="text-primary-foreground/70 dark:text-primary-dark-foreground/70 font-inter text-body-sm"
                    maxFontSizeMultiplier={1.2}
                  >
                    Doctor
                  </Text>
                </AnimatedPressable>

                <AnimatedPressable
                  scale={0.95}
                  hapticStyle="light"
                  className="flex-1 bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-xl p-4"
                  onPress={() => router.push('/records')}
                  accessibilityRole="button"
                  accessibilityLabel="View medical records"
                >
                  <FileText color={colors.icon} size={24} />
                  <Text
                    className="text-text dark:text-dark-text font-inter font-semibold text-label-md mt-3"
                    maxFontSizeMultiplier={1.2}
                  >
                    View
                  </Text>
                  <Text
                    className="text-text-muted dark:text-dark-text-muted font-inter text-body-sm"
                    maxFontSizeMultiplier={1.2}
                  >
                    Records
                  </Text>
                </AnimatedPressable>
              </View>
            </FadeIn>

            {/* Upcoming Appointment */}
            <FadeIn delay={120}>
              <Card variant="gradient" className="mb-4">
                <Text
                  className="text-title-md text-text dark:text-dark-text font-inter mb-3"
                  maxFontSizeMultiplier={1.2}
                >
                  Upcoming Appointment
                </Text>
                <View className="flex-row items-start gap-3">
                  <View className="w-12 h-12 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center">
                    <Calendar color={colors.primary} size={24} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="text-title-md text-text dark:text-dark-text font-inter"
                      maxFontSizeMultiplier={1.2}
                    >
                      Dr. Sarah Johnson
                    </Text>
                    <Text
                      className="text-body-md text-text-muted dark:text-dark-text-muted font-inter"
                      maxFontSizeMultiplier={1.3}
                    >
                      General Medicine
                    </Text>
                    <View className="flex-row items-center mt-2 gap-4">
                      <View className="flex-row items-center gap-1">
                        <Clock color={colors.iconMuted} size={14} />
                        <Text
                          className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter"
                          maxFontSizeMultiplier={1.3}
                        >
                          2:30 PM
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-1">
                        <MapPin color={colors.iconMuted} size={14} />
                        <Text
                          className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter"
                          maxFontSizeMultiplier={1.3}
                        >
                          Room 204
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            </FadeIn>

            {/* Stats */}
            <FadeIn delay={180}>
              <View className="flex-row gap-3 mb-4">
                <Card variant="muted" className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Stethoscope color={colors.primary} size={20} />
                    <Text
                      className="text-headline-md text-text dark:text-dark-text font-inter"
                      maxFontSizeMultiplier={1.2}
                    >
                      3
                    </Text>
                  </View>
                  <Text
                    className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter mt-1"
                    maxFontSizeMultiplier={1.3}
                  >
                    Visits this month
                  </Text>
                </Card>
                <Card variant="muted" className="flex-1">
                  <View className="flex-row items-center gap-2">
                    <Pill color={colors.success} size={20} />
                    <Text
                      className="text-headline-md text-text dark:text-dark-text font-inter"
                      maxFontSizeMultiplier={1.2}
                    >
                      5
                    </Text>
                  </View>
                  <Text
                    className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter mt-1"
                    maxFontSizeMultiplier={1.3}
                  >
                    Active prescriptions
                  </Text>
                </Card>
              </View>
            </FadeIn>

            {/* Health Tip */}
            <FadeIn delay={240}>
              <Card variant="glass" className="mb-8">
                <View className="flex-row items-start gap-3">
                  <View className="w-10 h-10 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center">
                    <Lightbulb color={colors.primary} size={20} />
                  </View>
                  <View className="flex-1">
                    <Text
                      className="text-label-md text-text dark:text-dark-text font-inter"
                      maxFontSizeMultiplier={1.2}
                    >
                      Stay Hydrated
                    </Text>
                    <Text
                      className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mt-1"
                      maxFontSizeMultiplier={1.3}
                    >
                      Drink at least 8 glasses of water daily to maintain optimal health.
                    </Text>
                  </View>
                </View>
              </Card>
            </FadeIn>
          </>
        )}
      </ScrollView>
      <VoiceButton />
    </GradientScreen>
  );
}
