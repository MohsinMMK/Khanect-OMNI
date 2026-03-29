import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { Bell } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchNotifications, type NotificationMessage } from '../../../lib/api';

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
        <View className="py-6">
          <Text className="text-2xl font-bold text-gray-900">Notifications</Text>
          <Text className="text-gray-600 mt-1">Stay updated on your healthcare</Text>
        </View>

        <View className="mb-6">
          {notifications.map((notification) => (
            <View
              key={notification.id}
              className={`bg-white rounded-xl border border-gray-100 p-4 mb-3 ${
                !notification.read ? 'border-l-4 border-l-primary-600' : ''
              }`}
            >
              <View className="flex-row items-start gap-3">
                <View className={`w-10 h-10 rounded-full items-center justify-center ${!notification.read ? 'bg-primary-100' : 'bg-gray-100'}`}>
                  <Bell color={!notification.read ? '#2563eb' : '#6b7280'} size={20} />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-gray-900">{notification.title}</Text>
                  <Text className="text-gray-600 text-sm mt-1">{notification.message}</Text>
                  <Text className="text-gray-400 text-xs mt-2">{new Date(notification.createdAt).toLocaleDateString()}</Text>
                </View>
              </View>
            </View>
          ))}

          {notifications.length === 0 ? (
            <View className="rounded-xl border border-dashed border-gray-200 bg-white p-4">
              <Text className="text-sm text-gray-500">No notifications are currently available offline.</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
