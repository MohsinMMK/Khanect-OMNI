import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { EmptyState } from '@khanect/shared/mobile-ui';
import type { PatientMedication } from '@khanect/data-layer';
import { fetchMedications, markMedicationAdministered } from '../../lib/api';

interface MedicationListProps {
  patientId: string;
}

export function MedicationList({ patientId }: MedicationListProps) {
  const [medications, setMedications] = useState<PatientMedication[]>([]);
  const [warning, setWarning] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchMedications(patientId);
        if (!cancelled) {
          setMedications(data);
          // fetchMedications returns PatientMedication[] directly (not a wrapper with warning)
          // The api.ts fetchMedications signature says Promise<PatientMedication[]>
          setWarning(undefined);
        }
      } catch (error) {
        if (!cancelled) {
          setMedications([]);
          setWarning(undefined);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [patientId]);

  const handleToggle = async (medication: PatientMedication) => {
    if (medication.status === 'administered') return;

    // Optimistic update
    setMedications((prev) =>
      prev.map((m) => (m.id === medication.id ? { ...m, status: 'administered' as const } : m))
    );

    try {
      await markMedicationAdministered(medication.id, patientId);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      // If it fails, the api wrapper queues sync; keep optimistic state
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  if (!isLoading && medications.length === 0) {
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
