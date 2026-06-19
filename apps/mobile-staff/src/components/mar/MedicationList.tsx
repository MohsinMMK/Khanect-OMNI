import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as Haptics from 'expo-haptics';
import { EmptyState } from '@khanect/shared/mobile-ui';
import type { PatientMedication } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';
import {
  useMarkMedicationAdministeredWithOfflineFallback,
  usePatientMedicationsWithOfflineFallback,
} from '../../lib/hooks/useOfflineAwareStaffMutations';

const runtime = createMobileStaffRuntime();

interface MedicationListProps {
  patientId: string;
}

export function MedicationList({ patientId }: MedicationListProps) {
  const { data, isLoading, refetch } = usePatientMedicationsWithOfflineFallback(runtime, patientId);
  const { administer } = useMarkMedicationAdministeredWithOfflineFallback(runtime, patientId);

  const medications = data?.medications ?? [];
  const warning = data?.warning;

  const handleToggle = async (medication: PatientMedication) => {
    if (medication.status === 'administered') return;

    try {
      await administer(medication.id, patientId);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await refetch();
    } catch {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  if (isLoading) {
    return (
      <View className="py-8 items-center">
        <ActivityIndicator size="small" color="#f54e00" />
      </View>
    );
  }

  if (medications.length === 0) {
    return (
      <EmptyState persona="staff" title="No active items" body="No medications prescribed." />
    );
  }

  return (
    <FlatList
      data={medications}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: 24 }}
      renderItem={({ item }) => (
        <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
          <Text className="text-gray-900 font-semibold text-lg">{item.name}</Text>
          <Text className="text-gray-600 text-sm mt-1">
            {[item.dosage, item.frequency, item.route].filter(Boolean).join(' • ') || 'No dosage info'}
          </Text>
          <Text className="text-gray-500 text-xs mt-1">
            Prescriber: {item.prescriberName || 'Unknown'}
          </Text>

          <TouchableOpacity
            onPress={() => handleToggle(item)}
            className={`self-start mt-3 px-3 py-1.5 rounded-full ${
              item.status === 'administered' ? 'bg-success-subtle' : 'bg-gray-100'
            }`}
            disabled={item.status === 'administered'}
          >
            <Text
              className={`text-xs font-medium ${
                item.status === 'administered' ? 'text-success' : 'text-gray-700'
              }`}
            >
              {item.status === 'administered' ? 'Administered' : 'Mark Administered'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
      ListHeaderComponent={
        warning ? (
          <View className="bg-yellow-50 p-3 rounded-xl mb-4">
            <Text className="text-yellow-800 text-sm">{warning}</Text>
          </View>
        ) : null
      }
    />
  );
}