import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';
import { fetchMedicalRecords, type MedicalRecord } from '../../lib/api';

const categoryIcons: Record<MedicalRecord['category'], string> = {
  'Lab Results': 'LAB',
  Prescription: 'RX',
  Imaging: 'IMG',
  Report: 'DOC',
};

export default function RecordsScreen() {
  const router = useRouter();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'All' | MedicalRecord['category']>('All');

  const loadRecords = useCallback(async () => {
    const nextRecords = await fetchMedicalRecords();
    setRecords(nextRecords);
  }, []);

  useEffect(() => {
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
        <View className="py-6 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900">Medical Records</Text>
          <TouchableOpacity className="bg-primary-600 rounded-full p-2" onPress={() => router.push('/records/upload')}>
            <Plus color="white" size={24} />
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-2 mb-4">
          {(['All', 'Lab Results', 'Prescription', 'Imaging'] as const).map((filterName, index) => (
            <TouchableOpacity
              key={filterName}
              onPress={() => setActiveFilter(filterName)}
              className={`px-4 py-2 rounded-full ${
                activeFilter === filterName || (index === 0 && activeFilter === 'All')
                  ? 'bg-primary-600'
                  : 'bg-white border border-gray-200'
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
            <TouchableOpacity key={record.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="w-12 h-12 rounded-xl bg-gray-100 items-center justify-center mr-3">
                <Text className="text-xs font-semibold text-gray-600">{categoryIcons[record.category]}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">{record.title}</Text>
                <View className="flex-row items-center gap-2 mt-1">
                  <Text className="text-gray-500 text-sm">{record.category}</Text>
                  <Text className="text-gray-300">|</Text>
                  <Text className="text-gray-500 text-sm">{format(new Date(record.uploadedAt), 'MMM d, yyyy')}</Text>
                </View>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}

          {filteredRecords.length === 0 ? (
            <View className="rounded-xl border border-dashed border-gray-200 bg-white p-4">
              <Text className="text-sm text-gray-500">No records available offline for this filter.</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
