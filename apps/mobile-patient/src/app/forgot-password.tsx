import { colors } from '../constants/colors';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Envelope, ArrowLeft } from 'phosphor-react-native';
import { FadeIn } from '../components/animations';
import { useHaptics } from '../hooks/useHaptics';
import { useToast } from '../components/feedback/Toast';
import * as Linking from 'expo-linking';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { showToast } = useToast();
  const haptics = useHaptics();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email) {
      setError('Please enter your email address');
      haptics.error();
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: Linking.createURL('reset-password'),
      });
      if (authError) {
        setError(authError.message);
        haptics.error();
        showToast(authError.message, 'error');
      } else {
        haptics.success();
        showToast('Check your email for reset instructions', 'success');
      }
    } catch {
      setError('An unexpected error occurred');
      haptics.error();
    } finally {
      setIsLoading(false);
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
                Forgot password
              </Text>
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mb-8"
                maxFontSizeMultiplier={1.3}
              >
                Enter your email and we'll send you a reset link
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
                      maxFontSizeMultiplier={1.3}
                    />
                  </View>
                </View>
              </View>
            </FadeIn>

            <FadeIn delay={160}>
              <TouchableOpacity
                className={`h-button-height rounded-pill items-center justify-center ${isLoading ? 'bg-primary/50' : 'bg-primary dark:bg-primary-dark'}`}
                onPress={handleSubmit}
                disabled={isLoading}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Send reset link"
                accessibilityHint="Submit to receive a password reset email"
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
                  {isLoading ? 'Sending...' : 'Send Reset Link'}
                </Text>
              </TouchableOpacity>
            </FadeIn>

            <FadeIn delay={240}>
              <TouchableOpacity
                className="flex-row items-center justify-center mt-8 gap-2"
                onPress={() => router.push('/login')}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Back to login"
                accessibilityHint="Navigate to the login screen"
              >
                <ArrowLeft size={20} color={colors.text} />
                <Text className="text-label-sm text-text dark:text-dark-text font-inter"
                  maxFontSizeMultiplier={1.3}
                >
                  Back to login
                </Text>
              </TouchableOpacity>
            </FadeIn>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
