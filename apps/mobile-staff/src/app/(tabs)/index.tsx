import { View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useCallback, useEffect } from 'react';
import { fetchWards, WardSummary } from '../../lib/api';

export default function RoundsScreen() {
  const router = useRouter();
  const [wards, setWards] = useState<WardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [stats, setStats] = useState({ totalBeds: 0, occupiedBeds: 0, availableBeds: 0 });

  const loadData = useCallback(async () => {
    try {
      const data = await fetchWards();
      setWards(data.wards);
      setStats({
        totalBeds: data.totalBeds,
        occupiedBeds: data.occupiedBeds,
        availableBeds: data.availableBeds,
      });
      setErrorMessage(null);
    } catch (err) {
      setErrorMessage('Unable to load ward data right now. Pull to retry.');
      console.warn('Failed to load wards:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  const keyExtractor = useCallback((item: WardSummary) => item.id, []);

  const renderWard = useCallback(({ item: ward }: { item: WardSummary }) => (
    <TouchableOpacity
      className="bg-white p-4 rounded-2xl border border-gray-200 mb-3"
      onPress={() => router.push(`/patients?ward_id=${ward.id}`)}
    >
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-gray-900 font-semibold text-lg">{ward.name}</Text>
        <View className="flex-row gap-2">
          <View className="bg-green-100 px-2 py-1 rounded">
            <Text className="text-green-700 text-xs">{ward.available} free</Text>
          </View>
        </View>
      </View>
      <View className="flex-row gap-4">
        <Text className="text-gray-500 text-sm">{ward.occupied} occupied</Text>
        <Text className="text-gray-400 text-sm">|</Text>
        <Text className="text-gray-500 text-sm">{ward.beds.length} total</Text>
      </View>
    </TouchableOpacity>
  ), [router]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-500">Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <FlatList
        data={wards}
        keyExtractor={keyExtractor}
        renderItem={renderWard}
        contentContainerStyle={{ padding: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <>
            <Text className="text-2xl font-bold text-gray-900 mb-2">Rounds</Text>
            <Text className="text-gray-600 mb-6">Ward overview</Text>
            {errorMessage ? (
              <View className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
                <Text className="text-sm text-amber-800">{errorMessage}</Text>
              </View>
            ) : null}
            <View className="flex-row gap-4 mb-6">
              <View className="flex-1 bg-blue-50 p-4 rounded-2xl">
                <Text className="text-2xl font-bold text-blue-700">{stats.totalBeds}</Text>
                <Text className="text-blue-600 text-sm">Total Beds</Text>
              </View>
              <View className="flex-1 bg-green-50 p-4 rounded-2xl">
                <Text className="text-2xl font-bold text-green-700">{stats.availableBeds}</Text>
                <Text className="text-green-600 text-sm">Available</Text>
              </View>
              <View className="flex-1 bg-orange-50 p-4 rounded-2xl">
                <Text className="text-2xl font-bold text-orange-700">{stats.occupiedBeds}</Text>
                <Text className="text-orange-600 text-sm">Occupied</Text>
              </View>
            </View>
            <Text className="text-lg font-semibold text-gray-900 mb-4">Wards</Text>
          </>
        }
        ListEmptyComponent={
          <View className="items-center py-8">
            <Text className="text-gray-500">No wards found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
