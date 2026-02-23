import { View, Text, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { format } from 'date-fns';

const mockDocuments = [
  { id: '1', title: 'Blood Test Results', category: 'Lab Results', uploadedAt: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: '2', title: 'Prescription - Amoxicillin', category: 'Prescription', uploadedAt: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '3', title: 'Chest X-Ray', category: 'Imaging', uploadedAt: new Date(Date.now() - 86400000 * 14).toISOString() },
];

const categoryIcons: Record<string, string> = { 'Lab Results': '🧪', 'Prescription': '💊', 'Imaging': '📷', 'Report': '📋' };

export default function RecordsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <View className="py-6 flex-row items-center justify-between">
          <Text className="text-2xl font-bold text-gray-900">Medical Records</Text>
          <TouchableOpacity className="bg-primary-600 rounded-full p-2" onPress={() => router.push('/records/upload')}>
            <Plus color="white" size={24} />
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-2 mb-4">
          {['All', 'Lab Results', 'Prescriptions', 'Imaging'].map((cat, i) => (
            <TouchableOpacity key={cat} className={`px-4 py-2 rounded-full ${i === 0 ? 'bg-primary-600' : 'bg-white border border-gray-200'}`}>
              <Text className={`font-medium ${i === 0 ? 'text-white' : 'text-gray-700'}`}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="mb-6">
          {mockDocuments.map(doc => (
            <TouchableOpacity key={doc.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-3 flex-row items-center">
              <View className="w-12 h-12 rounded-xl bg-gray-100 items-center justify-center mr-3">
                <Text className="text-xl">{categoryIcons[doc.category] || '📄'}</Text>
              </View>
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">{doc.title}</Text>
                <View className="flex-row items-center gap-2 mt-1">
                  <Text className="text-gray-500 text-sm">{doc.category}</Text>
                  <Text className="text-gray-300">•</Text>
                  <Text className="text-gray-500 text-sm">{format(new Date(doc.uploadedAt), 'MMM d, yyyy')}</Text>
                </View>
              </View>
              <ChevronRight color="#9ca3af" size={20} />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
