import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { Lock } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FadeIn } from '../components/animations';
import { useToast } from '../components/feedback/Toast';
import { colors } from '../constants/colors';
import { useHaptics } from '../hooks/useHaptics';
import { establishPasswordRecoverySession } from '../lib/auth/password-recovery';
import { supabase } from '../lib/supabase';

type RecoveryStatus = 'loading' | 'ready' | 'error' | 'complete';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const recoveryUrl = Linking.useLinkingURL();
  const { showToast } = useToast();
  const haptics = useHaptics();
  const processedUrl = useRef<string | null>(null);
  const [status, setStatus] = useState<RecoveryStatus>('loading');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!recoveryUrl || processedUrl.current === recoveryUrl) return;

    let isActive = true;
    processedUrl.current = recoveryUrl;
    setStatus('loading');
    setError(null);

    void establishPasswordRecoverySession(recoveryUrl, supabase.auth).then((result) => {
      if (!isActive) return;

      if (result.ok) {
        setStatus('ready');
        return;
      }

      setError(result.message);
      setStatus('error');
    });

    return () => {
      isActive = false;
    };
  }, [recoveryUrl]);

  useEffect(() => {
    if (recoveryUrl || status !== 'loading') return;

    const timeout = setTimeout(() => {
      setError('Open the password reset link from your email to continue.');
      setStatus('error');
    }, 1000);

    return () => clearTimeout(timeout);
  }, [recoveryUrl, status]);

  const handleUpdatePassword = async () => {
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      haptics.error();
      return;
    }

    if (password !== confirmation) {
      setError('Passwords do not match.');
      haptics.error();
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: authError } = await supabase.auth.updateUser({ password });
      if (authError) {
        setError('We could not update your password. Request a new link and try again.');
        haptics.error();
        return;
      }

      setStatus('complete');
      haptics.success();
      showToast('Your password has been updated', 'success');
    } catch {
      setError('We could not update your password. Request a new link and try again.');
      haptics.error();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'loading') {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background dark:bg-background-dark">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="mt-4 text-body-md text-text-muted dark:text-dark-text-muted font-inter">
          Verifying your reset link…
        </Text>
      </SafeAreaView>
    );
  }

  if (status === 'error') {
    return (
      <SafeAreaView className="flex-1 justify-center bg-background px-screen-padding dark:bg-background-dark">
        <View className="gap-6">
          <View className="gap-2">
            <Text className="text-headline-lg text-text dark:text-dark-text font-inter">
              Reset link unavailable
            </Text>
            <Text
              accessibilityRole="alert"
              className="text-body-md text-error font-inter"
            >
              {error}
            </Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Request a new reset link"
            className="h-button-height items-center justify-center rounded-pill bg-primary dark:bg-primary-dark"
            onPress={() => router.replace('/forgot-password')}
          >
            <Text className="text-label-md font-inter font-semibold text-primary-foreground dark:text-primary-dark-foreground">
              Request New Link
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (status === 'complete') {
    return (
      <SafeAreaView className="flex-1 justify-center bg-background px-screen-padding dark:bg-background-dark">
        <View className="gap-6">
          <View className="gap-2">
            <Text className="text-headline-lg text-text dark:text-dark-text font-inter">
              Password updated
            </Text>
            <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter">
              Your new password is ready to use.
            </Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Continue to the app"
            className="h-button-height items-center justify-center rounded-pill bg-primary dark:bg-primary-dark"
            onPress={() => router.replace('/')}
          >
            <Text className="text-label-md font-inter font-semibold text-primary-foreground dark:text-primary-dark-foreground">
              Continue
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          className="px-screen-padding"
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 justify-center py-12">
            <FadeIn delay={0}>
              <Text className="mb-2 text-headline-lg text-text dark:text-dark-text font-inter">
                Choose a new password
              </Text>
              <Text className="mb-8 text-body-md text-text-muted dark:text-dark-text-muted font-inter">
                Use at least 8 characters.
              </Text>
            </FadeIn>

            {error ? (
              <View
                accessibilityRole="alert"
                className="mb-6 rounded-xl border border-error-soft bg-error-soft p-4 dark:bg-error-dark-soft"
              >
                <Text className="text-body-sm text-error font-inter">{error}</Text>
              </View>
            ) : null}

            <View className="mb-6 gap-4">
              <View className="gap-2">
                <Text className="text-label-sm text-text dark:text-dark-text font-inter">
                  New password
                </Text>
                <View className="h-field-height flex-row items-center rounded-xl border border-border bg-input px-4 dark:border-border-dark dark:bg-dark-input">
                  <View className="mr-3">
                    <Lock size={20} color={colors.iconMuted} />
                  </View>
                  <TextInput
                    accessibilityLabel="New password"
                    autoCapitalize="none"
                    className="flex-1 text-body-md text-text dark:text-dark-text font-inter"
                    onChangeText={setPassword}
                    placeholder="Enter a new password"
                    placeholderTextColor={colors.textSubtle}
                    secureTextEntry
                    value={password}
                  />
                </View>
              </View>

              <View className="gap-2">
                <Text className="text-label-sm text-text dark:text-dark-text font-inter">
                  Confirm password
                </Text>
                <View className="h-field-height flex-row items-center rounded-xl border border-border bg-input px-4 dark:border-border-dark dark:bg-dark-input">
                  <View className="mr-3">
                    <Lock size={20} color={colors.iconMuted} />
                  </View>
                  <TextInput
                    accessibilityLabel="Confirm password"
                    autoCapitalize="none"
                    className="flex-1 text-body-md text-text dark:text-dark-text font-inter"
                    onChangeText={setConfirmation}
                    placeholder="Re-enter your password"
                    placeholderTextColor={colors.textSubtle}
                    secureTextEntry
                    value={confirmation}
                  />
                </View>
              </View>
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Update password"
              className={`h-button-height items-center justify-center rounded-pill ${isSubmitting ? 'bg-primary/50' : 'bg-primary dark:bg-primary-dark'}`}
              disabled={isSubmitting}
              onPress={handleUpdatePassword}
            >
              <Text className="text-label-md font-inter font-semibold text-primary-foreground dark:text-primary-dark-foreground">
                {isSubmitting ? 'Updating…' : 'Update Password'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
