import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { formatDistanceToNow } from 'date-fns';
import { CaretRight, FileText, Flask, Heart, Calendar } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@khanect/shared';
import { colors } from '../../constants/colors';
import { fetchPatientClinicalSummary } from '../../lib/api';
import {
  LOADING_CLINICAL_SUMMARY_STATE,
  loadClinicalSummaryCardState,
  type ClinicalSummaryCardState,
} from '../../lib/clinical-summary';
import { getMyVitals, getMyLabResults, getMyTimeline } from '../../lib/api/patient-self';
import { buildPhiCacheKey, getCachedData } from '../../db/secureCache';
import { useAuthStore } from '../../stores/authStore';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useHaptics } from '../../hooks/useHaptics';
import { Card } from '../../components/ui/Card';
import { AnimatedPressable } from '../../components/animations/AnimatedPressable';
import { FadeIn, SkeletonCard, StaggerContainer } from '../../components/animations';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';
import type { Vital, LabResult, TimelineEvent } from '../../lib/api/patient-self';

const summaryToneClasses: Record<ClinicalSummaryCardState['kind'], string> = {
  loading: 'border-border bg-surface',
  ready: 'border-border bg-surface',
  'consent-required': 'border-warning-soft bg-warning-soft',
  unavailable: 'border-border bg-surface',
  error: 'border-error-soft bg-error-soft',
};

