import { colors } from '../../constants/colors';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, CaretRight } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState } from '@khanect/shared';
import { format } from 'date-fns';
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
import { FadeIn, StaggerContainer, SkeletonCard } from '../../components/animations';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';

const categoryIcons: Record<MedicalRecord['category'], string> = {
  'Lab Results': 'LAB',
  Prescription: 'RX',
  Imaging: 'IMG',
  Report: 'DOC',
};

function ClinicalSummaryCard({ state }: { state: ClinicalSummaryCardState }) {
  const toneClasses: Record<ClinicalSummaryCardState['kind'], string> = {
    loading: 'border-info-soft dark:border-info-dark-soft bg-info-soft dark:bg-info-dark-soft',
    ready: 'border-success-soft dark:border-success-dark-soft bg-success-soft dark:bg-success-dark-soft',
    'consent-required': 'border-warning-soft dark:border-warning-dark-soft bg-warning-soft dark:bg-warning-dark-soft',
    unavailable: 'border-border dark:border-border-dark bg-surface dark:bg-surface-dark',
    error: 'border-error-soft dark:border-error-dark-soft bg-error-soft dark:bg-error-dark-soft',
  };

  return (
    <View className={`mb-5 rounded-xl border p-5 ${toneClasses[state.kind]}`}>
      <View className="gap-2">
        <Text className="text-title-lg text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>{state.title}</Text>
        <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>{state.description}</Text>
      </View>

      {state.kind === 'ready' ? (
        <View className="mt-4 gap-4">
          <View className="rounded-xl bg-surface dark:bg-surface-dark p-4 border border-border dark:border-border-dark">
            <Text className="text-label-sm text-success dark:text-success font-inter uppercase tracking-wide">Read-only overview</Text>
            <Text className="mt-2 text-body-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.3}>{state.summary.summary}</Text>
          </View>

          {state.highlights.length > 0 ? (
            <View className="flex-row flex-wrap gap-2">
              {state.highlights.map((highlight) => (
                <Chip key={highlight} size="sm">{highlight}</Chip>
              ))}
            </View>
          ) : null}

          {state.metadata.length > 0 ? (
            <View className="flex-row flex-wrap gap-3">
              {state.metadata.map((entry) => (
                <Text key={entry} className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>{entry}</Text>
              ))}
            </View>
          ) : null}

          <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>{state.summary.disclaimer}</Text>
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
    try { await loadRecords(); } finally { setRefreshing(false); }
  }, [loadRecords]);

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'All') return records;
    return records.filter((record) => record.category === activeFilter);
  }, [activeFilter, records]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {isOffline && <OfflineBanner />}

      <ScrollView
        className="flex-1 px-screen-padding"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <FadeIn delay={0}>
          <View className="py-6 flex-row items-center justify-between">
            <Text className="text-headline-lg text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>Medical Records</Text>
            <AnimatedPressable
              scale={0.9}
              className="bg-primary dark:bg-primary-dark rounded-full p-2.5"
              onPress={() => router.push('/records/upload')}
              accessibilityRole="button"
              accessibilityLabel="Upload new record"
            >
              <Plus color={colors.primaryForeground} size={24} />
            </AnimatedPressable>
          </View>
        </FadeIn>

        <FadeIn delay={60}>
          <ClinicalSummaryCard state={clinicalSummaryState} />
        </FadeIn>

        <FadeIn delay={100}>
          <View className="mb-4 flex-row gap-2">
            {(['All', 'Lab Results', 'Prescription', 'Imaging'] as const).map((filterName) => (
              <AnimatedPressable
                key={filterName}
                onPress={() => { haptics.light(); setActiveFilter(filterName); }}
                scale={0.95}
                hapticStyle="light"
                className={`rounded-full px-4 py-2 ${
                  activeFilter === filterName
                    ? 'bg-primary dark:bg-primary-dark'
                    : 'border border-border dark:border-border-dark bg-surface dark:bg-surface-dark'
                }`}
                accessibilityRole="button"
                accessibilityLabel={`Filter by ${filterName}`}
                accessibilityState={{ selected: activeFilter === filterName }}
              >
                <Text className={`font-inter font-semibold text-label-sm ${activeFilter === filterName ? 'text-primary-foreground dark:text-primary-dark-foreground' : 'text-text dark:text-dark-text'}`} maxFontSizeMultiplier={1.2}>
                  {filterName}
                </Text>
              </AnimatedPressable>
            ))}
          </View>
        </FadeIn>

        <View className="mb-6">
          {isLoading ? (
            <StaggerContainer staggerDelay={100}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </StaggerContainer>
          ) : (
            <>
              {filteredRecords.map((record, index) => (
                <FadeIn key={record.id} delay={index * 60} translateY={10}>
                  <AnimatedPressable
                    scale={0.97}
                    hapticStyle="light"
                    className="mb-3"
                    accessibilityRole="button"
                    accessibilityLabel={`${record.title}, ${record.category}`}
                  >
                    <Card variant="default" className="flex-row items-center">
                      <View className="mr-3 h-12 w-12 items-center justify-center rounded-xl bg-surface-muted dark:bg-surface-dark-muted">
                        <Text className="text-label-sm text-text-muted dark:text-dark-text-muted font-inter">{categoryIcons[record.category]}</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-title-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>{record.title}</Text>
                        <View className="mt-1 flex-row items-center gap-2">
                          <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>{record.category}</Text>
                          <Text className="text-text-subtle dark:text-dark-text-subtle">|</Text>
                          <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>{format(new Date(record.uploadedAt), 'MMM d, yyyy')}</Text>
                        </View>
                      </View>
                      <CaretRight color={colors.iconMuted} size={20} />
                    </Card>
                  </AnimatedPressable>
                </FadeIn>
              ))}

              {filteredRecords.length === 0 && (
                <EmptyState persona="patient" title="Nothing here yet" body="No records available offline for this filter." />
              )}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
