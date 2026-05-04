import { colors } from '../../../constants/colors';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, SurfaceCard } from '@khanect/shared';
import { fetchNotifications, type NotificationMessage } from '../../../lib/api';
import { PatientScreenShell } from '../../../components/patient-screen-shell';

/**
 * Messages screen -- migrated from (tabs)/messages.tsx into the Care stack.
 *
 * Displays patient notifications and care messages. Preserves original
 * functionality: pull-to-refresh, notification list, empty state.
 * Icon migrated from Lucide to Phosphor.
 */
export default function MessagesScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  const loadNotifications = useCallback(async () => {
    const nextNotifications = await fetchNotifications();
    setNotifications(nextNotifications);
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadNotifications();
    } finally {
      setRefreshing(false);
    }
  }, [loadNotifications]);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <PatientScreenShell
          title="Notifications"
          subtitle="Stay updated on your healthcare"
        >

        <View className="mb-6">
          {notifications.map((notification) => (
            <SurfaceCard
              key={notification.id}
              persona="patient"
              style={
                !notification.read
                  ? { borderLeftWidth: 4, borderLeftColor: colors.info, marginBottom: 12 }
                  : { marginBottom: 12 }
              }
            >
              <View className="flex-row items-start gap-3">
                <View className={`w-10 h-10 rounded-full items-center justify-center ${!notification.read ? 'bg-primary-subtle' : 'bg-gray-100'}`}>
                  <Bell color={!notification.read  ? colors.primary : colors.mutedForeground} size={20} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-gray-900">{notification.title}</Text>
                  <Text className="text-gray-600 text-sm mt-1">{notification.message}</Text>
                  <Text className="text-gray-400 text-xs mt-2">{new Date(notification.createdAt).toLocaleDateString()}</Text>
                </View>
              </View>
            </SurfaceCard>
          ))}

          {notifications.length === 0 ? (
            <EmptyState
              persona="patient"
              title="Nothing here yet"
              body="No notifications are currently available offline."
            />
          ) : null}
        </View>
        </PatientScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