function ClinicalSummaryCard({ state }: { state: ClinicalSummaryCardState }) {
  const isReady = state.kind === 'ready';

  return (
    <View className={`rounded-xl border p-5 ${summaryToneClasses[state.kind]}`}>
      <View className="flex-row items-start gap-3">
        <View className={`h-11 w-11 items-center justify-center rounded-pill ${isReady ? 'bg-accent-soft' : 'bg-surface-muted'}`}>
          <FileText color={isReady ? colors.accent : colors.iconMuted} size={21} weight={isReady ? 'bold' : 'regular'} />
        </View>
        <View className="flex-1">
          <Text className="font-inter text-title-lg font-bold text-text" maxFontSizeMultiplier={1.2}>
            {state.title}
          </Text>
          <Text className="mt-1 font-inter text-body-md text-text-muted" maxFontSizeMultiplier={1.25}>
            {state.description}
          </Text>
        </View>
      </View>

      {isReady ? (
        <View className="mt-4 gap-4">
          <View className="rounded-xl border border-border bg-surface-muted p-4">
            <Text className="font-inter text-label-sm font-semibold uppercase tracking-wide text-accent">Read-only overview</Text>
            <Text className="mt-2 font-inter text-body-md text-text" maxFontSizeMultiplier={1.25}>
              {state.summary.summary}
            </Text>
          </View>

          {state.highlights.length > 0 ? (
            <View className="flex-row flex-wrap gap-2">
              {state.highlights.map((highlight) => (
                <View key={highlight} className="rounded-pill bg-accent-soft px-3 py-1">
                  <Text className="font-inter text-label-sm font-semibold text-accent">{highlight}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {state.metadata.length > 0 ? (
            <View className="flex-row flex-wrap gap-3">
              {state.metadata.map((entry) => (
                <Text key={entry} className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.25}>
                  {entry}
                </Text>
              ))}
            </View>
          ) : null}

          <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.25}>
            {state.summary.disclaimer}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

interface RecordSummaryCardProps {
  icon: React.ReactNode;
  title: string;
  count: number;
  lastUpdated: string | null;
  onPress: () => void;
  accentColor: string;
}

function RecordSummaryCard({ icon, title, count, lastUpdated, onPress, accentColor }: RecordSummaryCardProps) {
  return (
    <AnimatedPressable
      scale={0.98}
      hapticStyle="light"
      className="rounded-xl border border-border bg-surface p-4"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View className="flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-pill" style={{ backgroundColor: `${accentColor}15` }}>
          {icon}
        </View>
        <View className="flex-1">
          <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
            {title}
          </Text>
          <Text className="mt-0.5 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
            {count} {count === 1 ? 'entry' : 'entries'}
            {lastUpdated ? ` · Updated ${lastUpdated}` : ''}
          </Text>
        </View>
        <CaretRight size={20} color={colors.iconMuted} />
      </View>
    </AnimatedPressable>
  );
}

export default function RecordsScreen() {
  const router = useRouter();
  const patientId = useAuthStore((state) => state.patientId);
  const { isOffline } = useNetworkStatus();
  const haptics = useHaptics();
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [clinicalSummaryState, setClinicalSummaryState] = useState<ClinicalSummaryCardState>(LOADING_CLINICAL_SUMMARY_STATE);
  const [vitalsCount, setVitalsCount] = useState(0);
  const [labsCount, setLabsCount] = useState(0);
  const [timelineCount, setTimelineCount] = useState(0);
  const [vitalsUpdated, setVitalsUpdated] = useState<string | null>(null);
  const [labsUpdated, setLabsUpdated] = useState<string | null>(null);
  const [timelineUpdated, setTimelineUpdated] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setIsLoading(true);
    try {
      const [clinicalState] = await Promise.all([
        loadClinicalSummaryCardState(patientId, fetchPatientClinicalSummary),
      ]);
      setClinicalSummaryState(clinicalState);
    } catch {
      setClinicalSummaryState(LOADING_CLINICAL_SUMMARY_STATE);
    }

    // Load counts from cache (fast, offline-capable)
    const vitalsKey = buildPhiCacheKey('vitals', patientId);
    const labsKey = buildPhiCacheKey('labs', patientId);
    const timelineKey = buildPhiCacheKey('timeline', patientId);
    if (vitalsKey && labsKey && timelineKey) {
      const [vCached, lCached, tCached] = await Promise.all([
        getCachedData<Vital[]>(vitalsKey),
        getCachedData<LabResult[]>(labsKey),
        getCachedData<TimelineEvent[]>(timelineKey),
      ]);
      setVitalsCount(vCached?.length ?? 0);
      setLabsCount(lCached?.length ?? 0);
      setTimelineCount(tCached?.length ?? 0);
    }

    // Try to refresh from network
    if (!isOffline) {
      try {
        const [vitals, labs, timeline] = await Promise.all([
          getMyVitals().catch(() => [] as Vital[]),
          getMyLabResults().catch(() => [] as LabResult[]),
          getMyTimeline().catch(() => [] as TimelineEvent[]),
        ]);
        setVitalsCount(vitals.length);
        setLabsCount(labs.length);
        setTimelineCount(timeline.length);
        setVitalsUpdated(formatDistanceToNow(new Date(), { addSuffix: false }));
        setLabsUpdated(formatDistanceToNow(new Date(), { addSuffix: false }));
        setTimelineUpdated(formatDistanceToNow(new Date(), { addSuffix: false }));
      } catch {
        // Keep cached counts on network error
      }
    }

    setIsLoading(false);
  }, [patientId, isOffline]);

  useEffect(() => {
    setClinicalSummaryState(LOADING_CLINICAL_SUMMARY_STATE);
    void loadSummary();
  }, [loadSummary]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadSummary();
    } finally {
      setRefreshing(false);
    }
  }, [loadSummary]);

  const totalEntries = vitalsCount + labsCount + timelineCount;

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        testID="records-content"
      >
        <FadeIn delay={0}>
          <View className="flex-row items-start justify-between gap-4">
            <View className="flex-1">
              <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
                Your health library
              </Text>
              <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25} testID="records-header">
                Medical Records
              </Text>
            </View>
          </View>
        </FadeIn>

        <FadeIn delay={50}>
          <View className="flex-row gap-3">
            <SummaryCard label="Entries" value={String(totalEntries)} active />
            <SummaryCard label="Status" value={isOffline ? 'Offline' : 'Live'} />
          </View>
        </FadeIn>

        <FadeIn delay={80}>
          <ClinicalSummaryCard state={clinicalSummaryState} />
        </FadeIn>

        <View className="gap-3">
          {isLoading ? (
            <StaggerContainer staggerDelay={100}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </StaggerContainer>
          ) : (
            <>
              <FadeIn delay={0}>
                <RecordSummaryCard
                  icon={<Heart size={24} color={colors.error} weight="fill" />}
                  title="Vitals"
                  count={vitalsCount}
                  lastUpdated={vitalsUpdated}
                  onPress={() => router.push('/care/vitals')}
                  accentColor={colors.error}
                />
              </FadeIn>
              <FadeIn delay={50}>
                <RecordSummaryCard
                  icon={<Flask size={24} color={colors.accent} />}
                  title="Lab Results"
                  count={labsCount}
                  lastUpdated={labsUpdated}
                  onPress={() => router.push('/care/labs')}
                  accentColor={colors.accent}
                />
              </FadeIn>
              <FadeIn delay={100}>
                <RecordSummaryCard
                  icon={<Calendar size={24} color={colors.primary} />}
                  title="Health Timeline"
                  count={timelineCount}
                  lastUpdated={timelineUpdated}
                  onPress={() => router.push('/care/timeline')}
                  accentColor={colors.primary}
                />
              </FadeIn>

              {totalEntries === 0 ? (
                <View className="rounded-xl border border-border bg-surface p-4">
                  <EmptyState persona="patient" title="Nothing here yet" body="No records available. Pull down to refresh or check back after your next visit." />
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryCard({ label, value, active = false }: { label: string; value: string; active?: boolean }) {
  return (
    <View className={`flex-1 rounded-xl border p-4 ${active ? 'border-primary bg-primary' : 'border-border bg-surface'}`}>
      <Text className={`font-inter text-headline-md font-bold ${active ? 'text-primary-foreground' : 'text-text'}`} maxFontSizeMultiplier={1.15}>
        {value}
      </Text>
      <Text className={`mt-1 font-inter text-body-sm ${active ? 'text-primary-foreground/70' : 'text-text-muted'}`} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </View>
  );
}
