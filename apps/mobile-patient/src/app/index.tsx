import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 p-6">
        <Text className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back
        </Text>
        <Text className="text-gray-600 mb-8">
          Manage your healthcare journey
        </Text>

        {/* Quick Actions */}
        <View className="mb-8">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </Text>
          <View className="flex-row gap-4">
            <TouchableOpacity
              className="flex-1 bg-primary-600 py-4 px-4 rounded-2xl"
              onPress={() => router.push('/appointments/book')}
            >
              <Text className="text-white font-semibold text-center">
                Book Appointment
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-gray-100 py-4 px-4 rounded-2xl"
              onPress={() => router.push('/records')}
            >
              <Text className="text-gray-900 font-semibold text-center">
                My Records
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Upcoming Appointment */}
        <View className="mb-8">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Upcoming Appointment
          </Text>
          <View className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
            <Text className="text-gray-500 text-sm mb-1">Today, 2:30 PM</Text>
            <Text className="text-gray-900 font-semibold text-lg mb-1">
              Dr. Sarah Johnson
            </Text>
            <Text className="text-gray-600">General Checkup</Text>
          </View>
        </View>

        {/* Health Tips */}
        <View>
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Health Tips
          </Text>
          <View className="bg-primary-50 p-4 rounded-2xl">
            <Text className="text-primary-800 font-medium mb-2">
              Stay Hydrated
            </Text>
            <Text className="text-primary-700">
              Drink at least 8 glasses of water daily to maintain optimal health.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
