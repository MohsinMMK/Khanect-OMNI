import { colors } from '../constants/colors';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Envelope, Lock, Fingerprint } from 'phosphor-react-native';
import { FadeIn } from '../components/animations';
import { useBiometricAuth } from '../hooks/useBiometricAuth';
import { useAuthStore } from '../stores/authStore';
import { useHaptics } from '../hooks/useHaptics';
import { useToast } from '../components/feedback/Toast';

export default function LoginScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const haptics = useHaptics();
  const { isAvailable, checkAvailability, authenticate, isEnrolled } = useBiometricAuth();
  const { biometricEnabled, biometricConsentGiven } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    void checkAvailability();
  }, [checkAvailability]);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      haptics.error();
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) {
        setError(authError.message);
        haptics.error();
        showToast(authError.message, 'error');
      } else {
        haptics.success();
        showToast('Welcome back!', 'success');
        router.replace('/');
      }
    } catch {
      setError('An unexpected error occurred');
      haptics.error();
    } finally {
      setIsLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    if (!biometricConsentGiven) {
      router.push('/consent/biometric');
      return;
    }
    if (!isEnrolled) {
      showToast('Biometric login not set up', 'error');
      return;
    }
    const result = await authenticate('Log in with biometrics');
    if (result.success) {
      haptics.success();
      showToast('Authenticated with biometrics', 'success');
      router.replace('/');
    } else {
      haptics.error();
      showToast('Authentication failed. Please try again.', 'error');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-screen-padding">
          <View className="flex-1 justify-center py-12">
            <FadeIn delay={0}>
              <Text className="text-headline-lg text-text dark:text-dark-text font-inter mb-2"
                maxFontSizeMultiplier={1.3}
              >
                Welcome back
              </Text>
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mb-8"
                maxFontSizeMultiplier={1.3}
              >
                Sign in to your healthcare account
              </Text>
            </FadeIn>

            {error && (
              <FadeIn delay={0}>
                <View className="bg-error-soft dark:bg-error-dark-soft border border-error-soft rounded-xl p-4 mb-6"
                  accessibilityRole="alert"
                  accessibilityLabel={error}
                >
                  <Text className="text-error text-body-sm font-inter">{error}</Text>
                </View>
              </FadeIn>
            )}

            <FadeIn delay={80}>
              <View className="gap-4 mb-6">
                <View>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2"
                    maxFontSizeMultiplier={1.2}
                  >
                    Email
                  </Text>
                  <View className="flex-row items-center bg-input dark:bg-dark-input rounded-xl border border-border dark:border-border-dark px-4 h-field-height"
                    accessibilityLabel="Email input"
                  >
                    <View className="mr-3"><Envelope size={20} color={colors.iconMuted} /></View>
                    <TextInput
                      className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                      placeholder="Enter your email"
                      placeholderTextColor={colors.textSubtle}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      accessibilityLabel="Email address"
                      accessibilityHint="Enter your registered email address"
                      testID="login-email-input"
                      maxFontSizeMultiplier={1.3}
                    />
                  </View>
                </View>
                <View>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2"
                    maxFontSizeMultiplier={1.2}
                  >
                    Password
                  </Text>
                  <View className="flex-row items-center bg-input dark:bg-dark-input rounded-xl border border-border dark:border-border-dark px-4 h-field-height"
                    accessibilityLabel="Password input"
                  >
                    <View className="mr-3"><Lock size={20} color={colors.iconMuted} /></View>
                    <TextInput
                      className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                      placeholder="Enter your password"
                      placeholderTextColor={colors.textSubtle}
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry
                      accessibilityLabel="Password"
                      accessibilityHint="Enter your password"
                      testID="login-password-input"
                      maxFontSizeMultiplier={1.3}
                    />
                  </View>
                  <View className="flex-row justify-end mt-2">
                    <TouchableOpacity onPress={() => router.push('/forgot-password')}>
                      <Text className="text-label-sm text-text dark:text-dark-text font-inter"
                        maxFontSizeMultiplier={1.2}
                      >
                        Forgot password?
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </FadeIn>

            <FadeIn delay={160}>
              <TouchableOpacity
                className={`h-button-height rounded-pill items-center justify-center ${isLoading ? 'bg-primary/50' : 'bg-primary dark:bg-primary-dark'}`}
                onPress={handleLogin}
                disabled={isLoading}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Sign in"
                accessibilityHint="Sign in to your account"
                testID="login-signin-button"
                style={Platform.select({
                  ios: {
                    shadowColor: '#101211',
                    shadowOffset: { width: 0, height: 4 },
                    shadowRadius: 12,
                    shadowOpacity: 0.08,
                  },
                  android: {
                    elevation: 4,
                  },
                })}
              >
                <Text className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md"
                  maxFontSizeMultiplier={1.2}
                >
                  {isLoading ? 'Signing in...' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            </FadeIn>

            {biometricEnabled && (
              <FadeIn delay={200}>
                <TouchableOpacity
                  className="mt-4 h-button-height rounded-pill items-center justify-center bg-surface dark:bg-surface-dark border border-border dark:border-border-dark flex-row gap-2"
                  onPress={handleBiometricLogin}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Sign in with biometrics"
                >
                  <Fingerprint size={20} color={colors.text} />
                  <Text className="text-text dark:text-dark-text font-inter font-semibold text-label-md"
                    maxFontSizeMultiplier={1.2}
                  >
                    Sign in with Biometrics
                  </Text>
                </TouchableOpacity>
              </FadeIn>
            )}

            <FadeIn delay={240}>
              <View className="flex-row justify-center mt-8">
                <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter"
                  maxFontSizeMultiplier={1.3}
                >
                  Don't have an account?{' '}
                </Text>
                <TouchableOpacity onPress={() => router.push('/signup')}>
                  <Text className="text-label-sm text-text dark:text-dark-text font-inter"
                    maxFontSizeMultiplier={1.3}
                  >Sign Up</Text>
                </TouchableOpacity>
              </View>
            </FadeIn>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
