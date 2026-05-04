import { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { EmptyState } from '@khanect/shared/mobile-ui';
import type { PatientDiagnosis } from '@khanect/data-layer';
import { fetchDiagnoses } from '../../lib/api';

interface DiagnosisListProps {
  patientId: string;
}

export function DiagnosisList({ patientId }: DiagnosisListProps) {
  const [diagnoses, setDiagnoses] = useState<PatientDiagnosis[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchDiagnoses(patientId);
        if (!cancelled) setDiagnoses(data);
      } catch (error) {
        if (!cancelled) setDiagnoses([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [patientId]);

  if (!isLoading && diagnoses.length === 0) {
    return (
      <EmptyState persona="staff" title="No active items" body="No diagnoses on file." />
    );
  }

  return (
    <FlatList
      data={diagnoses}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingBottom: 24 }}
      renderItem={({ item }) => (
        <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
          <View className="flex-row justify-between items-start mb-2">
            <View className="bg-gray-100 px-2 py-1 rounded">
              <Text className="text-gray-700 text-xs">{item.code || 'No code'}</Text>
            </View>
            <View
              className={`px-2 py-1 rounded ${
                item.status === 'active' ? 'bg-primary-subtle' : 'bg-success-subtle'
              }`}
            >
              <Text
                className={`text-xs capitalize ${
                  item.status === 'active' ? 'text-primary-active' : 'text-success'
                }`}
              >
                {item.status}
              </Text>
            </View>
          </View>
          <Text className="text-gray-900 font-semibold text-lg">{item.label}</Text>
          {item.notes && <Text className="text-gray-600 text-sm mt-1">{item.notes}</Text>}
        </View>
      )}
    />
  );
}
