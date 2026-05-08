import { View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Suspense, useCallback } from 'react';
import { useAlertsListQuery } from '@khanect/data-layer';
import type { MobileAlert } from '@khanect/data-layer';
import { createMobileStaffRuntime } from '../../lib/data-layer/runtime';
import { ScanHeaderIcon } from '../../components/ScanHeaderIcon';
import { EmptyState, ScreenHeader } from '@khanect/shared';

const runtime = createMobileStaffRuntime();

const severityColors = {
  urgent: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' },
  low: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' },
};

function AlertsContent() {
  const router = useRouter();
  const { data, refetch } = useAlertsListQuery(runtime);

  const alerts = data.data;

  const onRefresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const handlePress = useCallback((alert: MobileAlert) => {
    if (alert.entityType === 'patient') {
      router.push(`/patient/${alert.entityId}`);
    }
  }, [router]);

  const keyExtractor = useCallback((item: MobileAlert) => item.id, []);

  const renderAlert = useCallback(({ item: alert }: { item: MobileAlert }) => {
    const colors = severityColors[alert.severity as keyof typeof severityColors] || severityColors.low;
    return (
      <TouchableOpacity
        onPress={() => handlePress(alert)}
        className={`bg-white p-4 rounded-2xl border ${colors.border} mb-3`}
        testID={`alert-item-${alert.id}`}
      >
        <View className="flex-row justify-between items-start mb-2">
          <View className="flex-row items-center flex-1">
            <View className={`${colors.bg} px-2 py-1 rounded mr-2`}>
              <Text className={`${colors.text} text-xs font-medium uppercase`}>
                {alert.severity}
              </Text>
            </View>
            <View className={`${colors.bg} px-2 py-1 rounded`}>
              <Text className={`${colors.text} text-xs`}>
                {alert.type}
              </Text>
            </View>
          </View>
        </View>
        <Text className="text-gray-900 font-semibold text-lg mb-1">
          {alert.title}
        </Text>
        <Text className="text-gray-600 text-sm" numberOfLines={2}>
          {alert.description}
        </Text>
      </TouchableOpacity>
    );
  }, [handlePress]);

  return (
    <FlatList
      data={alerts}
      keyExtractor={keyExtractor}
      renderItem={renderAlert}
      contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
      refreshControl={<RefreshControl refreshing={false} onRefresh={onRefresh} />}
      ListEmptyComponent={
        <EmptyState persona="staff" title="No active items" body="No alerts" />
      }
    />
  );
}

export default function AlertsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-6 pt-4 pb-2">
        <View className="flex-row justify-between items-center">
          <ScreenHeader persona="staff" title="Alerts" />
          <ScanHeaderIcon />
        </View>
        <Text className="text-gray-600 mb-4">Critical notifications</Text>
      </View>

      <Suspense
        fallback={
          <View className="flex-1 items-center justify-center">
            <Text className="text-gray-500">Loading...</Text>
          </View>
        }
      >
        <AlertsContent />
      </Suspense>
    </SafeAreaView>
  );
}
