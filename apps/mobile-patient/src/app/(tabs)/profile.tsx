import { useState } from 'react';
import { Alert, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  CaretRight,
  CreditCard,
  Fingerprint,
  GearSix,
  Question,
  SealCheck,
  ShieldCheck,
  SignOut,
  User,
} from 'phosphor-react-native';
import { colors } from '../../constants/colors';
import { AnimatedPressable } from '../../components/animations/AnimatedPressable';
import { FadeIn } from '../../components/animations';
import { useAuthStore } from '../../stores/authStore';
import { useHaptics } from '../../hooks/useHaptics';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { OfflineBanner } from '../../components/feedback/OfflineBanner';
import { NotificationCenter } from '../../components/notifications/NotificationCenter';

type SettingRowProps = {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  destructive?: boolean;
};

const raisedShadow = {
  shadowColor: '#101211',
  shadowOffset: { width: 0, height: 16 },
  shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.14,
  shadowRadius: 26,
  elevation: 8,
};

const rowStyle = {
  minHeight: 64,
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  gap: 12,
  paddingHorizontal: 4,
  paddingVertical: 12,
};

const rowTextStyle = {
  flex: 1,
  minWidth: 0,
};

const dividerStyle = {
  height: 1,
  marginLeft: 56,
};

function SettingRow({ icon, title, subtitle, onPress, destructive = false }: SettingRowProps) {
  return (
    <AnimatedPressable
      scale={0.99}
      hapticStyle={destructive ? 'medium' : 'light'}
      style={rowStyle}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View className={`h-10 w-10 items-center justify-center rounded-pill ${destructive ? 'bg-error-soft' : 'bg-surface-muted'}`}>
        {icon}
      </View>
      <View style={rowTextStyle}>
        <Text className={`font-inter text-body-md font-semibold ${destructive ? 'text-error' : 'text-text'}`} maxFontSizeMultiplier={1.2}>
          {title}
        </Text>
        {subtitle ? (
          <Text className="mt-0.5 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {destructive ? null : <CaretRight color={colors.iconMuted} size={19} />}
    </AnimatedPressable>
  );
}

function Divider() {
  return <View style={dividerStyle} className="bg-border" />;
}

function GroupedSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="ml-1 font-inter text-label-sm font-semibold uppercase tracking-wide text-text-subtle" maxFontSizeMultiplier={1.1}>
        {title}
      </Text>
      <View className="rounded-xl border border-border bg-surface px-3 py-1" style={raisedShadow}>
        {children}
      </View>
    </View>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-xl bg-surface-muted px-3 py-3">
      <Text className="font-inter text-title-md font-bold text-text" maxFontSizeMultiplier={1.15}>
        {value}
      </Text>
      <Text className="mt-0.5 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.15}>
        {label}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const haptics = useHaptics();
  const { isOffline } = useNetworkStatus();
  const userName = user?.user_metadata?.full_name || 'Patient';
  const userEmail = user?.email || '';
  const [showNotifications, setShowNotifications] = useState(false);

  const handleSignOut = async () => {
    haptics.medium();
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel', onPress: () => haptics.light() },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          haptics.warning();
          signOut();
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-background dark:bg-background-dark">
      {isOffline ? <OfflineBanner /> : null}

      <ScrollView
        className="flex-1 px-screen-padding"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 116, gap: 18 }}
      >
        <FadeIn delay={0}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="h-11 w-11 items-center justify-center rounded-pill bg-surface" style={raisedShadow}>
                <User color={colors.icon} size={21} weight="bold" />
              </View>
              <View>
                <Text className="font-inter text-micro font-semibold uppercase tracking-wide text-text-subtle" maxFontSizeMultiplier={1.1}>
                  Profile
                </Text>
                <Text className="font-inter text-title-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                  Account settings
                </Text>
              </View>
            </View>
            <TouchableOpacity
              className="h-11 w-11 items-center justify-center rounded-pill bg-surface"
              style={raisedShadow}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Open settings"
            >
              <GearSix color={colors.icon} size={21} />
            </TouchableOpacity>
          </View>
        </FadeIn>

        <FadeIn delay={45}>
          <View className="rounded-xl border border-border bg-surface p-4" style={raisedShadow}>
            <View className="flex-row items-start gap-4">
              <View className="h-16 w-16 items-center justify-center rounded-pill bg-primary">
                <Text className="font-inter text-title-lg font-bold text-primary-foreground" maxFontSizeMultiplier={1.1}>
                  {userName.slice(0, 1).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1">
                    <Text className="font-inter text-headline-md font-bold text-text" maxFontSizeMultiplier={1.2}>
                      {userName}
                    </Text>
                    <Text className="mt-0.5 font-inter text-body-sm text-text-muted" maxFontSizeMultiplier={1.2}>
                      {userEmail || 'No email added'}
                    </Text>
                  </View>
                  <View className="rounded-pill bg-accent px-2.5 py-1">
                    <Text className="font-inter text-micro font-semibold text-primary-foreground" maxFontSizeMultiplier={1.1}>
                      Verified
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  className="mt-4 h-10 items-center justify-center rounded-pill bg-primary px-5"
                  activeOpacity={0.82}
                  accessibilityRole="button"
                  accessibilityLabel="Edit profile"
                >
                  <Text className="font-inter text-label-sm font-semibold text-primary-foreground" maxFontSizeMultiplier={1.15}>
                    Edit profile
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View className="mt-4 flex-row gap-3">
              <StatPill label="ABDM" value="Ready" />
              <StatPill label="Data" value="DPDP" />
              <StatPill label="Login" value="Secure" />
            </View>
          </View>
        </FadeIn>

        <FadeIn delay={85}>
          <GroupedSection title="Account">
            <SettingRow icon={<CreditCard color={colors.iconMuted} size={20} />} title="Billing & Payments" subtitle="Invoices, balances, and receipts" onPress={() => router.push('/billing')} />
            <Divider />
            <SettingRow icon={<SealCheck color={colors.iconMuted} size={20} />} title="Compliance & Data" subtitle="DPDP consent and ABDM status" onPress={() => router.push('/compliance')} />
            <Divider />
            <SettingRow icon={<Bell color={colors.iconMuted} size={20} />} title="Notifications" subtitle="Appointment and care reminders" onPress={() => setShowNotifications(true)} />
            <Divider />
            <SettingRow icon={<Fingerprint color={colors.iconMuted} size={20} />} title="Biometric Login" subtitle="Face ID or fingerprint unlock" />
          </GroupedSection>
        </FadeIn>

        <FadeIn delay={125}>
          <GroupedSection title="Support">
            <SettingRow icon={<ShieldCheck color={colors.iconMuted} size={20} />} title="Privacy & Security" subtitle="Safety, sessions, and permissions" />
            <Divider />
            <SettingRow icon={<Question color={colors.iconMuted} size={20} />} title="Help & Support" subtitle="Get help from Khanect support" />
          </GroupedSection>
        </FadeIn>

        <FadeIn delay={165}>
          <View className="rounded-xl border border-error-soft bg-surface px-3 py-1" style={raisedShadow}>
            <SettingRow icon={<SignOut color={colors.error} size={20} />} title="Sign Out" subtitle="Leave this device safely" onPress={handleSignOut} destructive />
          </View>
        </FadeIn>
      </ScrollView>

      <NotificationCenter visible={showNotifications} onClose={() => setShowNotifications(false)} />
    </View>
  );
}
