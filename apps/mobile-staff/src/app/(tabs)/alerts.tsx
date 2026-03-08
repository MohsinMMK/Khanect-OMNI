import { View, Text, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useCallback, useEffect } from 'react';
import { fetchAlerts, Alert } from '../../lib/api';

const severityColors = {
  urgent: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
  high: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
  medium: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' },
  low: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' },
};

export default function AlertsScreen() {
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAlerts = useCallback(async () => {
    try {
      const data = await fetchAlerts();
      setAlerts(data.alerts);
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAlerts();
  }, [loadAlerts]);

  const handlePress = useCallback((alert: Alert) => {
    if (alert.entityType === 'patient') {
      router.push(`/patient/${alert.entityId}`);
    }
  }, [router]);

  const keyExtractor = useCallback((item: Alert) => item.id, []);

  const renderAlert = useCallback(({ item: alert }: { item: Alert }) => {
    const colors = severityColors[alert.severity as keyof typeof severityColors] || severityColors.low;
    return (
      <TouchableOpacity
        onPress={() => handlePress(alert)}
        className={`bg-white p-4 rounded-2xl border ${colors.border} mb-3`}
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

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 items-center justify-center">
        <Text className="text-gray-500">Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-6 pt-4 pb-2">
        <Text className="text-2xl font-bold text-gray-900">Alerts</Text>
        <Text className="text-gray-600 mb-4">Critical notifications</Text>
      </View>

      <FlatList
        data={alerts}
        keyExtractor={keyExtractor}
        renderItem={renderAlert}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View className="items-center py-8">
            <Text className="text-gray-500">No alerts</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
