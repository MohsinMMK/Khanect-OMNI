import { useEffect, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { colors } from '../constants/colors';
import { useAuthStore } from '../stores/authStore';
import {
  authenticateWithBiometric,
  enrollBiometricCredential,
  isBiometricEnrolled,
} from '../lib/auth/biometric';

const DPDP_CONSENT_KEY = 'dpdp.staff_consent_given';

export default function StaffLoginScreen() {
  const router = useRouter();
  const signIn = useAuthStore((state) => state.signIn);
  const setBiometricEnabled = useAuthStore((state) => state.setBiometricEnabled);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  useEffect(() => {
    void (async () => {
      const enrolled = await isBiometricEnrolled();
      setBiometricAvailable(enrolled);
    })();
  }, []);

  const handleBiometricLogin = async () => {
    try {
      setIsSubmitting(true);
      const tokens = await authenticateWithBiometric();
      if (!tokens) {
        Alert.alert('Biometric login failed', 'Please sign in with your password.');
        setBiometricAvailable(false);
        return;
      }
      // Biometric auth returns tokens; we need to initialize Supabase session
      // Since we don't have a direct Supabase session from biometric, we fall back
      // to password or use the stored refresh token via Supabase
      // For now, biometric login is a convenience that confirms identity;
      // actual session initialization happens via stored tokens in useAuth
      const session = await useAuthStore.getState().refreshSession();
      if (!session) {
        Alert.alert('Session expired', 'Please sign in with your password.');
        setBiometricAvailable(false);
        return;
      }
      await proceedAfterLogin();
    } catch {
      Alert.alert('Biometric login failed', 'Please sign in with your password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const proceedAfterLogin = async () => {
    const hasConsent = await SecureStore.getItemAsync(DPDP_CONSENT_KEY);
    if (hasConsent !== 'true') {
      router.replace('/consent');
      return;
    }
    router.replace('/(tabs)');
  };

  const promptBiometricEnrollment = async () => {
    try {
      const session = useAuthStore.getState().session;
      if (!session) return;
      await enrollBiometricCredential({
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
      });
      setBiometricEnabled(true);
      setBiometricAvailable(true);
      Alert.alert('Biometric login enabled', 'You can now sign in with biometrics on this device.');
    } catch (err) {
      if (err instanceof Error && !err.message.includes('cancelled')) {
        console.warn('Biometric enrollment declined:', err.message);
      }
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing details', 'Enter both email and password.');
      return;
    }

    try {
      setIsSubmitting(true);
      await signIn(email.trim(), password);
      await proceedAfterLogin();

      // After first successful password login, prompt biometric enrollment
      const enrolled = await isBiometricEnrolled();
      if (!enrolled) {
        void promptBiometricEnrollment();
      }
    } catch (error) {
      Alert.alert(
        'Sign in failed',
        error instanceof Error ? error.message : 'Unable to sign in.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <View className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6">
        <Text className="text-2xl font-bold text-gray-900">Staff Sign In</Text>
        <Text className="mt-1 text-sm text-gray-500">Use your staff credentials.</Text>

        <View className="mt-6 gap-3">
          <TextInput
            autoCapitalize="none"
            autoCorrect={false}
            className="rounded-xl border border-gray-300 px-4 py-3 text-base text-gray-900"
            keyboardType="email-address"
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.mutedForeground}
            testID="login-email-input"
            value={email}
          />
          <TextInput
            className="rounded-xl border border-gray-300 px-4 py-3 text-base text-gray-900"
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.mutedForeground}
            testID="login-password-input"
            secureTextEntry
            value={password}
          />
        </View>

        <TouchableOpacity
          className="mt-5 items-center rounded-xl bg-primary px-4 py-3 disabled:opacity-60"
          disabled={isSubmitting}
          onPress={handleLogin}
          testID="login-signin-button"
        >
          <Text className="text-base font-semibold text-white">
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </Text>
        </TouchableOpacity>

        {biometricAvailable && (
          <TouchableOpacity
            className="mt-3 items-center rounded-xl border border-primary bg-white px-4 py-3 disabled:opacity-60"
            disabled={isSubmitting}
            onPress={handleBiometricLogin}
          >
            <Text className="text-base font-semibold text-primary">
              Sign in with Biometrics
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
