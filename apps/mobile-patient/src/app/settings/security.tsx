import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CaretLeft, Shield, Fingerprint, SignOut } from 'phosphor-react-native';
import * as SecureStore from 'expo-secure-store';
import { colors } from '../../constants/colors';
import { FadeIn } from '../../components/animations';
import { useAuthStore } from '../../stores/authStore';
import { useBiometricAuth } from '../../hooks/useBiometricAuth';
import { useToast } from '../../components/feedback/Toast';
import { useHaptics } from '../../hooks/useHaptics';

const BIOMETRIC_CONSENT_KEY = 'auth.biometric_consent';

const raisedShadow = {
  shadowColor: '#101211',
  shadowOffset: { width: 0, height: 16 },
  shadowOpacity: Platform.OS === 'ios' ? 0.08 : 0.14,
  shadowRadius: 26,
  elevation: 8,
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text
        className="ml-1 font-inter text-label-sm font-semibold uppercase tracking-wide text-text-subtle dark:text-dark-text-muted"
        maxFontSizeMultiplier={1.1}
      >
        {title}
      </Text>
      <View
        className="rounded-xl border border-border dark:border-border-dark bg-surface dark:bg-surface-dark px-3 py-1"
        style={raisedShadow}
      >
        {children}
      </View>
    </View>
  );
}

function Row({
  icon,
  title,
  subtitle,
  right,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  return (
    <View
      className="flex-row items-center gap-3 py-3"
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <View className="h-10 w-10 items-center justify-center rounded-pill bg-surface-muted dark:bg-dark-surface-muted">
        {icon}
      </View>
      <View className="flex-1 min-w-0">
        <Text
          className="font-inter text-body-md font-semibold text-text dark:text-dark-text"
          maxFontSizeMultiplier={1.2}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            className="mt-0.5 font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
            maxFontSizeMultiplier={1.2}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

function Divider() {
  return <View className="h-px bg-border dark:bg-border-dark ml-14" />;
}

export default function SecurityScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const haptics = useHaptics();
  const {
    biometricEnabled,
    biometricConsentGiven,
    setBiometricEnabled,
    setBiometricConsentGiven,
  } = useAuthStore();
  const { revoke } = useBiometricAuth();
  const [consentDate, setConsentDate] = useState<string | null>(null);

  useEffect(() => {
    const loadConsent = async () => {
      try {
        const stored = await SecureStore.getItemAsync(BIOMETRIC_CONSENT_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as { consentGiven?: boolean; timestamp?: number };
          if (parsed.consentGiven && parsed.timestamp) {
            setConsentDate(new Date(parsed.timestamp).toLocaleDateString());
          }
        }
      } catch {
        // Ignore read errors
      }
    };
    void loadConsent();
  }, [biometricConsentGiven]);

  const handleToggleBiometric = useCallback(
    async (value: boolean) => {
      if (value) {
        setBiometricEnabled(true);
        haptics.success();
      } else {
        haptics.medium();
        await revoke();
        setBiometricEnabled(false);
        setBiometricConsentGiven(false);
        setConsentDate(null);
        showToast('Biometric login disabled', 'info');
      }
    },
    [revoke, setBiometricEnabled, setBiometricConsentGiven, showToast, haptics]
  );

  const handleSignOutAllDevices = useCallback(() => {
    haptics.medium();
    showToast('Coming soon', 'info');
  }, [showToast, haptics]);

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-border dark:border-border-dark">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-1"
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <CaretLeft color={colors.text} size={24} />
        </TouchableOpacity>
        <Text
          className="font-inter text-title-md font-semibold text-text dark:text-dark-text"
          maxFontSizeMultiplier={1.2}
        >
          Security
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        className="flex-1 px-4"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 40, gap: 18 }}
      >
        <FadeIn delay={0}>
          <Section title="Biometric Login">
            <Row
              icon={<Fingerprint color={colors.iconMuted} size={20} />}
              title="Biometric Login"
              subtitle="Face ID or fingerprint unlock"
              right={
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleToggleBiometric}
                  trackColor={{ false: colors.border, true: colors.accent }}
                  thumbColor={Platform.OS === 'ios' ? undefined : biometricEnabled ? colors.accent : colors.textSubtle}
                  accessibilityRole="switch"
                  accessibilityLabel="Toggle biometric login"
                  accessibilityHint="Enable or disable biometric authentication"
                />
              }
            />
            {biometricEnabled && (
              <View className="ml-14 pb-3">
                <Text
                  className="font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                  maxFontSizeMultiplier={1.2}
                >
                  You&apos;ll be asked to confirm biometric login on your next sign-in
                </Text>
              </View>
            )}
            <Divider />
            <View className="flex-row items-center gap-3 py-3">
              <View className="h-10 w-10 items-center justify-center rounded-pill bg-surface-muted dark:bg-dark-surface-muted">
                <Shield color={colors.iconMuted} size={20} />
              </View>
              <View className="flex-1 min-w-0">
                <Text
                  className="font-inter text-body-md font-semibold text-text dark:text-dark-text"
                  maxFontSizeMultiplier={1.2}
                >
                  Consent Status
                </Text>
                <Text
                  className="mt-0.5 font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                  maxFontSizeMultiplier={1.2}
                >
                  {consentDate ? `Consent given on ${consentDate}` : 'No consent on file'}
                </Text>
              </View>
            </View>
          </Section>
        </FadeIn>

        <FadeIn delay={60}>
          <Section title="Session">
            <TouchableOpacity
              onPress={handleSignOutAllDevices}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Sign out all devices"
              accessibilityHint="End all active sessions on other devices"
            >
              <View className="flex-row items-center gap-3 py-3">
                <View className="h-10 w-10 items-center justify-center rounded-pill bg-error-soft dark:bg-error-dark-soft">
                  <SignOut color={colors.error} size={20} />
                </View>
                <View className="flex-1 min-w-0">
                  <Text
                    className="font-inter text-body-md font-semibold text-error"
                    maxFontSizeMultiplier={1.2}
                  >
                    Sign Out All Devices
                  </Text>
                  <Text
                    className="mt-0.5 font-inter text-body-sm text-text-muted dark:text-dark-text-muted"
                    maxFontSizeMultiplier={1.2}
                  >
                    End all active sessions
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </Section>
        </FadeIn>
      </ScrollView>
    </SafeAreaView>
  );
}
