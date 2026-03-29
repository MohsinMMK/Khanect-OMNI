import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/authStore';
import { ScanHeaderIcon } from '../../components/ScanHeaderIcon';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();

  const metadata = user?.user_metadata as
    | { name?: string; role?: string; department?: string; hospital_name?: string }
    | undefined;

  const handleSignOut = async () => {
    await signOut();
    router.replace('/login');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-6">
        <View className="flex-row justify-between items-center mb-6">
          <View>
            <Text className="text-xl font-semibold text-gray-900">
              {metadata?.name ?? 'Staff Member'}
            </Text>
            <Text className="text-sm text-gray-500">
              {metadata?.role ?? 'Staff'}
            </Text>
          </View>
          <ScanHeaderIcon />
        </View>

        <View className="bg-white rounded-2xl border border-gray-200 mb-6">
          <View className="p-4 border-b border-gray-100">
            <Text className="text-gray-900 font-medium">Email</Text>
            <Text className="text-gray-500 text-sm mt-1">
              {user?.email ?? 'Not available'}
            </Text>
          </View>
          <View className="p-4 border-b border-gray-100">
            <Text className="text-gray-900 font-medium">Department</Text>
            <Text className="text-gray-500 text-sm mt-1">
              {metadata?.department ?? 'Not assigned'}
            </Text>
          </View>
          <View className="p-4">
            <Text className="text-gray-900 font-medium">Hospital</Text>
            <Text className="text-gray-500 text-sm mt-1">
              {metadata?.hospital_name ?? 'Not assigned'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSignOut}
          className="bg-white rounded-2xl border border-red-200 p-4 items-center"
        >
          <Text className="text-red-600 font-semibold">Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
