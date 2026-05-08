import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SurfaceCard } from '@khanect/shared';
import { useAuthStore } from '../../stores/authStore';
import { ScanHeaderIcon } from '../../components/ScanHeaderIcon';
import { StaffScreenShell } from '../../components/staff-screen-shell';
import { endShift, confirmEndShift } from '../../lib/auth/end-shift';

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

  const handleEndShift = async () => {
    confirmEndShift(async () => {
      await endShift();
      router.replace('/login');
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 p-6">
        <StaffScreenShell
          title={metadata?.name ?? 'Staff Member'}
          subtitle={metadata?.role ?? 'Staff'}
        >
        <View className="flex-row justify-between items-center mb-6">
          <View>
          </View>
          <ScanHeaderIcon />
        </View>

        <SurfaceCard persona="staff" style={{ marginBottom: 24 }}>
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
        </SurfaceCard>

        <TouchableOpacity
          onPress={handleEndShift}
          className="bg-white rounded-2xl border border-orange-200 p-4 items-center mb-3"
        >
          <Text className="text-orange-600 font-semibold">End Shift</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSignOut}
          className="bg-white rounded-2xl border border-red-200 p-4 items-center"
        >
          <Text className="text-red-600 font-semibold">Sign Out</Text>
        </TouchableOpacity>
        </StaffScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
