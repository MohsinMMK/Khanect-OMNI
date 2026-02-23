import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function StaffHomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-6">
        <Text className="text-3xl font-bold text-gray-900 mb-2">
          Khanect Staff
        </Text>
        <Text className="text-gray-600 mb-8">
          Clinical bedside companion
        </Text>

        {/* Quick Actions Grid */}
        <View className="flex-row flex-wrap gap-4 mb-8">
          <TouchableOpacity
            className="w-[48%] bg-primary-600 p-6 rounded-2xl"
            onPress={() => router.push('/rounds')}
          >
            <Text className="text-white font-bold text-lg mb-2">
              Start Rounds
            </Text>
            <Text className="text-primary-100">
              Begin patient rounds
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="w-[48%] bg-white p-6 rounded-2xl border border-gray-200"
            onPress={() => router.push('/scan')}
          >
            <Text className="text-gray-900 font-bold text-lg mb-2">
              Scan
            </Text>
            <Text className="text-gray-600">
              Wristband scanner
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="w-[48%] bg-white p-6 rounded-2xl border border-gray-200"
            onPress={() => router.push('/tasks')}
          >
            <Text className="text-gray-900 font-bold text-lg mb-2">
              Tasks
            </Text>
            <Text className="text-gray-600">
              View assigned tasks
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="w-[48%] bg-white p-6 rounded-2xl border border-gray-200"
            onPress={() => router.push('/alerts')}
          >
            <Text className="text-gray-900 font-bold text-lg mb-2">
              Alerts
            </Text>
            <Text className="text-gray-600">
              Critical notifications
            </Text>
          </TouchableOpacity>
        </View>

        {/* Priority Tasks */}
        <View className="mb-8">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Priority Tasks
          </Text>
          
          <View className="bg-white p-4 rounded-2xl border border-gray-200 mb-3">
            <View className="flex-row justify-between items-start mb-2">
              <Text className="text-gray-900 font-semibold">Administer medication</Text>
              <View className="bg-red-100 px-2 py-1 rounded">
                <Text className="text-red-700 text-xs font-medium">URGENT</Text>
              </View>
            </View>
            <Text className="text-gray-600 mb-2">Room 302 - John Doe</Text>
            <Text className="text-gray-500 text-sm">Due: 10 mins ago</Text>
          </View>

          <View className="bg-white p-4 rounded-2xl border border-gray-200">
            <View className="flex-row justify-between items-start mb-2">
              <Text className="text-gray-900 font-semibold">Vital signs check</Text>
              <View className="bg-yellow-100 px-2 py-1 rounded">
                <Text className="text-yellow-700 text-xs font-medium">HIGH</Text>
              </View>
            </View>
            <Text className="text-gray-600 mb-2">Room 205 - Jane Smith</Text>
            <Text className="text-gray-500 text-sm">Due: 30 mins</Text>
          </View>
        </View>

        {/* Ward Summary */}
        <View>
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Ward Summary
          </Text>
          <View className="flex-row gap-4">
            <View className="flex-1 bg-blue-50 p-4 rounded-2xl">
              <Text className="text-3xl font-bold text-blue-700 mb-1">24</Text>
              <Text className="text-blue-600">Total Patients</Text>
            </View>
            <View className="flex-1 bg-green-50 p-4 rounded-2xl">
              <Text className="text-3xl font-bold text-green-700 mb-1">8</Text>
              <Text className="text-green-600">Available Beds</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
