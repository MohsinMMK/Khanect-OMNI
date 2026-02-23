import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useState } from 'react';
import { Bell } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const mockNotifications = [
  { id: '1', title: 'Appointment Reminder', message: 'Your appointment with Dr. Sarah Johnson is tomorrow at 2:30 PM.', createdAt: new Date(Date.now() - 3600000).toISOString(), read: false },
  { id: '2', title: 'Lab Results Available', message: 'Your recent blood test results are now available to view.', createdAt: new Date(Date.now() - 86400000).toISOString(), read: true },
  { id: '3', title: 'Prescription Refill Ready', message: 'Your prescription refill for Amoxicillin is ready for pickup.', createdAt: new Date(Date.now() - 86400000 * 2).toISOString(), read: true },
];

export default function MessagesScreen() {
  const [refreshing, setRefreshing] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => setTimeout(() => setRefreshing(false), 1000)} />}>
        <View className="py-6">
          <Text className="text-2xl font-bold text-gray-900">Notifications</Text>
          <Text className="text-gray-600 mt-1">Stay updated on your healthcare</Text>
        </View>

        <View className="mb-6">
          {mockNotifications.map(notification => (
            <View key={notification.id}
              className={`bg-white rounded-xl border border-gray-100 p-4 mb-3 ${!notification.read ? 'border-l-4 border-l-primary-600' : ''}`}>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
