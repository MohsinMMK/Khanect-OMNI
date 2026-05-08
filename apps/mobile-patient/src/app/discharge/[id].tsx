import { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '../../constants/colors';

interface DischargeSummary {
  id: string;
  admission_diagnosis: string;
  discharge_diagnosis: string;
  discharge_notes?: string;
  follow_up_instructions?: string;
  admitted_at: string;
  discharged_at?: string;
  medications: Array<{
    name: string;
    dosage?: string;
    frequency?: string;
    instructions?: string;
  }>;
}

export default function DischargeSummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [summary, setSummary] = useState<DischargeSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setSummary({
        id: id ?? '1',
        admission_diagnosis: 'Acute Appendicitis',
        discharge_diagnosis: 'Post-operative recovery, appendectomy',
        discharge_notes: 'Patient recovered well. Wound healing normally.',
        follow_up_instructions: 'Review in 7 days. Keep wound dry.',
        admitted_at: '2026-05-01T08:00:00Z',
        discharged_at: '2026-05-05T10:00:00Z',
        medications: [
          { name: 'Paracetamol', dosage: '500mg', frequency: 'TDS', instructions: 'Take after food' },
        ],
      });
      setLoading(false);
    }, 500);
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (!summary) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center p-6">
        <Text className="text-gray-500">Discharge summary not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-6">
        <Text className="text-xl font-bold text-gray-900 mb-4">Discharge Summary</Text>

        <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
          <Text className="text-gray-500 text-xs mb-1">Admission Diagnosis</Text>
          <Text className="text-gray-900 font-medium">{summary.admission_diagnosis}</Text>
        </View>

        <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
          <Text className="text-gray-500 text-xs mb-1">Discharge Diagnosis</Text>
          <Text className="text-gray-900 font-medium">{summary.discharge_diagnosis}</Text>
        </View>

        {summary.discharge_notes && (
          <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
            <Text className="text-gray-500 text-xs mb-1">Discharge Notes</Text>
            <Text className="text-gray-700 text-sm">{summary.discharge_notes}</Text>
          </View>
        )}

        {summary.follow_up_instructions && (
          <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
            <Text className="text-gray-500 text-xs mb-1">Follow-up Instructions</Text>
            <Text className="text-gray-700 text-sm">{summary.follow_up_instructions}</Text>
          </View>
        )}

        {summary.medications.length > 0 && (
          <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
            <Text className="text-gray-500 text-xs mb-2">Medications</Text>
            {summary.medications.map((m, i) => (
              <View key={i} className="mb-2">
                <Text className="text-gray-900 font-medium">{m.name}</Text>
                <Text className="text-gray-500 text-xs">{m.dosage} · {m.frequency}</Text>
                {m.instructions && <Text className="text-gray-500 text-xs">{m.instructions}</Text>}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
