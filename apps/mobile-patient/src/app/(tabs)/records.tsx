import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { format } from 'date-fns';
import { CaretRight, FileText, Plus } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@khanect/shared';
import { colors } from '../../constants/colors';
import { fetchMedicalRecords, fetchPatientClinicalSummary, type MedicalRecord } from '../../lib/api';
import {
  LOADING_CLINICAL_SUMMARY_STATE,
  loadClinicalSummaryCardState,
  resolvePatientRecordId,
  type ClinicalSummaryCardState,
} from '../../lib/clinical-summary';
import { useAuthStore } from '../../stores/authStore';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { useHaptics } from '../../hooks/useHaptics';
import { Card } from '../../components/ui/Card';
import { Chip } from '../../components/ui/Chip';
import { AnimatedPressable } from '../../components/animations/AnimatedPressable';
import { FadeIn, SkeletonCard, StaggerContainer } from '../../components/animations';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';

const categoryIcons: Record<MedicalRecord['category'], string> = {
  'Lab Results': 'LAB',
  Prescription: 'RX',
  Imaging: 'IMG',
  Report: 'DOC',
};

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
                <Chip key={highlight} size="sm">
                  {highlight}
                </Chip>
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

export default function RecordsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { isOffline } = useNetworkStatus();
  const haptics = useHaptics();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'All' | MedicalRecord['category']>('All');
  const [clinicalSummaryState, setClinicalSummaryState] = useState<ClinicalSummaryCardState>(LOADING_CLINICAL_SUMMARY_STATE);

  const patientRecordId = useMemo(() => resolvePatientRecordId(user), [user]);

  const loadRecords = useCallback(async () => {
    setIsLoading(true);
    const [nextRecords, nextClinicalSummaryState] = await Promise.all([
      fetchMedicalRecords(),
      loadClinicalSummaryCardState(patientRecordId, fetchPatientClinicalSummary),
    ]);
    setRecords(nextRecords);
    setClinicalSummaryState(nextClinicalSummaryState);
    setIsLoading(false);
  }, [patientRecordId]);

  useEffect(() => {
    setClinicalSummaryState(LOADING_CLINICAL_SUMMARY_STATE);
    void loadRecords();
  }, [loadRecords]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadRecords();
    } finally {
      setRefreshing(false);
    }
  }, [loadRecords]);

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'All') return records;
    return records.filter((record) => record.category === activeFilter);
  }, [activeFilter, records]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      <ScrollView
        className="flex-1 px-screen-padding"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 16 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <FadeIn delay={0}>
          <View className="flex-row items-start justify-between gap-4">
            <View className="flex-1">
              <Text className="font-inter text-body-sm font-semibold text-text-muted" maxFontSizeMultiplier={1.2}>
                Your health library
              </Text>
              <Text className="mt-1 font-inter text-headline-lg font-bold text-text" maxFontSizeMultiplier={1.25}>
                Medical Records
              </Text>
            </View>
            <AnimatedPressable
              scale={0.92}
              className="h-12 w-12 items-center justify-center rounded-pill bg-primary"
              onPress={() => router.push('/records/upload')}
              accessibilityRole="button"
              accessibilityLabel="Upload new record"
            >
              <Plus color={colors.primaryForeground} size={23} weight="bold" />
            </AnimatedPressable>
          </View>
        </FadeIn>

        <FadeIn delay={50}>
          <View className="flex-row gap-3">
            <SummaryCard label="Records" value={String(records.length)} active />
            <SummaryCard label="Filter" value={activeFilter === 'All' ? 'All' : categoryIcons[activeFilter]} />
          </View>
        </FadeIn>

        <FadeIn delay={80}>
          <ClinicalSummaryCard state={clinicalSummaryState} />
        </FadeIn>

        <FadeIn delay={110}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {(['All', 'Lab Results', 'Prescription', 'Imaging'] as const).map((filterName) => {
              const isActive = activeFilter === filterName;
              return (
                <AnimatedPressable
                  key={filterName}
                  onPress={() => {
                    haptics.light();
                    setActiveFilter(filterName);
                  }}
                  scale={0.96}
                  hapticStyle="light"
                  className={`rounded-pill px-4 py-2.5 ${isActive ? 'bg-primary' : 'border border-border bg-surface'}`}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${filterName}`}
                  accessibilityState={{ selected: isActive }}
                >
                  <Text className={`font-inter text-label-sm font-semibold ${isActive ? 'text-primary-foreground' : 'text-text'}`} maxFontSizeMultiplier={1.15}>
                    {filterName}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </ScrollView>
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
              {filteredRecords.map((record, index) => (
                <FadeIn key={record.id} delay={index * 50} translateY={10}>
                  <RecordRow record={record} />
                </FadeIn>
              ))}

              {filteredRecords.length === 0 ? (
                <View className="rounded-xl border border-border bg-surface p-4">
                  <EmptyState persona="patient" title="Nothing here yet" body="No records available offline for this filter." />
                </View>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function RecordRow({ record }: { record: MedicalRecord }) {
  return (
    <AnimatedPressable
      scale={0.98}
      hapticStyle="light"
      accessibilityRole="button"
      accessibilityLabel={`${record.title}, ${record.category}`}
    >
      <Card className="rounded-xl border-border bg-surface">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-xl bg-surface-muted">
            <Text className="font-inter text-label-sm font-semibold text-text-muted">{categoryIcons[record.category]}</Text>
          </View>
          <View className="flex-1">
            <Text className="font-inter text-title-md font-semibold text-text" maxFontSizeMultiplier={1.2}>
              {record.title}
            </Text>
            <View className="mt-1 flex-row items-center gap-2">
              <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                {record.category}
              </Text>
              <Text className="text-text-subtle">|</Text>
              <Text className="font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                {format(new Date(record.uploadedAt), 'MMM d, yyyy')}
              </Text>
            </View>
          </View>
          <CaretRight color={colors.iconMuted} size={20} />
        </View>
      </Card>
    </AnimatedPressable>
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
