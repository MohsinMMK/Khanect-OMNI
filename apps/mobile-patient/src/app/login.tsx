import { colors } from '../constants/colors';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Envelope, Lock } from 'phosphor-react-native';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return; }
    setIsLoading(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) setError(authError.message);
      else router.replace('/');
    } catch { setError('An unexpected error occurred'); }
    finally { setIsLoading(false); }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-background-dark">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-screen-padding">
          <View className="flex-1 justify-center py-12">
            <Text className="text-headline-lg text-text dark:text-dark-text font-inter mb-2">
              Welcome back
            </Text>
            <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter mb-8">
              Sign in to your healthcare account
            </Text>

            {error && (
              <View className="bg-error-soft dark:bg-error-dark-soft border border-error-soft rounded-lg p-4 mb-6">
                <Text className="text-error text-body-sm font-inter">{error}</Text>
              </View>
            )}

            <View className="gap-4 mb-6">
              <View>
                <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2">Email</Text>
                <View className="flex-row items-center bg-input dark:bg-dark-input rounded-md border border-border dark:border-border-dark px-4 h-field-height">
                  <View className="mr-3"><Envelope size={20} color={colors.iconMuted} /></View>
                  <TextInput
                    className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                    placeholder="Enter your email"
                    placeholderTextColor={colors.textSubtle}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>
              <View>
                <Text className="text-label-sm text-text dark:text-dark-text font-inter mb-2">Password</Text>
                <View className="flex-row items-center bg-input dark:bg-dark-input rounded-md border border-border dark:border-border-dark px-4 h-field-height">
                  <View className="mr-3"><Lock size={20} color={colors.iconMuted} /></View>
                  <TextInput
                    className="flex-1 text-text dark:text-dark-text text-body-md font-inter"
                    placeholder="Enter your password"
                    placeholderTextColor={colors.textSubtle}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                  />
                </View>
              </View>
            </View>

            <TouchableOpacity
              className={`h-button-height rounded-pill items-center justify-center ${isLoading ? 'bg-primary/50' : 'bg-primary dark:bg-primary-dark'}`}
              onPress={handleLogin}
              disabled={isLoading}
              activeOpacity={0.8}
            >
              <Text className="text-primary-foreground dark:text-primary-dark-foreground font-inter font-semibold text-label-md">
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Text>
            </TouchableOpacity>

            <View className="flex-row justify-center mt-8">
              <Text className="text-body-md text-text-muted dark:text-dark-text-muted font-inter">
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => router.push('/signup')}>
                <Text className="text-label-sm text-text dark:text-dark-text font-inter">Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
