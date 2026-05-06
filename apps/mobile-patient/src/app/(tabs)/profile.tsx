import { colors } from '../../constants/colors';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { User, Bell, Shield, Question, SignOut, CaretRight, Fingerprint, CreditCard, SealCheck } from 'phosphor-react-native';
import { Card, GradientScreen } from '../../components/ui';
import { AnimatedPressable } from '../../components/animations/AnimatedPressable';
import { FadeIn } from '../../components/animations';
import { useAuthStore } from '../../stores/authStore';
import { useHaptics } from '../../hooks/useHaptics';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const haptics = useHaptics();
  const { isOffline } = useNetworkStatus();
  const userName = user?.user_metadata?.full_name || 'Patient';
  const userEmail = user?.email || '';

  const handleSignOut = async () => {
    haptics.medium();
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel', onPress: () => haptics.light() },
      { text: 'Sign Out', style: 'destructive', onPress: () => { haptics.warning(); signOut(); } },
    ]);
  };

  const SettingItem = ({ icon, title, subtitle, onPress }: { icon: React.ReactNode; title: string; subtitle?: string; onPress?: () => void }) => (
    <AnimatedPressable
      scale={0.98}
      hapticStyle="light"
      className="flex-row items-center py-4 border-b border-white/50 dark:border-border-dark"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View className="w-10 h-10 rounded-full bg-white/70 dark:bg-surface-dark-muted items-center justify-center mr-3 border border-white/70 dark:border-border-dark">
        {icon}
      </View>
      <View className="flex-1">
        <Text className="text-body-md font-inter text-text dark:text-dark-text" maxFontSizeMultiplier={1.3}>{title}</Text>
        {subtitle && <Text className="text-body-sm text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>{subtitle}</Text>}
      </View>
      <CaretRight color={colors.iconMuted} size={20} />
    </AnimatedPressable>
  );

  return (
    <GradientScreen>
      {isOffline && <OfflineBanner />}

      <ScrollView className="flex-1 px-screen-padding" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 12, paddingBottom: 120 }}>
        <FadeIn delay={0}>
          <Text className="text-headline-md text-text dark:text-dark-text font-inter text-center mb-6">Profile</Text>
          <Card variant="glass" className="mb-6">
            <View className="flex-row items-center">
              <View className="w-16 h-16 rounded-full bg-white/75 dark:bg-surface-dark-muted items-center justify-center border border-white/80 dark:border-border-dark">
                <User color={colors.primary} size={32} />
              </View>
              <View className="ml-4 flex-1">
                <Text className="text-headline-md text-text dark:text-dark-text font-inter" maxFontSizeMultiplier={1.2}>{userName}</Text>
                <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter" maxFontSizeMultiplier={1.3}>{userEmail}</Text>
              </View>
            </View>
          </Card>
        </FadeIn>

        <FadeIn delay={80}>
          <Text className="text-label-md text-text-muted dark:text-dark-text-muted font-inter mb-2 ml-1">Account</Text>
          <Card variant="glass" className="mb-5">
            <SettingItem icon={<CreditCard color={colors.iconMuted} size={20} />} title="Billing & Payments" subtitle="View invoices and balance" onPress={() => router.push('/billing')} />
            <SettingItem icon={<SealCheck color={colors.iconMuted} size={20} />} title="Compliance & Data" subtitle="DPDP & ABDM status" onPress={() => router.push('/compliance')} />
            <SettingItem icon={<Bell color={colors.iconMuted} size={20} />} title="Notifications" subtitle="Manage notification preferences" />
            <SettingItem icon={<Fingerprint color={colors.iconMuted} size={20} />} title="Biometric Login" subtitle="Use Face ID or fingerprint" />
          </Card>
        </FadeIn>

        <FadeIn delay={120}>
          <Text className="text-label-md text-text-muted dark:text-dark-text-muted font-inter mb-2 ml-1">Support</Text>
          <Card variant="glass" className="mb-6">
            <SettingItem icon={<Shield color={colors.iconMuted} size={20} />} title="Privacy & Security" />
            <SettingItem icon={<Question color={colors.iconMuted} size={20} />} title="Help & Support" />
          </Card>
        </FadeIn>

        <FadeIn delay={160}>
          <AnimatedPressable
            scale={0.97}
            hapticStyle="medium"
            className="bg-white/70 dark:bg-surface-dark/80 rounded-xl border border-white/70 dark:border-border-dark p-4 flex-row items-center justify-center"
            onPress={handleSignOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
          >
            <SignOut color={colors.error} size={20} />
            <Text className="text-error font-inter font-semibold text-label-md ml-2" maxFontSizeMultiplier={1.2}>Sign Out</Text>
          </AnimatedPressable>
        </FadeIn>
      </ScrollView>
    </GradientScreen>
  );
}
