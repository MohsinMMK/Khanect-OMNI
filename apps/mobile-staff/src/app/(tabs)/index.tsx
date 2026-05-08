import { View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense, useCallback } from 'react';
import { useWardsListQuery } from '@khanect/data-layer';
import type { WardSummary } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';
import { queryClient } from '../../lib/query-client';
import { ScanFAB } from '../../components/ScanFAB';
import { EmptyState, SurfaceCard } from '@khanect/shared';
import { StaffScreenShell } from '../../components/staff-screen-shell';

const runtime = createMobileStaffRuntime();

function RoundsContent() {
  const router = useRouter();
  const { data, refetch } = useWardsListQuery(runtime);

  const wards = data.data;
  const stats = {
    totalBeds: data.totalBeds,
    occupiedBeds: data.occupiedBeds,
    availableBeds: data.availableBeds,
  };

  const onRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const keyExtractor = useCallback((item: WardSummary) => item.id, []);

  const renderWard = useCallback(({ item: ward }: { item: WardSummary }) => (
    <TouchableOpacity
      className="bg-white p-4 rounded-2xl border border-gray-200 mb-3"
      onPress={() => router.push(`/patients?ward_id=${ward.id}`)}
      testID={`ward-item-${ward.id}`}
    >
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-gray-900 font-semibold text-lg">{ward.name}</Text>
        <View className="flex-row gap-2">
          <View className="bg-success-subtle px-2 py-1 rounded">
            <Text className="text-success text-xs">{ward.available} free</Text>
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

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <FlatList
        data={wards}
        keyExtractor={keyExtractor}
        renderItem={renderWard}
        contentContainerStyle={{ padding: 24 }}
        refreshControl={<RefreshControl refreshing={false} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <StaffScreenShell title="Rounds" subtitle="Ward overview">
            <View className="flex-row gap-4 mb-6">
              <SurfaceCard persona="staff" style={{ flex: 1 }}>
                <Text className="text-2xl font-bold text-primary-active">{stats.totalBeds}</Text>
                <Text className="text-primary text-sm">Total Beds</Text>
              </SurfaceCard>
              <SurfaceCard persona="staff" style={{ flex: 1 }}>
                <Text className="text-2xl font-bold text-success">{stats.availableBeds}</Text>
                <Text className="text-success text-sm">Available</Text>
              </SurfaceCard>
              <SurfaceCard persona="staff" style={{ flex: 1 }}>
                <Text className="text-2xl font-bold text-orange-700">{stats.occupiedBeds}</Text>
                <Text className="text-orange-600 text-sm">Occupied</Text>
              </SurfaceCard>
            </View>
            <Text className="text-lg font-semibold text-gray-900 mb-4">Wards</Text>
          </StaffScreenShell>
        }
        ListFooterComponent={
          <View className="px-6 pt-4 pb-8">
            <TouchableOpacity
              onPress={() => router.push('/patient/00000000-0000-0000-0000-000000000000/icu-vitals')}
              className="bg-white p-4 rounded-2xl border border-gray-200 flex-row items-center justify-between"
            >
              <Text className="text-gray-900 font-medium">ICU Vitals Monitor</Text>
              <Text className="text-primary font-medium">→</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <EmptyState persona="staff" title="No active items" body="No wards found" />
        }
      />
    </SafeAreaView>
  );
}

export default function RoundsScreen() {
  return (
    <View style={{ flex: 1 }}>
      <Suspense
        fallback={
          <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
            <Text className="text-gray-500">Loading...</Text>
          </SafeAreaView>
        }
      >
        <RoundsContent />
      </Suspense>
      <ScanFAB />
    </View>
  );
}

// Expose queryClient for use in tests/sync invalidation
export { queryClient };
