import { useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Calendar,
  Clock,
  FileText,
  FirstAidKit,
  Lightbulb,
  MagnifyingGlass,
  MapPin,
  Pill,
  Stethoscope,
} from 'phosphor-react-native';
import { colors } from '../../constants/colors';
import { useAuthStore } from '../../stores/authStore';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { VoiceButton } from '../../components/voice/VoiceButton';
import { Card } from '../../components/ui/Card';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';
import { AnimatedPressable } from '../../components/animations/AnimatedPressable';
import { FadeIn, SkeletonCard, StaggerContainer } from '../../components/animations';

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
    setTimeout(() => {
      setRefreshing(false);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <FadeIn delay={0}>
          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-4">
              <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
                Welcome back
              </Text>
              <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
                {userName}
              </Text>
            </View>
            <View className="rounded-pill bg-accent-soft px-3 py-2">
              <Text className="font-inter text-label-sm font-semibold text-accent" maxFontSizeMultiplier={1.15}>
                Healthy
              </Text>
            </View>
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
            <FadeIn delay={40}>
              <Card className="rounded-xl border-border bg-surface">
                <View className="gap-5">
                  <View>
                    <Text className="font-inter text-display font-bold text-text" maxFontSizeMultiplier={1.1}>
                      Health solution{`\n`}made simple
                    </Text>
                    <Text className="mt-2 font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.25}>
                      Book care, view records, and get support from one calm place.
                    </Text>
                  </View>

                  <AnimatedPressable
                    scale={0.98}
                    hapticStyle="light"
                    onPress={() => router.push('/find-doctor')}
                    className="h-16 flex-row items-center rounded-xl border border-border bg-surface-muted px-4"
                    accessibilityRole="button"
                    accessibilityLabel="Search doctors or health packages"
                  >
                    <View className="h-11 w-11 items-center justify-center rounded-pill bg-surface">
                      <MagnifyingGlass color={colors.icon} size={22} />
                    </View>
                    <View className="ml-3 flex-1">
                      <Text className="font-inter text-label-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
                        Search Doctor
                      </Text>
                      <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                        Specialists, clinics, packages
                      </Text>
                    </View>
                  </AnimatedPressable>
                </View>
              </Card>
            </FadeIn>

            <FadeIn delay={80}>
              <View className="flex-row gap-3">
                <QuickAction
                  icon={<MagnifyingGlass color={colors.primaryForeground} size={22} weight="bold" />}
                  label="Find"
                  detail="Doctor"
                  active
                  onPress={() => router.push('/find-care')}
                />
                <QuickAction
                  icon={<FileText color={colors.icon} size={22} />}
                  label="View"
                  detail="Records"
                  onPress={() => router.push('/records')}
                />
                <QuickAction
                  icon={<FirstAidKit color={colors.icon} size={22} />}
                  label="Care"
                  detail="Support"
                  onPress={() => router.push('/care')}
                />
              </View>
            </FadeIn>

            <FadeIn delay={120}>
              <Card className="rounded-xl border-border bg-surface">
                <View className="mb-4 flex-row items-center justify-between">
                  <Text className="font-inter text-title-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                    Upcoming Appointment
                  </Text>
                  <View className="rounded-pill bg-accent px-3 py-1.5">
                    <Text className="font-inter text-micro font-semibold text-primary-foreground" maxFontSizeMultiplier={1.15}>
                      Confirmed
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-start gap-3">
                  <View className="h-12 w-12 items-center justify-center rounded-pill bg-surface-muted">
                    <Calendar color={colors.primary} size={23} weight="bold" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
                      Dr. Sarah Johnson
                    </Text>
                    <Text className="mt-0.5 font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.25}>
                      General Medicine
                    </Text>
                    <View className="mt-3 flex-row items-center gap-4">
                      <MetaItem icon={<Clock color={colors.iconMuted} size={14} />} label="2:30 PM" />
                      <MetaItem icon={<MapPin color={colors.iconMuted} size={14} />} label="Room 204" />
                    </View>
                  </View>
                </View>
              </Card>
            </FadeIn>

            <FadeIn delay={160}>
              <View className="flex-row gap-3">
                <MetricCard icon={<Stethoscope color={colors.primary} size={20} />} value="3" label="Visits this month" />
                <MetricCard icon={<Pill color={colors.success} size={20} />} value="5" label="Active prescriptions" />
              </View>
            </FadeIn>

            <FadeIn delay={200}>
              <Card className="rounded-xl border-border bg-surface">
                <View className="flex-row items-start gap-3">
                  <View className="h-10 w-10 items-center justify-center rounded-pill bg-warning-soft">
                    <Lightbulb color={colors.warning} size={20} weight="bold" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-inter text-label-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
                      Stay Hydrated
                    </Text>
                    <Text className="mt-1 font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.25}>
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
    </View>
  );
}

type QuickActionProps = {
  icon: React.ReactNode;
  label: string;
  detail: string;
  active?: boolean;
  onPress: () => void;
};

function QuickAction({ icon, label, detail, active = false, onPress }: QuickActionProps) {
  return (
    <AnimatedPressable
      scale={0.96}
      hapticStyle="light"
      className={`min-h-[96px] flex-1 rounded-xl border p-4 ${active ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${detail}`}
    >
      <View className={`h-10 w-10 items-center justify-center rounded-pill ${active ? 'bg-white/15' : 'bg-surface-muted'}`}>
        {icon}
      </View>
      <Text className={`mt-3 font-inter text-label-md font-semibold ${active ? 'text-primary-foreground' : 'text-text'}`} maxFontSizeMultiplier={1.15}>
        {label}
      </Text>
      <Text className={`font-inter text-body-sm ${active ? 'text-primary-foreground/70' : 'text-text-muted'}`} maxFontSizeMultiplier={1.15}>
        {detail}
      </Text>
    </AnimatedPressable>
  );
}

type MetaItemProps = {
  icon: React.ReactNode;
  label: string;
};

function MetaItem({ icon, label }: MetaItemProps) {
  return (
    <View className="flex-row items-center gap-1">
      {icon}
      <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </View>
  );
}

type MetricCardProps = {
  icon: React.ReactNode;
  value: string;
  label: string;
};

function MetricCard({ icon, value, label }: MetricCardProps) {
  return (
    <Card className="flex-1 rounded-xl border-border bg-surface">
      <View className="flex-row items-center gap-2">
        <View className="h-9 w-9 items-center justify-center rounded-pill bg-surface-muted">{icon}</View>
        <Text className="font-inter text-headline-md font-bold text-text" maxFontSizeMultiplier={1.15}>
          {value}
        </Text>
      </View>
      <Text className="mt-2 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </Card>
  );
}
