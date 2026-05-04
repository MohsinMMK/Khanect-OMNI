import { colors } from '../../constants/colors';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { User, Bell, Shield, Question, SignOut, CaretRight, Fingerprint, CreditCard, SealCheck } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SurfaceCard } from '@khanect/shared';
import { useAuthStore } from '../../stores/authStore';
import { PatientScreenShell } from '../../components/patient-screen-shell';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const userName = user?.user_metadata?.full_name || 'Patient';
  const userEmail = user?.email || '';

  const handleSignOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  const SettingItem = ({ icon, title, subtitle, onPress }: { icon: React.ReactNode; title: string; subtitle?: string; onPress?: () => void }) => (
    <TouchableOpacity className="flex-row items-center py-4 border-b border-gray-100" onPress={onPress}>
      <View className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center mr-3">{icon}</View>
      <View className="flex-1">
        <Text className="text-base font-medium text-gray-900">{title}</Text>
        {subtitle && <Text className="text-gray-500 text-sm">{subtitle}</Text>}
      </View>
      <CaretRight color={colors.mutedForeground} size={20} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        <PatientScreenShell title="Profile">

        {/* Profile Card */}
        <SurfaceCard persona="patient" style={{ marginBottom: 24 }}>
          <View className="flex-row items-center">
            <View className="w-16 h-16 rounded-full bg-primary-subtle items-center justify-center">
              <User color={colors.primary} size={32} />
            </View>
            <View className="ml-4">
              <Text className="text-xl font-semibold text-gray-900">{userName}</Text>
              <Text className="text-gray-500">{userEmail}</Text>
            </View>
          </View>
        </SurfaceCard>

        {/* Settings */}
        <SurfaceCard persona="patient" style={{ marginBottom: 24, paddingHorizontal: 16 }}>
          <SettingItem icon={<CreditCard color={colors.mutedForeground} size={20} />} title="Billing & Payments" subtitle="View invoices and balance" onPress={() => router.push('/billing')} />
          <SettingItem icon={<SealCheck color={colors.mutedForeground} size={20} />} title="Compliance & Data" subtitle="DPDP & ABDM status" onPress={() => router.push('/compliance')} />
          <SettingItem icon={<Bell color={colors.mutedForeground} size={20} />} title="Notifications" subtitle="Manage notification preferences" />
          <SettingItem icon={<Fingerprint color={colors.mutedForeground} size={20} />} title="Biometric Login" subtitle="Use Face ID or fingerprint" />
          <SettingItem icon={<Shield color={colors.mutedForeground} size={20} />} title="Privacy & Security" />
          <SettingItem icon={<Question color={colors.mutedForeground} size={20} />} title="Help & Support" />
        </SurfaceCard>

        {/* Sign Out */}
        <TouchableOpacity className="bg-white rounded-2xl border border-gray-100 p-4 flex-row items-center justify-center" onPress={handleSignOut}>
          <SignOut color={colors.destructive} size={20} />
          <Text className="text-red-600 font-semibold ml-2">Sign Out</Text>
        </TouchableOpacity>
        </PatientScreenShell>
      </ScrollView>
    </SafeAreaView>
  );
}
