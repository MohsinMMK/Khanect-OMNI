import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Fingerprint, ShieldCheck } from 'phosphor-react-native';
import * as SecureStore from 'expo-secure-store';
import { FadeIn } from '../../components/animations';
import { useAuthStore } from '../../stores/authStore';
import { colors } from '../../constants/colors';

const BIOMETRIC_CONSENT_KEY = 'auth.biometric_consent';

export default function BiometricConsentScreen() {
  const router = useRouter();

  const handleConsent = async () => {
    const timestamp = Date.now();
    await SecureStore.setItemAsync(
      BIOMETRIC_CONSENT_KEY,
      JSON.stringify({ consentGiven: true, timestamp })
    );
    useAuthStore.getState().setBiometricConsentGiven(true);
    router.back();
  };

  const handleDecline = () => {
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className="p-4"
      >
        <View className="flex-1 justify-center gap-6">
          <FadeIn delay={0}>
            <View className="items-center gap-4">
              <View className="w-16 h-16 rounded-2xl bg-accentSoft dark:bg-accentSoft items-center justify-center">
                <Fingerprint size={32} color={colors.accent} />
              </View>
              <View className="items-center gap-2">
                <Text
                  className="text-headline-lg text-text dark:text-dark-text font-inter text-center"
                  maxFontSizeMultiplier={1.3}
                >
                  Enable Biometric Login
                </Text>
                <View className="flex-row items-center gap-1">
                  <ShieldCheck size={16} color={colors.accent} />
                  <Text
                    className="text-label-sm text-accent font-inter"
                    maxFontSizeMultiplier={1.2}
                  >
                    DPDP Compliant
                  </Text>
                </View>
              </View>
            </View>
          </FadeIn>

          <FadeIn delay={80}>
            <View className="bg-surface dark:bg-dark-surface rounded-2xl border border-border dark:border-border-dark p-5 gap-4">
              {/* LEGAL_REVIEW_REQUIRED */}
              <Text
                className="text-body-md text-text dark:text-dark-text font-inter leading-relaxed"
                maxFontSizeMultiplier={1.3}
              >
                Use Face ID / fingerprint for faster login to your healthcare account. Your biometric data never leaves your device. We only store a secure device token protected by your device's hardware.
              </Text>

              <View className="flex-row items-start gap-3">
                <View className="mt-0.5">
                  <ShieldCheck size={18} color={colors.accent} />
                </View>
                <Text
                  className="flex-1 text-body-sm text-text-muted dark:text-dark-text-muted font-inter leading-relaxed"
                  maxFontSizeMultiplier={1.3}
                >
                  Your biometric data is processed entirely on-device. We never collect, transmit, or store your fingerprint or facial geometry.
                </Text>
              </View>

              <View className="flex-row items-start gap-3">
                <View className="mt-0.5">
                  <Fingerprint size={18} color={colors.accent} />
                </View>
                <Text
                  className="flex-1 text-body-sm text-text-muted dark:text-dark-text-muted font-inter leading-relaxed"
                  maxFontSizeMultiplier={1.3}
                >
                  You can revoke this consent at any time from Account Settings.
                </Text>
              </View>
            </View>
          </FadeIn>

          <FadeIn delay={160}>
            <View className="gap-3">
              <TouchableOpacity
                className="h-button-height rounded-pill items-center justify-center bg-primary dark:bg-primary-dark"
                onPress={handleConsent}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="I consent to biometric login"
                accessibilityHint="Enable biometric authentication for faster login"
              >
                <Text
                  className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md"
                  maxFontSizeMultiplier={1.2}
                >
                  I Consent
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="h-button-height rounded-pill items-center justify-center bg-surface dark:bg-surface-dark border border-border dark:border-border-dark"
                onPress={handleDecline}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Decline biometric login"
                accessibilityHint="Skip biometric authentication and continue"
              >
                <Text
                  className="text-text dark:text-dark-text font-inter font-semibold text-label-md"
                  maxFontSizeMultiplier={1.2}
                >
                  Decline
                </Text>
              </TouchableOpacity>
            </View>
          </FadeIn>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
