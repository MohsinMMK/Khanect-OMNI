import { colors } from '../../constants/colors';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { User, Bell, Shield, Question, SignOut, CaretRight, Fingerprint, CreditCard, SealCheck } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/ui/Card';
import { useAuthStore } from '../../stores/authStore';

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
    <TouchableOpacity className="flex-row items-center py-4 border-b border-border dark:border-border-dark" onPress={onPress} activeOpacity={0.8}
    >
      <View className="w-10 h-10 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center mr-3">
        {icon}
      </View>
      <View className="flex-1"
      >
        <Text className="text-body-md font-inter text-text dark:text-dark-text"
        >{title}</Text>
        {subtitle && <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter"
        >{subtitle}</Text>}
      </View>
      <CaretRight color={colors.iconMuted} size={20} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark"
    >
      <ScrollView className="flex-1 px-screen-padding" showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <Card variant="default" className="mb-6"
        >
          <View className="flex-row items-center"
          >
            <View className="w-16 h-16 rounded-full bg-surface-muted dark:bg-surface-dark-muted items-center justify-center"
            >
              <User color={colors.primary} size={32} />
            </View>
            <View className="ml-4"
            >
              <Text className="text-headline-md text-text dark:text-dark-text font-inter"
              >{userName}</Text>
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter"
              >{userEmail}</Text>
            </View>
          </View>
        </Card>

        {/* Settings */}
        <Card variant="default" className="mb-6"
        >
          <SettingItem icon={<CreditCard color={colors.iconMuted} size={20} />} title="Billing & Payments" subtitle="View invoices and balance" onPress={() => router.push('/billing')} />
          <SettingItem icon={<SealCheck color={colors.iconMuted} size={20} />} title="Compliance & Data" subtitle="DPDP & ABDM status" onPress={() => router.push('/compliance')} />
          <SettingItem icon={<Bell color={colors.iconMuted} size={20} />} title="Notifications" subtitle="Manage notification preferences" />
          <SettingItem icon={<Fingerprint color={colors.iconMuted} size={20} />} title="Biometric Login" subtitle="Use Face ID or fingerprint" />
          <SettingItem icon={<Shield color={colors.iconMuted} size={20} />} title="Privacy & Security" />
          <SettingItem icon={<Question color={colors.iconMuted} size={20} />} title="Help & Support" />
        </Card>

        {/* Sign Out */}
        <TouchableOpacity className="bg-surface dark:bg-surface-dark rounded-xl border border-border dark:border-border-dark p-4 flex-row items-center justify-center" onPress={handleSignOut} activeOpacity={0.8}
        >
          <SignOut color={colors.error} size={20} />
          <Text className="text-error font-inter font-semibold text-label-md ml-2"
          >Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
