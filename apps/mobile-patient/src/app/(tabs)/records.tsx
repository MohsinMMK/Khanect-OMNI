import { colors } from '../../constants/colors';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, CaretRight } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, SurfaceCard } from '@khanect/shared';
import { format } from 'date-fns';
import {
  fetchMedicalRecords,
  fetchPatientClinicalSummary,
  type MedicalRecord,
} from '../../lib/api';
import {
  LOADING_CLINICAL_SUMMARY_STATE,
  loadClinicalSummaryCardState,
  resolvePatientRecordId,
  type ClinicalSummaryCardState,
} from '../../lib/clinical-summary';
import { useAuthStore } from '../../stores/authStore';
import { PatientScreenShell } from '../../components/patient-screen-shell';

const categoryIcons: Record<MedicalRecord['category'], string> = {
  'Lab Results': 'LAB',
  Prescription: 'RX',
  Imaging: 'IMG',
  Report: 'DOC',
};

function ClinicalSummaryCard({ state }: { state: ClinicalSummaryCardState }) {
  const toneClasses: Record<ClinicalSummaryCardState['kind'], string> = {
    loading: 'border-blue-100 bg-blue-50',
    ready: 'border-emerald-100 bg-emerald-50',
    'consent-required': 'border-amber-200 bg-amber-50',
    unavailable: 'border-gray-200 bg-white',
    error: 'border-rose-200 bg-rose-50',
  };

  return (
    <View className={`mb-5 rounded-3xl border p-5 ${toneClasses[state.kind]}`}>
      <View className="gap-2">
        <Text className="text-lg font-semibold text-gray-900">{state.title}</Text>
        <Text className="text-sm leading-6 text-gray-600">{state.description}</Text>
      </View>

      {state.kind === 'ready' ? (
        <View className="mt-4 gap-4">
          <View className="rounded-2xl bg-white/80 p-4">
            <Text className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Read-only overview
            </Text>
            <Text className="mt-2 text-sm leading-6 text-gray-700">{state.summary.summary}</Text>
          </View>

          {state.highlights.length > 0 ? (
            <View className="flex-row flex-wrap gap-2">
              {state.highlights.map((highlight) => (
                <View key={highlight} className="rounded-full bg-white px-3 py-2">
                  <Text className="text-xs font-medium text-gray-700">{highlight}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {state.metadata.length > 0 ? (
            <View className="flex-row flex-wrap gap-3">
              {state.metadata.map((entry) => (
                <Text key={entry} className="text-xs text-gray-500">
                  {entry}
                </Text>
              ))}
            </View>
          ) : null}

          <Text className="text-xs leading-5 text-gray-500">{state.summary.disclaimer}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function RecordsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'All' | MedicalRecord['category']>('All');
  const [clinicalSummaryState, setClinicalSummaryState] =
    useState<ClinicalSummaryCardState>(LOADING_CLINICAL_SUMMARY_STATE);

  const patientRecordId = useMemo(() => resolvePatientRecordId(user), [user]);

  const loadRecords = useCallback(async () => {
    const [nextRecords, nextClinicalSummaryState] = await Promise.all([
      fetchMedicalRecords(),
      loadClinicalSummaryCardState(patientRecordId, fetchPatientClinicalSummary),
    ]);

    setRecords(nextRecords);
    setClinicalSummaryState(nextClinicalSummaryState);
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
    if (activeFilter === 'All') {
      return records;
    }
    return records.filter((record) => record.category === activeFilter);
  }, [activeFilter, records]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <PatientScreenShell title="Medical Records">
        <View className="flex-row items-center justify-between pb-6">
          <TouchableOpacity className="rounded-full bg-primary p-2" onPress={() => router.push('/records/upload')}>
            <Plus color={colors.primaryForeground} size={24} />
          </TouchableOpacity>
        </View>

        <ClinicalSummaryCard state={clinicalSummaryState} />

        <View className="mb-4 flex-row gap-2">
          {(['All', 'Lab Results', 'Prescription', 'Imaging'] as const).map((filterName, index) => (
            <TouchableOpacity
              key={filterName}
              onPress={() => setActiveFilter(filterName)}
              className={`rounded-full px-4 py-2 ${
                activeFilter === filterName || (index === 0 && activeFilter === 'All')
                  ? 'bg-primary'
                  : 'border border-gray-200 bg-white'
              }`}
            >
              <Text className={`font-medium ${activeFilter === filterName ? 'text-white' : 'text-gray-700'}`}>
                {filterName}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="mb-6">
          {filteredRecords.map((record) => (
            <TouchableOpacity key={record.id}>
            <SurfaceCard persona="patient" style={{ marginBottom: 12 }}>
              <View className="mr-3 h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
                <Text className="text-xs font-semibold text-gray-600">{categoryIcons[record.category]}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">{record.title}</Text>
                <View className="mt-1 flex-row items-center gap-2">
                  <Text className="text-sm text-gray-500">{record.category}</Text>
                  <Text className="text-gray-300">|</Text>
                  <Text className="text-sm text-gray-500">{format(new Date(record.uploadedAt), 'MMM d, yyyy')}</Text>
                </View>
              </View>
              <CaretRight color={colors.mutedForeground} size={20} />
            </SurfaceCard>
            </TouchableOpacity>
          ))}

          {filteredRecords.length === 0 ? (
            <EmptyState
              persona="patient"
              title="Nothing here yet"
              body="No records available offline for this filter."
            />
          ) : null}
        </View>
        </PatientScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
